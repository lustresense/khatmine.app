import pg from "pg";
import { env } from "../config/env.ts";

const { Pool } = pg;

export const dbPool = env.databaseUrl
  ? new Pool({
      connectionString: env.databaseUrl,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      ssl: env.nodeEnv === "production" ? { rejectUnauthorized: false } : undefined,
    })
  : null;

export async function query<T = any>(text: string, params?: any[]): Promise<pg.QueryResult<T>> {
  if (!dbPool) {
    throw new Error("DATABASE_URL is not configured; database operations unavailable.");
  }
  return dbPool.query<T>(text, params);
}
