import { mkdir } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

export interface SQL {
  rows<T>(query: string, params?: unknown[]): Promise<T[]>;
  exec(query: string): Promise<void>;
}
export interface DB extends SQL {
  transaction<T>(work: (sql: SQL) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

function postgres(client: pg.Pool | pg.PoolClient): SQL {
  return {
    async rows<T>(query: string, params: unknown[] = []) {
      return (await client.query(query, params)).rows as T[];
    },
    async exec(query: string) {
      await client.query(query);
    },
  };
}
function embedded(client: Pick<PGlite, "query" | "exec">): SQL {
  return {
    async rows<T>(query: string, params: unknown[] = []) {
      return (await client.query<T>(query, params)).rows;
    },
    async exec(query: string) {
      await client.exec(query);
    },
  };
}
export async function connect(url?: string, dir?: string): Promise<DB> {
  if (url) {
    const pool = new pg.Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 10_000 });
    return {
      ...postgres(pool),
      async transaction(work) {
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          const result = await work(postgres(client));
          await client.query("COMMIT");
          return result;
        } catch (error) {
          await client.query("ROLLBACK");
          throw error;
        } finally {
          client.release();
        }
      },
      close: () => pool.end(),
    };
  }
  if (dir) await mkdir(dir, { recursive: true });
  const local = await PGlite.create(dir);
  return {
    ...embedded(local),
    transaction: (work) => local.transaction((tx) => work(embedded(tx))),
    close: () => local.close(),
  };
}
export function demo() {
  return process.env.NODE_ENV !== "production" && !process.env.DATABASE_URL;
}
const globals = globalThis as typeof globalThis & { ownersDb?: Promise<DB> };
export function database() {
  if (!process.env.DATABASE_URL && !demo()) throw new Error("DATABASE_URL is required in production");
  globals.ownersDb ??= connect(
    process.env.DATABASE_URL,
    path.resolve(process.env.LOCAL_DB_DIR || ".local/data"),
  );
  return globals.ownersDb;
}
