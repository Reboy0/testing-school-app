import { describe, expect, it } from "vitest";
import { getMe, updateMe } from "@school/api-client";
import { createApi } from "@test/api/setup/app";
import { createUser, findUser, issueToken } from "@test/api/state/users.state";

describe("GET /users/me", () => {
  it("PROF-01: the signed-in user gets their own profile with exactly the documented fields", async () => {
    const user = await createUser({ name: "Dana" });
    const api = createApi();
    api.setToken(await issueToken(user));

    const profile = await getMe(api);

    expect(profile).toEqual({
      id: user.id,
      email: user.email,
      name: "Dana",
      phone: null,
      role: "USER",
      createdAt: expect.any(String),
    });
  });
});

describe("GET /users/:id", () => {
  // Known defect: the route returns any user's profile (users.controller.ts, getById).
  it.fails("PROF-02: N. requesting another user's profile by id returns 403", async () => {
    const [owner, other] = await Promise.all([createUser(), createUser()]);
    const api = createApi();
    api.setToken(await issueToken(owner));

    const res = await api.request({ method: "GET", url: `/users/${other.id}` });

    expect(res.status).toBe(403);
  });
});

describe("PATCH /users/me", () => {
  it("PROF-03: updating the phone alone leaves the name as it was", async () => {
    const user = await createUser({ name: "Dana" });
    const api = createApi();
    api.setToken(await issueToken(user));

    await updateMe(api, { phone: "+380501234567" });

    expect(await findUser(user.id)).toMatchObject({ name: "Dana", phone: "+380501234567" });
  });
});
