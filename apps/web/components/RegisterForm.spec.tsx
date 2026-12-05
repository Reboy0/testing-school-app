import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { errorDto } from "@school/test-data";
import { RegisterForm } from "@/components/RegisterForm";
import { mockApi } from "#test/api-mock";
import { mockCart, mockSession } from "#test/fixtures";
import { renderWithProviders } from "#test/render";

describe("RegisterForm", () => {
  it("XC-01: N. a password the API rejects shows the API's message beside the password field", async () => {
    mockSession();
    mockCart();
    const register = mockApi("POST", "auth/register", {
      status: 400,
      body: errorDto("VALIDATION_FAILED", "Check the highlighted fields", {
        password: ["Password must contain a digit"],
      }),
    });
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    await user.type(screen.getByRole("textbox", { name: "Email address" }), "dana@example.com");
    await user.type(screen.getByRole("textbox", { name: "Name" }), "Dana");
    // A password input has no ARIA role; its label is the accessible way in.
    await user.type(screen.getByLabelText("Password"), "Passwordless");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    const password = screen.getByLabelText("Password");
    await expect.poll(() => password).toHaveAccessibleDescription("Password must contain a digit");
    expect(screen.getByRole("textbox", { name: "Email address" })).not.toHaveAttribute("aria-invalid");
    expect(register.requests).toEqual([
      expect.objectContaining({
        path: "auth/register",
        body: { email: "dana@example.com", name: "Dana", password: "Passwordless" },
      }),
    ]);
  });
});
