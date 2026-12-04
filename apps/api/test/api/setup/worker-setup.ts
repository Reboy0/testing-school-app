import "reflect-metadata";
import { afterAll, beforeAll, inject } from "vitest";
import { bootstrapTestApp, closeTestApp } from "@test/api/setup/app";
import { workerDbName } from "@test/api/setup/global-setup";
import { VITEST_POOL_ID } from "#test/env";

// Each worker talks to its own database (cloned in global-setup). The app under test reads its config from
// process.env, so the worker writes it there before the app boots; tests import theirs from #test/env.
const { db } = inject("apiTestInfra");
Object.assign(process.env, {
  DATABASE_URL: `postgresql://${db.user}:${db.password}@${db.host}:${db.port}/${workerDbName(VITEST_POOL_ID)}`,
  JWT_SECRET: "api-test-secret",
  APP_URL: "http://web.test",
  SMTP_HOST: "",
});

beforeAll(bootstrapTestApp);
afterAll(closeTestApp);
