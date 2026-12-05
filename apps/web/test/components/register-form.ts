import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";
import { createElement } from "react";
import { expect } from "vitest";
import { RegisterForm } from "@/components/RegisterForm";
import type { SentRequest } from "#test/api-mock";
import { renderWithProviders } from "#test/render";

/**
 * The register form as a test drives it, like an E2E page object: it renders the form inside the app's providers
 * and is the one place that knows how to reach each field. Specs get it from the `registerForm` fixture.
 */
type Field = "email" | "name" | "password";
type RegisterInput = { email: string; name: string; password: string };

export class RegisterFormObject {
  readonly email = () => screen.getByRole("textbox", { name: "Email address" });
  readonly name = () => screen.getByRole("textbox", { name: "Name" });
  // A password input has no ARIA role and the app has no test ids, so its label is the accessible way in.
  readonly password = () => screen.getByLabelText("Password");
  readonly submitButton = () => screen.getByRole("button", { name: "Create account" });

  constructor(private readonly user: UserEvent) {
    renderWithProviders(createElement(RegisterForm));
  }

  async fill(input: RegisterInput): Promise<void> {
    await this.user.type(this.email(), input.email);
    await this.user.type(this.name(), input.name);
    await this.user.type(this.password(), input.password);
  }

  async submit(): Promise<void> {
    await this.user.click(this.submitButton());
  }

  /** AUTH-08: the field is described by this message, i.e. it is shown beside the field it refers to. */
  async expectFieldError(field: Field, message: string): Promise<void> {
    await expect.poll(() => this[field]()).toHaveAccessibleDescription(message);
  }

  async expectFieldValid(field: Field): Promise<void> {
    expect(this[field]()).not.toHaveAttribute("aria-invalid");
  }

  /** The form sent exactly one registration, with exactly what was typed. */
  expectRegistrationSent(register: { requests: SentRequest[] }, input: RegisterInput): void {
    expect(register.requests).toEqual([expect.objectContaining({ path: "auth/register", body: input })]);
  }
}
