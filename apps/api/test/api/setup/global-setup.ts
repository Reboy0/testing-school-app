import { execFileSync } from "node:child_process";
import { PostgreSqlContainer } from "@testcontainers/postgresql";
import { Client } from "pg";
import type { TestProject } from "vitest/node";

export const TEMPLATE_DB = "api_template";
export const workerDbName = (poolId: number | string): string => `api_w${poolId}`;

export interface ApiTestInfra {
  db: { host: string; port: number; user: string; password: string };
}

declare module "vitest" {
  export interface ProvidedContext {
    apiTestInfra: ApiTestInfra;
  }
}

const dbUrl = (db: ApiTestInfra["db"], name: string) =>
  `postgresql://${db.user}:${db.password}@${db.host}:${db.port}/${name}`;

/**
 * Once per run: start Postgres, migrate a template database with the project's real Prisma migrations, then clone one
 * database per worker up front (concurrent clones of one template fail with 55006). No seeds: tests build their state.
 */
export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const pg = await new PostgreSqlContainer("postgres:16-alpine").start();
  const db = { host: pg.getHost(), port: pg.getPort(), user: pg.getUsername(), password: pg.getPassword() };

  const admin = new Client({ ...db, database: pg.getDatabase() });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${TEMPLATE_DB}`);

  // The Prisma CLI exits when it is done, so the template has no open connection left to block the clones below.
  // Passing the environment through to the child is configuration of the migrator, not a test reading it.
  execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: dbUrl(db, TEMPLATE_DB) },
    stdio: "pipe",
  });

  for (let poolId = 1; poolId <= project.config.maxWorkers; poolId++) {
    await admin.query(`CREATE DATABASE ${workerDbName(poolId)} TEMPLATE ${TEMPLATE_DB}`);
  }
  await admin.end();

  project.provide("apiTestInfra", { db });
  return async () => {
    await pg.stop();
  };
}
