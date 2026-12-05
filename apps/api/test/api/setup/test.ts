import { test as base, beforeEach } from "vitest";
import type { ApiClient } from "@school/api-client";
import { createApi } from "@test/api/setup/app";

/**
 * The API suite's `test`: every test gets its own `api` client, bound in-process to the app. A fresh one per test,
 * because `setToken` changes what every later request of that client sends.
 */
export const test = base.extend<{ api: ApiClient }>({
  api: async ({}, use) => {
    await use(createApi());
  },
});

export { describe, expect, beforeEach } from "vitest";
