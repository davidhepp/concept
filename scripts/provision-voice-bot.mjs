// Provision a restricted database login and transfer its credentials over SSH.
// The Discord token is supplied separately on the host and is never read here.
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { Pool } from "pg";
import { databaseUrl } from "../lib/database-url.ts";

const target = "david@10.0.0.4";
if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL.");
const url = new URL(databaseUrl(process.env.DATABASE_URL));
url.hostname = url.hostname.replace("-pooler.", ".");
const pool = new Pool({ connectionString: url.toString(), connectionTimeoutMillis: 15_000 });
try {
  const password = randomBytes(36).toString("base64url");
  // The role is intentionally not an owner and cannot access authentication data.
  const existing = await pool.query("SELECT 1 FROM pg_roles WHERE rolname='concept_voice_bot'");
  if (!existing.rowCount) await pool.query("CREATE ROLE concept_voice_bot LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT");
  await pool.query(`ALTER ROLE concept_voice_bot PASSWORD '${password}'`);
  await pool.query("GRANT USAGE ON SCHEMA public TO concept_voice_bot");
  await pool.query("GRANT SELECT, INSERT, UPDATE, DELETE ON voice_participant, voice_session, voice_tracker TO concept_voice_bot");
  url.username = "concept_voice_bot";
  url.password = password;
  const env = `DATABASE_URL=${url.toString()}\nDISCORD_GUILD_ID=605325191991656470\n`;
  const result = spawnSync("ssh", ["-o", "BatchMode=yes", target,
    "umask 077; cat > /home/david/concept-bot/runtime.env; chmod 600 /home/david/concept-bot/runtime.env"],
    { input: env, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
  if (result.status !== 0) throw new Error("Could not transfer bot database credentials over SSH.");
  console.log("Restricted bot database login configured on SSH host.");
} finally { await pool.end(); }
