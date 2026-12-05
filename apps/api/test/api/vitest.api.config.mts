import { defineConfig } from "vitest/config";
import { API_TEST_WORKERS, CI } from "#test/env";

// Backend API suite: the app in-process, one Postgres database per worker (test/api/setup).
export default defineConfig({
  // Vite 8's transform (Oxc) emits decorator metadata when tsconfig sets emitDecoratorMetadata, so Nest DI works.
  resolve: { tsconfigPaths: true },
  test: {
    include: ["test/api/**/*.api.spec.ts"],
    pool: "forks",
    maxWorkers: API_TEST_WORKERS,
    globalSetup: ["test/api/setup/global-setup.ts"],
    setupFiles: ["test/api/setup/worker-setup.ts"],
    env: { TZ: "UTC" },
    testTimeout: 30_000,
    hookTimeout: 120_000,
    reporters: CI ? ["default", "junit"] : ["default"],
    outputFile: { junit: "reports/junit.xml" },
  },
});
