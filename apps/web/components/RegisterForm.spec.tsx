import { errorDto } from "@school/test-data";
import { mockApi } from "#test/api-mock";
import { describe, expect, test } from "#test/test";

describe("RegisterForm", () => {
  test("XC-01: N. a password the API rejects shows the API's message beside the password field", async ({ registerForm }) => {
    const register = mockApi("POST", "auth/register", {
      status: 400,
      body: errorDto("VALIDATION_FAILED", "Check the highlighted fields", {
        password: ["Password must contain a digit"],
      }),
    });

    await registerForm.fill({ email: "dana@example.com", name: "Dana", password: "Passwordless" });
    await registerForm.submit();

    await expect.poll(() => registerForm.password()).toHaveAccessibleDescription("Password must contain a digit");
    expect(registerForm.email()).not.toHaveAttribute("aria-invalid");
    expect(register.requests).toEqual([
      expect.objectContaining({
        path: "auth/register",
        body: { email: "dana@example.com", name: "Dana", password: "Passwordless" },
      }),
    ]);
  });
});
