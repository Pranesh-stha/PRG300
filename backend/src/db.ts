import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import dotenv from 'dotenv';

dotenv.config();

// The Neon serverless Pool talks Postgres over a WebSocket, so in a Node
// runtime we have to hand it a WebSocket implementation.
neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  console.error('\n[FATAL] DATABASE_URL is not set. Copy .env.example -> .env and add your Neon string.\n');
  process.exit(1);
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

/**
 * Thin query helper. Returns the rows directly.
 *
 * `params` is optional so that callers can either run a safe, parameterised
 * query (recommended) or a raw string. Most of the codebase uses parameters;
 * a couple of legacy call-sites still build the SQL by hand.
 */
export async function query<T = any>(text: string, params: any[] = []): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}
