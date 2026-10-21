import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required in production');
}

const sslMode = process.env.PGSSLMODE?.toLowerCase();
const ssl = sslMode === 'disable'
  ? false
  : {
      rejectUnauthorized: true,
      ...(process.env.PGSSLROOTCERT ? { ca: process.env.PGSSLROOTCERT.replace(/\\n/g, '\n') } : {}),
    };

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('[PostgreSQL Pool Error]:', err.message);
});

/**
 * Execute a parameterized SQL query.
 * @param {string} text
 * @param {Array<any>} [params]
 */
export async function query(text, params = []) {
  return pool.query(text, params);
}

/**
 * Execute a callback inside a PostgreSQL transaction.
 * @template T
 * @param {(client: import('pg').PoolClient) => Promise<T>} callback
 * @returns {Promise<T>}
 */
export async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
