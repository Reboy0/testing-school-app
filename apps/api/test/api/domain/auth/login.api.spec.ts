import { login } from "@school/api-client";
import { uniqueEmail } from "@school/test-data";
import { describe, expect, test, beforeEach } from "@test/api/setup/test";
import { createUser } from "@test/api/state/users.state";

// HTTP sign-in is what these specs test, so they are the only ones that sign in over HTTP.
describe("POST /auth/login", () => {
  let user: Awaited<ReturnType<typeof createUser>>;
  beforeEach(async () => {
    user = await createUser();
  });
  test("LOGIN-01: a successful sign-in sets HttpOnly session cookies for 15 minutes and 30 days", async ({ api }) => {
    


    const res = await login(api, { email: user.email, password: user.password });

    expect(res.status).toBe(200);
    const setCookie = ([] as string[]).concat(res.headers["set-cookie"] ?? []);
    const access = setCookie.find((c) => c.startsWith("access_token="));
    const refresh = setCookie.find((c) => c.startsWith("refresh_token="));
    expect(access).toMatch(/HttpOnly/i);
    expect(access).toMatch(/Max-Age=900\b/);
    expect(refresh).toMatch(/HttpOnly/i);
    expect(refresh).toMatch(/Max-Age=2592000\b/);
  });

  // Known defect: an unknown email answers 404 NO_SUCH_USER, a wrong password 401 (auth.service.ts, login).
  test.fails("LOGIN-02: N. a wrong password and an unknown email get the same 401 and body", async ({ api }) => {

    const wrongPassword = await login(api, { email: user.email, password: "Wrong-password-1" });
    const unknownEmail = await login(api, { email: uniqueEmail("nobody"), password: "Wrong-password-1" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(wrongPassword.status);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
  });
});
