import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { registerHooks } from "node:module";
import { Pool } from "pg";
import { databaseUrl } from "../lib/database-url.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only")
      return next("data:text/javascript,export{}", context);
    if (specifier.startsWith("@/"))
      return next(
        new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href,
        context,
      );
    if (
      context.parentURL?.endsWith(".ts") &&
      specifier.startsWith(".") &&
      !/\.[a-z]+$/.test(specifier)
    )
      return next(new URL(`${specifier}.ts`, context.parentURL).href, context);
    return next(specifier, context);
  },
});

test(
  "admin management rejects invalid sessions and enforces current roles using real Better Auth APIs",
  { skip: !process.env.DATABASE_URL || !process.env.BETTER_AUTH_SECRET },
  async () => {
    const url = new URL(databaseUrl(process.env.DATABASE_URL));
    url.hostname = url.hostname.replace("-pooler.", ".");
    const pool = new Pool({
      connectionString: url.toString(),
      connectionTimeoutMillis: 10000,
    });
    const client = await pool.connect();
    const savepoints = [];
    let sequence = 0;
    // Keep Better Auth's internal transactions inside the fixture transaction.
    const query = async (statement, params) => {
      const text = (typeof statement === "string" ? statement : statement.text)
        ?.trim()
        .toLowerCase();
      if (text?.startsWith("begin")) {
        const marker = `admin_test_${++sequence}`;
        savepoints.push(marker);
        return client.query(`savepoint ${marker}`);
      }
      if (text === "commit" || text === "rollback") {
        const marker = savepoints.pop();
        assert.ok(marker, "test code must never commit the outer transaction");
        if (text === "rollback")
          await client.query(`rollback to savepoint ${marker}`);
        return client.query(`release savepoint ${marker}`);
      }
      return client.query(statement, params);
    };
    const connection = new Proxy(client, {
      get(target, key) {
        if (key === "query") return query;
        if (key === "release") return () => {};
        const value = Reflect.get(target, key);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
    globalThis.conceptPool = {
      query,
      connect: async () => connection,
      end: async () => {},
    };
    const originalFetch = globalThis.fetch;
    const vipDiscordId = "900000000000000456";
    let remoteRoles = [];
    let discordAvailable = true;
    let isGuildMember = true;
    globalThis.fetch = async (input, options) => {
      if (String(input).startsWith("https://discord.com/api/v10/users/@me/guilds/")) {
        if (!discordAvailable) return new Response("", { status: 503 });
        if (!isGuildMember) return new Response("", { status: 404 });
        const token = new Headers(options?.headers).get("authorization");
        const id = token === "Bearer vip-fixture-token" ? vipDiscordId : "900000000000000123";
        return Response.json({ user: { id }, roles: token === "Bearer vip-fixture-token" ? remoteRoles : [] });
      }
      return originalFetch(input, options);
    };
    try {
      await client.query("begin");
      const { auth } = await import("../lib/auth.ts");
      const { requireAdmin } = await import("../lib/admin/authorization.ts");
      const { getApprovedSession } = await import("../lib/membership/session.ts");
      const { listAdminUsers, mutateAdminUser } =
        await import("../lib/admin/service.ts");
      const { defaultBoard } = await import("../lib/tierlists/board.ts");
      const context = await auth.$context;
      const { getAdminPlatformSettings, savePlatformSettings } = await import("../lib/platform/service.ts");
      const { syncDiscordMembership } = await import("../lib/membership/sync.ts");
      const { getWheelVoiceChannels } = await import("../lib/wheel/repository.ts");
      const actor = crypto.randomUUID(),
        member = crypto.randomUUID(),
        target = crypto.randomUUID();
      const tag = crypto.randomUUID();
      for (const [id, role] of [
        [actor, "admin"],
        [member, "user"],
        [target, "user"],
      ]) {
        await client.query(
          `insert into "user" (id, name, email, "emailVerified", role, "createdAt", "updatedAt") values ($1, $2, $3, false, $4, now(), now())`,
          [id, `Admin test ${tag}`, `${id}@example.invalid`, role],
        );
      }
      async function sessionFor(id, expired = false, impersonated = false) {
        const token = randomBytes(32).toString("hex");
        await client.query(
          `insert into "session" (id, token, "userId", "expiresAt", "createdAt", "updatedAt", "impersonatedBy") values ($1, $2, $3, $4, now(), now(), $5)`,
          [
            crypto.randomUUID(),
            token,
            id,
            new Date(Date.now() + (expired ? -60000 : 3600000)),
            impersonated ? member : null,
          ],
        );
        const signature = createHmac("sha256", context.secret)
          .update(token)
          .digest("base64");
        return new Headers({
          cookie: `${context.authCookies.sessionToken.name}=${encodeURIComponent(`${token}.${signature}`)}`,
        });
      }
      const adminHeaders = await sessionFor(actor);
      const memberHeaders = await sessionFor(member);
      await sessionFor(target);
      const discordId = "900000000000000123";
      await client.query(
        `insert into "account" (id, "accountId", "providerId", "userId", "accessToken", "createdAt", "updatedAt") values ($1, $2, 'discord', $3, 'fixture-provider-token', now(), now())`,
        [crypto.randomUUID(), discordId, member],
      );
      const accounts = await auth.api.listUserAccounts({
        headers: memberHeaders,
      });
      assert.equal(
        accounts.find((account) => account.providerId === "discord").accountId,
        discordId,
        "the sidebar uses the Discord provider ID, not the application user ID",
      );
      assert.ok(
        accounts.every(
          (account) =>
            !("accessToken" in account) && !("refreshToken" in account),
        ),
        "account identities expose no provider credentials",
      );
      const denied = (status) => (error) =>
        error.status === status || error.statusCode === status;
      await assert.rejects(requireAdmin(new Headers()), denied(401));
      await assert.rejects(
        requireAdmin(
          new Headers({
            cookie: `${context.authCookies.sessionToken.name}=forged.invalid`,
          }),
        ),
        denied(401),
      );
      await assert.rejects(requireAdmin(memberHeaders), denied(403));
      await assert.rejects(listAdminUsers(memberHeaders, {}), denied(403));
      await assert.rejects(
        mutateAdminUser(memberHeaders, {
          action: "role",
          userId: member,
          role: "admin",
        }),
        denied(403),
      );
      await assert.rejects(
        auth.api.listUsers({ headers: memberHeaders, query: {} }),
        denied(403),
      );
      await assert.rejects(
        requireAdmin(await sessionFor(actor, true)),
        denied(401),
      );
      await assert.rejects(
        requireAdmin(await sessionFor(actor, false, true)),
        denied(403),
      );
      const authBase = new URL(
        "/api/auth/",
        process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
      );
      const crossOrigin = await auth.handler(
        new Request(new URL("admin/set-role", authBase), {
          method: "POST",
          headers: {
            cookie: adminHeaders.get("cookie"),
            "content-type": "application/json",
            origin: "https://untrusted.example.invalid",
          },
          body: JSON.stringify({ userId: target, role: "admin" }),
        }),
      );
      assert.equal(
        crossOrigin.status,
        403,
        "cross-origin admin mutations are rejected",
      );
      const escalation = await auth.handler(
        new Request(new URL("admin/set-role", authBase), {
          method: "POST",
          headers: {
            cookie: memberHeaders.get("cookie"),
            "content-type": "application/json",
            origin: authBase.origin,
          },
          body: JSON.stringify({ userId: member, role: "admin" }),
        }),
      );
      assert.equal(
        escalation.status,
        403,
        "non-admins cannot escalate through the HTTP API",
      );
      assert.equal(
        (await client.query(`select role from "user" where id = $1`, [member]))
          .rows[0].role,
        "user",
      );
      const users = await listAdminUsers(adminHeaders, {
        q: tag,
        page: 1,
        field: "name",
      });
      assert.equal(users.total, 3);
      assert.equal(users.actorId, actor);
      assert.ok(
        users.users.every(
          (user) =>
            !("token" in user) &&
            !("password" in user) &&
            !("accounts" in user),
        ),
      );
      await client.query(`update "user" set role = 'user' where id = $1`, [
        actor,
      ]);
      await assert.rejects(requireAdmin(adminHeaders), denied(403));
      await assert.rejects(
        auth.api.listUsers({ headers: adminHeaders, query: {} }),
        denied(403),
      );
      await client.query(
        `update "user" set role = 'admin', banned = true where id = $1`,
        [actor],
      );
      await assert.rejects(requireAdmin(adminHeaders), denied(403));
      await assert.rejects(
        auth.api.listUsers({ headers: adminHeaders, query: {} }),
        denied(403),
      );
      await client.query(`update "user" set banned = false where id = $1`, [
        actor,
      ]);
      for (const action of [
        { action: "role", role: "user" },
        { action: "ban", reason: "Test" },
        { action: "delete" },
      ])
        await assert.rejects(
          mutateAdminUser(adminHeaders, { ...action, userId: actor }),
          denied(400),
        );
      await assert.rejects(
        auth.api.setRole({
          headers: adminHeaders,
          body: { userId: actor, role: "user" },
        }),
        denied(400),
      );
      await assert.rejects(
        mutateAdminUser(adminHeaders, {
          action: "role",
          userId: target,
          role: "invalid",
        }),
        denied(400),
      );
      await mutateAdminUser(adminHeaders, {
        action: "role",
        userId: target,
        role: "admin",
      });
      assert.equal(
        (await client.query(`select role from "user" where id = $1`, [target]))
          .rows[0].role,
        "admin",
      );
      await mutateAdminUser(adminHeaders, {
        action: "role",
        userId: target,
        role: "user",
      });
      const targetHeaders = await sessionFor(target);
      assert.ok(await getApprovedSession(targetHeaders));
      await mutateAdminUser(adminHeaders, { action: "role", userId: target, role: "guest" });
      assert.equal(await getApprovedSession(targetHeaders), null, "revoking approval affects an existing session immediately");
      await assert.rejects(auth.api.setRole({ headers: targetHeaders, body: { userId: target, role: "user" } }), denied(403));
      await assert.rejects(auth.api.updateUser({ headers: targetHeaders, body: { name: "Guest", role: "admin" } }), denied(400));
      assert.equal((await client.query('select role from "user" where id=$1', [target])).rows[0].role, "guest", "self-update cannot change approval");
      await mutateAdminUser(adminHeaders, { action: "role", userId: target, role: "user" });
      assert.ok(await getApprovedSession(targetHeaders), "approval does not require signing in again");
      await mutateAdminUser(adminHeaders, {
        action: "ban",
        userId: target,
        reason: "Integration test",
      });
      assert.equal(
        (
          await client.query(`select banned from "user" where id = $1`, [
            target,
          ])
        ).rows[0].banned,
        true,
      );
      assert.equal(
        (
          await client.query(`select 1 from "session" where "userId" = $1`, [
            target,
          ])
        ).rowCount,
        0,
      );
      await mutateAdminUser(adminHeaders, { action: "unban", userId: target });
      assert.equal(
        (
          await client.query(`select banned from "user" where id = $1`, [
            target,
          ])
        ).rows[0].banned,
        false,
      );
      await sessionFor(target);
      await mutateAdminUser(adminHeaders, { action: "revoke", userId: target });
      assert.equal(
        (
          await client.query(`select 1 from "session" where "userId" = $1`, [
            target,
          ])
        ).rowCount,
        0,
      );
      const tierlistId = crypto.randomUUID();
      await client.query(
        `insert into tierlist (id, author_id, title, board) values ($1, $2, 'Temporary admin test', $3)`,
        [tierlistId, target, JSON.stringify(defaultBoard())],
      );
      await mutateAdminUser(adminHeaders, { action: "delete", userId: target });
      assert.equal(
        (await client.query(`select 1 from "user" where id = $1`, [target]))
          .rowCount,
        0,
      );
      assert.equal(
        (
          await client.query(`select 1 from tierlist where id = $1`, [
            tierlistId,
          ])
        ).rowCount,
        0,
      );
      const fresh = await context.internalAdapter.createUser({ name: "Guest fixture", email: `${crypto.randomUUID()}@example.invalid`, emailVerified: false });
      assert.equal(fresh.role, "guest", "new OAuth users default to guests in the internal adapter");
      const config = await getAdminPlatformSettings(adminHeaders);
      await assert.rejects(getAdminPlatformSettings(memberHeaders), denied(403));
      await assert.rejects(savePlatformSettings(memberHeaders, config), denied(403));
      const savedConfig = await savePlatformSettings(adminHeaders, { ...config, guildId: "900000000000000999", roles: [{ roleId: "900000000000000789", label: "VIP", autoApprove: true, showBadge: true }] });
      await assert.rejects(savePlatformSettings(adminHeaders, config), denied(400), "stale settings cannot overwrite another admin's changes");
      remoteRoles = ["900000000000000789"];
      const vip = await context.internalAdapter.createUser({ name: "VIP fixture", email: `${crypto.randomUUID()}@example.invalid`, emailVerified: false });
      await client.query(`INSERT INTO account(id,"accountId","providerId","userId","accessToken",scope,"createdAt","updatedAt")
        VALUES($1,$2,'discord',$3,'vip-fixture-token','identify email guilds.members.read',now(),now())`, [crypto.randomUUID(),vipDiscordId,vip.id]);
      await context.internalAdapter.createSession(vip.id);
      assert.equal((await client.query('SELECT role FROM "user" WHERE id=$1', [vip.id])).rows[0].role, "user", "VIP is approved before a login session is issued");
      assert.deepEqual((await syncDiscordMembership(vip.id)).badges, ["VIP"]);
      const vipHeaders = await sessionFor(vip.id);
      await assert.rejects(getWheelVoiceChannels(new Headers()), denied(403));
      await assert.rejects(getWheelVoiceChannels(await sessionFor(fresh.id)), denied(403), "guests cannot import voice members");
      const voiceSnapshot = {
        ownerId: "owner", roles: [{ id: savedConfig.guildId, permissions: "1024" }],
        channels: [
          { id: "visible", name: "General", members: [{ id: vipDiscordId, name: "VIP fixture", avatar: null }], overwrites: [] },
          { id: "hidden", name: "Private", members: [{ id: "other", name: "Hidden fixture", avatar: null }], overwrites: [{ id: savedConfig.guildId, type: 0, allow: "0", deny: "1024" }] },
          { id: "empty", name: "Empty", members: [], overwrites: [] },
        ],
      };
      await client.query("INSERT INTO voice_tracker(guild_id,connected,last_seen_at) VALUES($1,true,now())", [savedConfig.guildId]);
      await client.query("INSERT INTO voice_presence(guild_id,snapshot,updated_at) VALUES($1,$2,now())", [savedConfig.guildId,JSON.stringify(voiceSnapshot)]);
      const wheelChannels = await getWheelVoiceChannels(vipHeaders);
      assert.deepEqual(wheelChannels.channels.map((channel) => channel.id), ["visible"], "only occupied, visible channels are disclosed");
      assert.equal(wheelChannels.channels[0].members[0].label,"VIP fixture");
      assert.equal("overwrites" in wheelChannels.channels[0],false);
      await client.query("UPDATE voice_presence SET updated_at=now()-interval '2 minutes' WHERE guild_id=$1",[savedConfig.guildId]);
      await assert.rejects(getWheelVoiceChannels(vipHeaders),denied(503),"stale presence is never offered as current");
      await client.query("UPDATE voice_presence SET updated_at=now() WHERE guild_id=$1",[savedConfig.guildId]);
      await client.query("UPDATE discord_membership SET is_member=false WHERE user_id=$1",[vip.id]);
      isGuildMember = false;
      await assert.rejects(getWheelVoiceChannels(vipHeaders),denied(403),"approved users outside the server cannot import its members");
      isGuildMember = true;
      await client.query("UPDATE discord_membership SET is_member=true WHERE user_id=$1",[vip.id]);
      await mutateAdminUser(adminHeaders, { action: "role", userId: vip.id, role: "guest" });
      await syncDiscordMembership(vip.id, true);
      assert.equal((await client.query('SELECT role FROM "user" WHERE id=$1', [vip.id])).rows[0].role, "guest", "explicit admin revocation beats automatic approval");
      await client.query('UPDATE "user" SET auto_approval_disabled=false,banned=true WHERE id=$1', [vip.id]);
      await syncDiscordMembership(vip.id, true);
      assert.equal((await client.query('SELECT role FROM "user" WHERE id=$1', [vip.id])).rows[0].role, "guest", "VIP never bypasses bans");
      await client.query('UPDATE "user" SET banned=false WHERE id=$1', [vip.id]);
      discordAvailable = false;
      assert.deepEqual((await syncDiscordMembership(vip.id, true)).badges, []);
      assert.equal((await client.query('SELECT role FROM "user" WHERE id=$1', [vip.id])).rows[0].role, "guest", "Discord outages never grant approval");
      discordAvailable = true;
      remoteRoles = [];
      assert.deepEqual((await syncDiscordMembership(vip.id, true)).badges, [], "removed Discord roles remove badges");
      const otherGuild = savedConfig.guildId === "900000000000000999" ? "900000000000000998" : "900000000000000999";
      const switched = await savePlatformSettings(adminHeaders, { ...savedConfig, guildId: otherGuild });
      assert.equal((await getAdminPlatformSettings(adminHeaders)).guildId, otherGuild);
      assert.equal(switched.version, savedConfig.version + 1);
    } finally {
      globalThis.fetch = originalFetch;
      await client.query("rollback");
      client.release();
      await pool.end();
      delete globalThis.conceptPool;
    }
  },
);
