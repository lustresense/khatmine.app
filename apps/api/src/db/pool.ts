import pg from "pg";
import { env, type ApiEnv } from "../config/env.ts";

const { Pool } = pg;

export function resolveDbSsl(config: ApiEnv = env): { rejectUnauthorized: boolean; ca?: string } | undefined {
  if (config.nodeEnv !== "production") {
    return undefined;
  }
  return {
    rejectUnauthorized: config.dbSslRejectUnauthorized,
    ...(config.dbSslCa ? { ca: config.dbSslCa } : {}),
  };
}

export function createPool(config: ApiEnv = env): pg.Pool | null {
  if (!config.databaseUrl) return null;
  return new Pool({
    connectionString: config.databaseUrl,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: resolveDbSsl(config),
  });
}

export const dbPool = createPool(env);

export async function query<T = any>(text: string, params?: any[]): Promise<pg.QueryResult<T>> {
  if (!dbPool) {
    throw new Error("DATABASE_URL is not configured; database operations unavailable.");
  }
  return dbPool.query<T>(text, params);
}
