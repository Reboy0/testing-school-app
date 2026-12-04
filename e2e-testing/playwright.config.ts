import os from "node:os";
import { defineConfig, devices } from "@playwright/test";
import { API_URL, BASE_URL, CI } from "@env";

const CPU = os.cpus()?.length ?? 2;
const WORKERS = CI ? Math.min(3, CPU) : Math.max(1, Math.min(6, CPU - 1));

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  workers: WORKERS,
  reporter: [["list"], ["html", { open: "never" }], ["junit", { outputFile: "test-results/junit.xml", embedAnnotationsAsProperties: true }]],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: BASE_URL,
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    trace: CI ? "on-first-retry" : "retain-on-failure",
    video: CI ? "off" : "retain-on-failure",
    screenshot: "only-on-failure",
  },
  // The stack under test. Locally a running API and web app are reused; in CI a busy port fails the run instead of
  // testing someone else's app. The database must be migrated and seeded first (`pnpm db:reset`).
  webServer: [
    { command: "pnpm --dir .. dev", url: `${API_URL}/health`, reuseExistingServer: !CI, timeout: 120_000 },
    { command: "pnpm --dir .. --filter @school/web dev", url: BASE_URL, reuseExistingServer: !CI, timeout: 120_000 },
  ],
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
