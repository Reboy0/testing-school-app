import { execFileSync } from "node:child_process";
import * as path from "node:path";
import type { Config } from "@jest/types";
import { config } from "dotenv";

/**
 * Runs once before the e2e suite. Points the app at the test database and
 * applies migrations so the suite is runnable from a clean checkout.
 *
 * Jest forks its workers after this returns, so the environment set up here
 * — including DATABASE_URL below — is inherited by every test file.
 */
export default async function globalSetup({ rootDir }: Config.GlobalConfig): Promise<void> {
  // Jest applies moduleNameMapper to tests, not to this file, so it loads
  // apps/api/.env itself rather than through @src/common/load-env.
  config({ path: path.join(rootDir, ".env") });

  const testDatabaseUrl = process.env.TEST_DATABASE_URL;
  if (!testDatabaseUrl) {
    throw new Error(
      "TEST_DATABASE_URL must be set to run the e2e suite. Copy apps/api/.env.example to apps/api/.env, or export it yourself.",
    );
  }
  process.env.DATABASE_URL = testDatabaseUrl;

  const prismaBin = path.join(rootDir, "node_modules", ".bin", "prisma");

  execFileSync(prismaBin, ["migrate", "deploy"], {
    cwd: rootDir,
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
    stdio: "inherit",
  });
}
