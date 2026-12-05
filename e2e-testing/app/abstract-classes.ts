import { expect, type Locator, type Page } from "@playwright/test";
import { SESSION_TIMEOUT } from "@app/declaration/timeouts";

export abstract class PageHolder {
  constructor(protected readonly page: Page) {}
}

/** A page of the app: every page proves navigation succeeded, and every page carries the site header. */
export abstract class AppPage extends PageHolder {
  abstract expectLoaded(): Promise<void>;

  // The site header, shared by every page (components/SiteHeader.tsx). The app has no data-testid attributes and is
  // not changed for the tests, so locators use roles and accessible names.
  private readonly header = this.page.getByRole("banner");
  private readonly signOutButton = this.header.getByRole("button", { name: "Sign out" });
  private readonly headerLink = (name: string): Locator => this.header.getByRole("link", { name, exact: true });
  // "Cart" while the cart loads, then "Cart (N)" (components/CartBadge.tsx).
  private readonly cartLink = this.header.getByRole("link", { name: /^Cart\b/ });

  /** NFR-RESP-01: nothing on the page is wider than the viewport, so there is no horizontal scroll. */
  async expectNoHorizontalScroll(): Promise<void> {
    await expect
      .poll(() => this.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(0);
  }

  /** CART-08: the count beside the cart in the header. */
  async expectCartCount(count: number): Promise<void> {
    await expect(this.cartLink).toHaveText(`Cart (${count})`, { timeout: SESSION_TIMEOUT });
  }

  async openCartFromHeader(): Promise<void> {
    await this.cartLink.click();
    await expect(this.page).toHaveURL(/\/cart$/);
  }

  /** Signs out and waits for the app's own navigation home (SiteHeader pushes "/"), so the next goto cannot race it. */
  async signOutFromHeader(): Promise<void> {
    await this.signOutButton.click();
    await expect(this.signOutButton).toBeHidden({ timeout: SESSION_TIMEOUT });
    await expect(this.page).toHaveURL(/\/$/, { timeout: SESSION_TIMEOUT });
  }

  async expectSignedInHeader(name: string): Promise<void> {
    await expect(this.headerLink(name)).toHaveAttribute("href", "/profile", { timeout: SESSION_TIMEOUT });
    await expect(this.signOutButton).toBeVisible();
    await expect(this.headerLink("Login")).toBeHidden();
    await expect(this.headerLink("Register")).toBeHidden();
  }

  async expectSignedOutHeader(): Promise<void> {
    await expect(this.headerLink("Login")).toBeVisible({ timeout: SESSION_TIMEOUT });
    await expect(this.headerLink("Register")).toBeVisible();
    await expect(this.signOutButton).toBeHidden();
  }
}
