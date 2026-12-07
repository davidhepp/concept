import { Pool } from "pg";
import { databaseUrl } from "./database-url";

const globalForDb = globalThis as unknown as { conceptPool?: Pool };
export const db =
  globalForDb.conceptPool ??
  new Pool({ connectionString: databaseUrl(process.env.DATABASE_URL) });
if (process.env.NODE_ENV !== "production") globalForDb.conceptPool = db;
