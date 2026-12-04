import pg from "pg";
import { DATABASE_URL } from "@env";

/** A generic database client: no table knowledge here, that lives in db/queries/*. */
export interface Db {
  query<T extends pg.QueryResultRow = pg.QueryResultRow>(sql: string, params?: unknown[]): Promise<T[]>;
  ping(): Promise<boolean>;
  close(): Promise<void>;
}

export function createDb(connectionString: string = DATABASE_URL): Db {
  const pool = new pg.Pool({ connectionString, max: 2 });
  return {
    async query<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []) {
      return (await pool.query<T>(sql, params)).rows;
    },
    async ping() {
      return (await pool.query("SELECT 1")).rowCount === 1;
    },
    async close() {
      await pool.end();
    },
  };
}
