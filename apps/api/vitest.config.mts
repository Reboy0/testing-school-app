import { defineConfig } from "vitest/config";
import { CI } from "#test/env";

// Backend unit suite: src/**/*.unit.spec.ts, next to the file under test.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.unit.spec.ts"],
    env: { TZ: "UTC" },
    reporters: CI ? ["default", "junit"] : ["default"],
    outputFile: { junit: "reports/junit.xml" },
  },
});
