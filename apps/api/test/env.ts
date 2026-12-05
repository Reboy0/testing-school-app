// The only file in this package's tests that reads process.env. Imported everywhere as #test/env.
import { bool, cleanEnv, num } from "envalid";

export const { CI, API_TEST_WORKERS, VITEST_POOL_ID } = cleanEnv(process.env, {
  CI: bool({ default: false }),
  API_TEST_WORKERS: num({ default: 4 }),
  VITEST_POOL_ID: num({ default: 1 }), // set by Vitest in each worker: 1..maxWorkers
});
