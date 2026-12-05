import { buildUserInput } from "@school/test-data";
import { describe, expect, test } from "@test/api/setup/test";
import { deleteUser } from "@test/api/state/sql/users.sql";
import { registerCleanup } from "@test/api/state/cleanup";
import { findUser } from "@test/api/state/users.state";

describe("POST /auth/register", () => {
  test("REG-01: a visitor registers with an email, a name and a strong password and is signed in", async ({ api }) => {
    const input = buildUserInput({ name: "Dana" });

    const res = await api.request<{ id: string }>({ method: "POST", url: "/auth/register", body: input });
    if (res.body?.id) registerCleanup(`user ${res.body.id}`, () => deleteUser(res.body.id));

    expect(res.status).toBe(201);
    expect(res.cookies).toHaveProperty("access_token");
    expect(res.cookies).toHaveProperty("refresh_token");
    expect(await findUser(res.body.id)).toMatchObject({ email: input.email, name: "Dana" });
  });

  // One scenario, one row per password rule (AUTH-01); each breaks exactly one rule. test.for passes the row first
  // and the test context (with the `api` fixture) second.
  test.for([
    { label: "of 9 characters", password: "Passwor12", message: "Password must be at least 10 characters" },
    { label: "without an upper-case letter", password: "password123", message: "Password must contain an uppercase letter" },
    { label: "without a lower-case letter", password: "PASSWORD123", message: "Password must contain a lowercase letter" },
    { label: "without a digit", password: "Passwordabc", message: "Password must contain a digit" },
  ])("REG-02: N. a password $label is refused: $message", async ({ password, message }, { api }) => {
    const res = await api.request({ method: "POST", url: "/auth/register", body: buildUserInput({ password }) });
    const id = (res.body as { id?: string })?.id;
    if (id) registerCleanup(`user ${id}`, () => deleteUser(id)); // only if the API wrongly accepted it

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ code: "VALIDATION_FAILED", fieldErrors: { password: [message] } });
  });
});
