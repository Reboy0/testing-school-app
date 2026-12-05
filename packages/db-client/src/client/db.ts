import pg from "pg";

/** A generic database client: no table knowledge here, that lives in queries/*. */
export interface Db {
  query<T extends pg.QueryResultRow = pg.QueryResultRow>(sql: string, params?: unknown[]): Promise<T[]>;
  withTransaction<T>(work: (db: Db) => Promise<T>): Promise<T>;
  ping(): Promise<boolean>;
  close(): Promise<void>;
}

/** The connection string comes from the caller's env module; this package reads no environment. */
export function createDb(connectionString: string): Db {
  const pool = new pg.Pool({ connectionString, max: 2 });
  const over = (client: pg.Pool | pg.PoolClient): Pick<Db, "query"> => ({
    async query<T extends pg.QueryResultRow>(sql: string, params: unknown[] = []) {
      return (await client.query<T>(sql, params)).rows;
    },
  });
  return {
    ...over(pool),
    async withTransaction<T>(work: (db: Db) => Promise<T>) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await work({ ...this, ...over(client) });
        await client.query("COMMIT");
        return result;
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    },
    async ping() {
      return (await pool.query("SELECT 1")).rowCount === 1;
    },
    async close() {
      await pool.end();
    },
  };
}
