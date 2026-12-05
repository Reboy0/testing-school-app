import { expect } from "@playwright/test";
import { AppPage } from "@app/abstract-classes";
import { SESSION_TIMEOUT } from "@app/declaration/timeouts";

export class Home extends AppPage {
  private readonly heading = this.page.getByRole("heading", { level: 1 });
  private readonly logInLink = this.page.getByRole("main").getByRole("link", { name: "Log in" });
  private readonly createAccountLink = this.page.getByRole("main").getByRole("link", { name: "Create an account" });
  private readonly profileLink = this.page.getByRole("main").getByRole("link", { name: "Your profile" });
  private readonly shopHeading = this.page.getByRole("heading", { name: "Browse the shop" });

  async open(): Promise<void> {
    await this.page.goto("/");
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/$/);
    await expect(this.shopHeading).toBeVisible();
  }

  async expectVisitorIntro(): Promise<void> {
    await expect(this.heading).toHaveText("School App", { timeout: SESSION_TIMEOUT });
    await expect(this.logInLink).toHaveAttribute("href", "/login");
    await expect(this.createAccountLink).toHaveAttribute("href", "/register");
  }

  async expectGreeting(name: string): Promise<void> {
    await expect(this.heading).toHaveText(`Welcome back, ${name}`, { timeout: SESSION_TIMEOUT });
    await expect(this.profileLink).toHaveAttribute("href", "/profile");
  }
}
