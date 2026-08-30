import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;

let pool: Pool | null = null;

function resolveSslConfig(): boolean | { rejectUnauthorized: false } {
  const ssl = process.env.PGSSLMODE ?? process.env.DATABASE_SSL;
  if (ssl === 'disable' || ssl === 'false' || ssl === '0') return false;
  if (ssl === '1' || ssl === 'true' || ssl === 'require' || ssl === 'verify-ca' || ssl === 'verify-full')
    return { rejectUnauthorized: false };

  const host = connectionString?.split('@').pop()?.split(':')[0] ?? process.env.PGHOST;
  const looksLocal = !host || host.includes('localhost') || host.includes('127.0.0.1') || host === '0.0.0.0';

  return looksLocal ? false : { rejectUnauthorized: false };
}

export function getPool(): Pool {
  if (!pool) {
    const hasCredentials =
      connectionString ||
      process.env.PGHOST ||
      process.env.PGUSER ||
      process.env.PGDATABASE;

    if (!hasCredentials) {
      throw new Error(
        'Database connection is not configured. Set DATABASE_URL (e.g. postgres://user:pass@host:5432/db) or the standard PG* environment variables (PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE).'
      );
    }

    pool = new Pool({
      connectionString,
      ssl: resolveSslConfig(),
    });
  }
  return pool;
}

export async function query<T = unknown>(text: string, params?: unknown[]): Promise<T[]> {
  const result = await getPool().query(text, params as never[]);
  return result.rows as T[];
}

export async function execute(text: string, params?: unknown[]): Promise<void> {
  await getPool().query(text, params as never[]);
}