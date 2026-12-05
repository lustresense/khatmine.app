import pg from 'pg';

const { Pool } = pg;

const globalForPg = globalThis as unknown as { pgPool?: pg.Pool };

function databaseConfig(): pg.PoolConfig {
  const connectionString = process.env.DATABASE_URL;

  const sslMode = process.env.PGSSLMODE?.toLowerCase();
  const ssl = sslMode === 'disable'
    ? false
    : {
        rejectUnauthorized: true,
        ...(process.env.PGSSLROOTCERT ? { ca: process.env.PGSSLROOTCERT.replace(/\\n/g, '\n') } : {}),
      };

  return {
    ...(connectionString ? { connectionString } : {}),
    ssl,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  };
}

export const pool =
  globalForPg.pgPool ||
  new Pool(databaseConfig());

if (process.env.NODE_ENV !== 'production') {
  globalForPg.pgPool = pool;
}

export async function query(text: string, params: unknown[] = []) {
  if (!process.env.DATABASE_URL && process.env.NODE_ENV === 'production') {
    throw new Error('Database is not configured');
  }
  return pool.query(text, params);
}

export async function withTransaction<T>(
  callback: (client: pg.PoolClient) => Promise<T>
): Promise<T> {
  if (!process.env.DATABASE_URL && process.env.NODE_ENV === 'production') {
    throw new Error('Database is not configured');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

