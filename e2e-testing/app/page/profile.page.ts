import { expect } from "@playwright/test";
import { AppPage } from "@app/abstract-classes";
import { SESSION_TIMEOUT } from "@app/declaration/timeouts";

export class Profile extends AppPage {
  private readonly heading = this.page.getByRole("heading", { name: "Profile", level: 1 });
  private readonly addressesHeading = this.page.getByRole("heading", { name: "Addresses", level: 2 });
  private readonly content = this.page.getByRole("main");

  async open(): Promise<void> {
    await this.page.goto("/profile");
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/profile$/);
    await expect(this.heading).toBeVisible();
    await expect(this.addressesHeading).toBeVisible({ timeout: SESSION_TIMEOUT });
  }

  async expectEmailShown(email: string): Promise<void> {
    // The email is a plain paragraph with no role or test id, so the page content is asserted rather than located.
    await expect(this.content).toContainText(email);
  }
}
