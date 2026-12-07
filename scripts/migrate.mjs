import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import { databaseUrl } from "../lib/database-url.ts";

if (!process.env.DATABASE_URL)
  throw new Error("Set DATABASE_URL before applying migrations.");
const pool = new Pool({
  connectionString: databaseUrl(process.env.DATABASE_URL),
  connectionTimeoutMillis: 10_000,
});
const client = await pool.connect();
try {
  await client.query("select pg_advisory_lock(816320401)");
  await client.query(
    "create table if not exists app_migration (name text primary key, applied_at timestamptz not null default now())",
  );
  const directory = new URL("../migrations/", import.meta.url);
  for (const name of (await readdir(directory))
    .filter((name) => name.endsWith(".sql"))
    .sort()) {
    if (
      (
        await client.query("select 1 from app_migration where name = $1", [
          name,
        ])
      ).rowCount
    )
      continue;
    await client.query("begin");
    try {
      await client.query(
        await readFile(fileURLToPath(new URL(name, directory)), "utf8"),
      );
      await client.query("insert into app_migration (name) values ($1)", [
        name,
      ]);
      await client.query("commit");
      console.log(`Applied ${name}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
  console.log("Database migrations are up to date.");
} finally {
  await client.query("select pg_advisory_unlock(816320401)");
  client.release();
  await pool.end();
}
