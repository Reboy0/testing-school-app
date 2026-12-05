import { expect, type Locator } from "@playwright/test";
import { AppPage } from "@app/abstract-classes";
import { MUTATION_TIMEOUT, SESSION_TIMEOUT } from "@app/declaration/timeouts";

// A line's quantity has no role or label of its own; it is asserted through the line's amounts (unit price × quantity),
// the header count and the catalogue card, never located by its text.
export interface CartLineView {
  /** "$45.99 each" */
  unitPrice: string;
  /** The amount payable for the line, after its discount. */
  payable: string;
  /** The line total before the discount, shown struck through only when the line is discounted. */
  struckTotal?: string;
}

export class Cart extends AppPage {
  private readonly heading = this.page.getByRole("heading", { name: "Your cart", level: 1 });
  private readonly content = this.page.getByRole("main");
  private readonly lines = this.page.getByRole("main").getByRole("listitem");
  private readonly line = (name: string): Locator =>
    this.lines.filter({ has: this.page.getByRole("button", { name: `Remove ${name} from the cart` }) });
  private readonly summaryValue = (term: string): Locator =>
    this.page.getByRole("main").getByRole("term").filter({ hasText: new RegExp(`^${term}$`) }).locator("xpath=following-sibling::dd");

  async open(): Promise<void> {
    await this.page.goto("/cart");
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/cart$/);
    await expect(this.heading).toBeVisible();
  }

  async expectProducts(names: string[]): Promise<void> {
    await expect(this.lines).toHaveCount(names.length, { timeout: SESSION_TIMEOUT });
    for (const name of names) await expect(this.line(name)).toBeVisible();
  }

  async expectEmpty(): Promise<void> {
    await expect(this.content).toContainText("Your cart is empty", { timeout: SESSION_TIMEOUT });
  }

  async expectLine(name: string, view: CartLineView): Promise<void> {
    const line = this.line(name);
    await expect(line).toContainText(`${view.unitPrice} each`, { timeout: MUTATION_TIMEOUT });
    await expect(line).toContainText(view.payable);
    if (view.struckTotal) await expect(line.locator("s")).toHaveText(view.struckTotal);
    else await expect(line.locator("s")).toHaveCount(0);
  }

  /** CART-07: the cart-wide amounts; `discount` is omitted when nothing in the cart is on sale. */
  async expectSummary(amounts: { subtotal: string; discount?: string; total: string }): Promise<void> {
    await expect(this.summaryValue("Subtotal")).toHaveText(amounts.subtotal, { timeout: MUTATION_TIMEOUT });
    if (amounts.discount) await expect(this.summaryValue("Discount")).toHaveText(`−${amounts.discount}`);
    else await expect(this.summaryValue("Discount")).toHaveCount(0);
    await expect(this.summaryValue("Total")).toHaveText(amounts.total);
  }

  async increaseQuantity(name: string): Promise<void> {
    const control = this.line(name).getByRole("button", { name: `Add one more ${name}` });
    await this.changeLine(control, "PATCH");
    await expect(control).toBeEnabled({ timeout: MUTATION_TIMEOUT }); // the line is no longer busy
  }

  async decreaseQuantity(name: string): Promise<void> {
    const control = this.line(name).getByRole("button", { name: `Remove one ${name}` });
    await this.changeLine(control, "PATCH");
    await expect(control).toBeEnabled({ timeout: MUTATION_TIMEOUT });
  }

  async removeLine(name: string): Promise<void> {
    await this.changeLine(this.line(name).getByRole("button", { name: `Remove ${name} from the cart` }), "DELETE");
    await expect(this.line(name)).toBeHidden({ timeout: MUTATION_TIMEOUT });
  }

  /** Clicks a control of a line and asserts the API accepted the change. */
  private async changeLine(control: Locator, method: "PATCH" | "DELETE"): Promise<void> {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => /\/cart\/items\/[^/]+$/.test(new URL(r.url()).pathname) && r.request().method() === method),
      control.click(),
    ]);
    expect(response.ok(), `${method} /cart/items/:id -> ${response.status()}`).toBeTruthy();
  }
}
