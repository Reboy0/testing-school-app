import { expect } from "@playwright/test";
import { AppPage } from "@app/abstract-classes";

export class SignIn extends AppPage {
  private readonly heading = this.page.getByRole("heading", { name: "Sign in", level: 1 });
  private readonly emailInput = this.page.getByRole("textbox", { name: "Email address" });
  // A password input has no ARIA role, so getByRole cannot reach it; its label is the accessible way in.
  private readonly passwordInput = this.page.getByLabel("Password");
  private readonly submitButton = this.page.getByRole("button", { name: "Sign in" });

  async open(): Promise<void> {
    await this.page.goto("/login");
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login\b/);
    await expect(this.heading).toBeVisible();
  }

  /** The sign-in page a guarded page sent the visitor to, carrying where to come back to (`?returnTo=`). */
  async expectReturnTo(path: string): Promise<void> {
    await this.expectLoaded();
    await expect(this.page).toHaveURL((url) => url.searchParams.get("returnTo") === path);
  }

  /** Signs in through the form and asserts the API accepted the credentials. */
  async signInAndExpectAccepted(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.url().endsWith("/auth/login") && r.request().method() === "POST"),
      this.submitButton.click(),
    ]);
    expect(response.status()).toBe(200);
  }
}
