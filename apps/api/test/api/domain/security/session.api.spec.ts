import { describe, expect, test } from "@test/api/setup/test";
import { createUser, issueExpiredToken, issueForeignToken, type TestUser } from "@test/api/state/users.state";

describe("Protected endpoints", () => {
  // One scenario, one row per way a session can be missing or invalid (NFR-SEC-01).
  test.for([
    { label: "no session cookie", token: async (): Promise<string | undefined> => undefined },
    { label: "a malformed token", token: async (): Promise<string | undefined> => "not-a-jwt" },
    { label: "a token signed with another key", token: (user: TestUser): Promise<string | undefined> => issueForeignToken(user) },
    { label: "an expired token", token: (user: TestUser): Promise<string | undefined> => issueExpiredToken(user) },
  ])("XC-06: N. GET /users/me with $label returns 401 in the API error format", async ({ token }, { api }) => {
    const user = await createUser();
    api.setToken(await token(user));

    const res = await api.request({ method: "GET", url: "/users/me" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ code: "UNAUTHENTICATED", message: expect.any(String), fieldErrors: null });
  });
});
