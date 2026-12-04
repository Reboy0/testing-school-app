import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { CI, NEXT_PUBLIC_API_URL } from "#test/env";

// Frontend suite: <Component>.spec.tsx and <name>.spec.ts next to the file under test (app/, components/, lib/).
export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    include: ["{app,components,lib}/**/*.spec.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    env: { TZ: "UTC", NEXT_PUBLIC_API_URL },
    reporters: CI ? ["default", "junit"] : ["default"],
    outputFile: { junit: "reports/junit.xml" },
  },
});
