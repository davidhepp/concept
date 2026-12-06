import { Pool } from "pg";

const globalForDb = globalThis as unknown as { tierlistPool?: Pool };
export const db =
  globalForDb.tierlistPool ??
  new Pool({ connectionString: process.env.DATABASE_URL });
if (process.env.NODE_ENV !== "production") globalForDb.tierlistPool = db;
