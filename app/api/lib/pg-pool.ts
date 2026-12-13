import { Pool, PoolClient, PoolConfig, types } from "pg";

types.setTypeParser(20, (v) => Number(v)); // BIGINT -> number, like mysql2

function toPg(sql: string): string {
  let i = 0;
  return sql
    .replace(/`/g, '"')
    .replace(/\b(?:NOW|UTC_TIMESTAMP|CURRENT_TIMESTAMP)\(\s*\d*\s*\)/gi, "NOW()")
    .replace(/\bIFNULL\s*\(/gi, "COALESCE(")
    .replace(/\?/g, () => `$${++i}`);
}

type Runner = Pick<Pool | PoolClient, "query">;

async function run(db: Runner, sql: string, params: unknown[] = []) {
  let text = toPg(sql);
  const isInsert = /^\s*insert\b/i.test(text);
  if (isInsert && !/\breturning\b/i.test(text)) text += " RETURNING id";

  const res = await db.query(text, params as any[]);

  if (/^\s*(select|with|show)\b/i.test(text)) return [res.rows, res.fields];
  return [
    { insertId: isInsert ? res.rows[0]?.id ?? 0 : 0, affectedRows: res.rowCount ?? 0 },
    undefined,
  ];
}

function wrapClient(client: PoolClient) {
  return {
    query: (s: string, p?: unknown[]) => run(client, s, p),
    execute: (s: string, p?: unknown[]) => run(client, s, p),
    ping: () => client.query("SELECT 1"),
    beginTransaction: () => client.query("BEGIN"),
    commit: () => client.query("COMMIT"),
    rollback: () => client.query("ROLLBACK"),
    release: () => client.release(),
  };
}

export function createPgPool(cfg: PoolConfig) {
  const pool = new Pool(cfg);
  return {
    query: (s: string, p?: unknown[]) => run(pool, s, p),
    execute: (s: string, p?: unknown[]) => run(pool, s, p),
    getConnection: async () => wrapClient(await pool.connect()),
    end: () => pool.end(),
  };
}