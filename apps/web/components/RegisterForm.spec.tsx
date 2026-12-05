import { errorDto } from "@school/test-data";
import { mockApi } from "#test/api-mock";
import { describe, test } from "#test/test";

const DANA = { email: "dana@example.com", name: "Dana", password: "Passwordless" };

describe("RegisterForm", () => {
  test("XC-01: N. a password the API rejects shows the API's message beside the password field", async ({ registerForm }) => {
    const register = mockApi("POST", "auth/register", {
      status: 400,
      body: errorDto("VALIDATION_FAILED", "Check the highlighted fields", { password: ["Password must contain a digit"] }),
    });

    await registerForm.fill(DANA);
    await registerForm.submit();

    await registerForm.expectFieldError("password", "Password must contain a digit");
    await registerForm.expectFieldValid("email");
    registerForm.expectRegistrationSent(register, DANA);
  });
});
