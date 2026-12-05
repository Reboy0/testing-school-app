import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { createElement } from "react";
import { RegisterForm } from "@/components/RegisterForm";
import { renderWithProviders } from "#test/render";

/**
 * The register form as a test drives it, like an E2E page object: it renders the form inside the app's providers
 * and is the one place that knows how to reach each field. Specs get it from the `registerForm` fixture.
 */
export class RegisterFormObject {
  readonly email = () => screen.getByRole("textbox", { name: "Email address" });
  readonly name = () => screen.getByRole("textbox", { name: "Name" });
  // A password input has no ARIA role and the app has no test ids, so its label is the accessible way in.
  readonly password = () => screen.getByLabelText("Password");
  readonly submitButton = () => screen.getByRole("button", { name: "Create account" });

  constructor(private readonly user: UserEvent) {
    renderWithProviders(createElement(RegisterForm));
  }

  async fill(input: { email: string; name: string; password: string }): Promise<void> {
    await this.user.type(this.email(), input.email);
    await this.user.type(this.name(), input.name);
    await this.user.type(this.password(), input.password);
  }

  async submit(): Promise<void> {
    await this.user.click(this.submitButton());
  }
}
