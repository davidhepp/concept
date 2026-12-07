import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { Pool } from "pg";
import { databaseUrl } from "../lib/database-url.ts";
import { VoiceStore } from "../bot/src/store.mjs";
import { activityQuery } from "../lib/voice/queries.mjs";

test("voice joins, moves, checkpoints, reconnects and Discord account matching", { skip: !process.env.DATABASE_URL }, async () => {
  // Session-scoped temporary tables must never use a transaction-pooling endpoint.
  const url = new URL(databaseUrl(process.env.DATABASE_URL));
  url.hostname = url.hostname.replace("-pooler.", ".");
  const pool = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 10_000 });
  const client = await pool.connect();
  try {
    // Temporary tables shadow app tables on this dedicated connection. No real records change.
    const schema = await readFile(new URL("../migrations/2026-12-07-voice-activity.sql", import.meta.url), "utf8");
    await client.query(schema.replaceAll("CREATE TABLE", "CREATE TEMP TABLE"));
    await client.query(await readFile(new URL("../migrations/2026-12-07_03-voice-lifetime.sql", import.meta.url), "utf8"));
    await client.query('CREATE TEMP TABLE "user"(id text PRIMARY KEY, name text, image text)');
    await client.query('CREATE TEMP TABLE account("userId" text, "providerId" text, "accountId" text)');
    const store = new VoiceStore(client, "guild");
    const start = Date.now() - 3_600_000;
    const at = (seconds) => new Date(start + seconds * 1000);
    const member = { userId: "discord-user", displayName: "Server nickname", avatarUrl: null, channelId: "first", channelName: "General" };
    await store.reconcile([member], at(0), true);
    await store.change(member, member.userId, at(20)); // mute/deafen or duplicate update
    await store.reconcile([member], at(30));
    await store.change({ ...member, channelId: "second" }, member.userId, at(60));
    await store.reconcile([{ ...member, channelId: "second" }], at(90));
    await store.disconnect(at(200)); // last confirmed time, never add downtime
    await store.reconcile([member], at(300), true);
    await store.change(null, member.userId, at(330));
    const result = await client.query("SELECT channel_id, extract(epoch FROM ended_at-started_at)::int AS seconds FROM voice_session ORDER BY started_at");
    assert.deepEqual(result.rows.map((row) => row.seconds), [60, 30, 30]);
    assert.equal(result.rows[1].channel_id, "second");
    await client.query('INSERT INTO "user" VALUES ($1,$2,$3)', ["concept-user", "Account name", "https://cdn.discordapp.com/avatar.webp"]);
    await client.query('INSERT INTO account VALUES ($1,$2,$3)', ["concept-user", "discord", "discord-user"]);
    const ranking = await client.query(activityQuery, ["guild", "concept-user", 30]);
    assert.equal(ranking.rows[0].seconds, 120);
    assert.equal(ranking.rows[0].account_user_id, "concept-user");
    assert.equal(ranking.rows[0].display_name, "Account name");
    assert.equal(ranking.rows[0].rank, 1);
    assert.equal(ranking.rows[0].online, false);
    assert.equal((await client.query(activityQuery, ["other-guild", "concept-user", 30])).rowCount, 0);
    // Clip a session spanning the reporting boundary to the 30-day window.
    await client.query("UPDATE voice_session SET started_at=now()-interval '31 days', observed_until=now()-interval '29 days', ended_at=now()-interval '29 days' WHERE channel_id='second'");
    const clipped = await client.query(activityQuery, ["guild", "concept-user", 30]);
    assert.ok(Math.abs(clipped.rows[0].seconds - 86490) < 3);
    const day = await client.query(activityQuery, ["guild", "concept-user", 1]);
    const year = await client.query(activityQuery, ["guild", "concept-user", 365]);
    assert.equal(day.rows[0].seconds, 90, "the day view excludes sessions outside the past 24 hours");
    assert.ok(Math.abs(year.rows[0].seconds - 172890) < 3, "the year view includes the full older session");
    // A restart while a user is still in voice never bridges the unobserved gap.
    await store.reconcile([member], at(500), true);
    await store.reconcile([member], at(530));
    await store.reconcile([member], at(900), true);
    const open = await client.query("SELECT count(*)::int AS count FROM voice_session WHERE ended_at IS NULL");
    assert.equal(open.rows[0].count, 1);
    const last = await client.query("SELECT extract(epoch FROM ended_at-started_at)::int AS seconds FROM voice_session WHERE started_at=$1", [at(500)]);
    assert.equal(last.rows[0].seconds, 30);
    await client.query(`INSERT INTO voice_participant(guild_id,user_id,display_name)
      SELECT 'guild','member-'||i,'Member '||i FROM generate_series(1,21) i`);
    await client.query(`INSERT INTO voice_session(id,guild_id,user_id,channel_id,channel_name,started_at,observed_until,ended_at)
      SELECT gen_random_uuid(),'guild',user_id,'channel','General',now()-interval '29 days',now(),now()
      FROM voice_participant WHERE user_id LIKE 'member-%'`);
    const outsideTop20 = await client.query(activityQuery, ["guild", "concept-user", 30]);
    assert.equal(outsideTop20.rows.length, 21);
    assert.equal(outsideTop20.rows.at(-1).account_user_id, "concept-user");
    assert.equal(outsideTop20.rows.at(-1).rank, 22);
    // Archive older details once, retaining exact lifetime totals for inactive members.
    await client.query("INSERT INTO voice_participant(guild_id,user_id,display_name) VALUES('guild','archived-user','Archived member')");
    await client.query(`INSERT INTO voice_session(id,guild_id,user_id,channel_id,channel_name,started_at,observed_until,ended_at)
      VALUES(gen_random_uuid(),'guild','archived-user','old-channel','General',now()-interval '500 days',now()-interval '400 days',now()-interval '400 days')`);
    const lifetime = async () => (await client.query(activityQuery, ["guild", "concept-user", 0])).rows.find((row) => row.user_id === "archived-user");
    assert.equal((await lifetime()).seconds, 8640000);
    await store.reconcile([member], new Date());
    assert.equal((await lifetime()).seconds, 8640000, "archiving does not change all-time totals");
    await store.reconcile([member], new Date());
    assert.equal((await lifetime()).seconds, 8640000, "repeated cleanup never double counts");
    assert.equal((await client.query("SELECT count(*)::int AS count FROM voice_session WHERE user_id='archived-user'")).rows[0].count, 0);
    assert.equal((await client.query(activityQuery, ["guild", "concept-user", 365])).rows.some((row) => row.user_id === "archived-user"), false);
  } finally { client.release(); await pool.end(); }
});
