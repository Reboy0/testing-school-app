import { expect, test as base } from "@playwright/test";
import { Application } from "@app/index";
import { ApiClient, register, type RegisterInput } from "@api/index";
import { createDb, deleteGuestCartByToken, deleteUserById, type Db } from "@school/db-client";
import { buildUserInput } from "@school/test-data";
import { API_URL, DATABASE_URL } from "@env";
import { signInBrowser } from "@utils/session";

export type CreatedUser = RegisterInput & { id: string };

type WorkerFixtures = { db: Db; api: ApiClient };
type TestFixtures = { createdUser: CreatedUser; app: Application; unauthorizedApp: Application };

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // One pool per worker, closed after the worker's last test.
  db: [
    async ({}, use) => {
      const db = createDb(DATABASE_URL);
      if (!(await db.ping())) throw new Error("Database ping failed: is `docker compose up -d` running?");
      await use(db);
      await db.close();
    },
    { scope: "worker" },
  ],

  // The shared API client against the running API. Sign-up is public, so it needs no session of its own.
  api: [async ({}, use) => use(new ApiClient(API_URL)), { scope: "worker" }],

  // A unique account per test, registered through the API and deleted in teardown (the app has no delete endpoint).
  createdUser: async ({ api, db }, use) => {
    const input = buildUserInput();
    const { id } = await register(api, input);
    await use({ ...input, id });
    await deleteUserById(db, id);
  },

  // Signed in without the login UI (signInBrowser in @utils/session). The API sets the session as HttpOnly cookies, so the sign-in goes through
  // page.request: its cookies land in this browser context, and the web app's requests to the API carry them.
  app: async ({ page, createdUser }, use) => {
    await signInBrowser(page, createdUser);
    await use(new Application(page));
  },

  // A browser with no session: sign-in pages, redirects, the visitor's view. A guest cart the browser started belongs
  // to no user, so the teardown deletes it by the browser's `cart_token` cookie.
  unauthorizedApp: async ({ page, db }, use) => {
    await use(new Application(page));
    const cartToken = (await page.context().cookies(API_URL)).find((c) => c.name === "cart_token")?.value;
    if (cartToken) await deleteGuestCartByToken(db, cartToken);
  },
});

export { expect };
