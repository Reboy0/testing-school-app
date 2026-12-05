import { expect, type Locator, type Response } from "@playwright/test";
import { AppPage } from "@app/abstract-classes";
import { CATALOGUE_TIMEOUT, MUTATION_TIMEOUT } from "@app/declaration/timeouts";

export class Catalogue extends AppPage {
  private readonly heading = this.page.getByRole("heading", { name: "Catalogue", level: 1 });
  private readonly searchInput = this.page.getByRole("textbox", { name: "Search" });
  private readonly categorySelect = this.page.getByRole("combobox", { name: "Category" });
  private readonly products = this.page.getByRole("main").getByRole("listitem");
  private readonly nextPageButton = this.page.getByRole("button", { name: "Next" });
  private readonly content = this.page.getByRole("main");
  private readonly productCard = (name: string): Locator =>
    this.products.filter({ has: this.page.getByRole("heading", { name, exact: true }) });

  async open(): Promise<void> {
    await this.page.goto("/catalogue");
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/catalogue$/);
    await expect(this.heading).toBeVisible();
    await expect(this.products.first()).toBeVisible({ timeout: CATALOGUE_TIMEOUT });
  }

  /** Types a search term and waits for the catalogue request that carries it. */
  async search(term: string): Promise<void> {
    await Promise.all([this.waitForProducts((url) => url.searchParams.get("q") === term), this.searchInput.fill(term)]);
  }

  /** Picks a category by its label and waits for the catalogue request that carries it. */
  async filterByCategory(label: string, slug: string): Promise<void> {
    await Promise.all([
      this.waitForProducts((url) => url.searchParams.get("category") === slug),
      this.categorySelect.selectOption({ label }),
    ]);
  }

  async goToNextPage(): Promise<void> {
    await Promise.all([this.waitForProducts((url) => url.searchParams.has("page")), this.nextPageButton.click()]);
  }

  async expectPage(page: number): Promise<void> {
    await expect(this.content).toContainText(new RegExp(`Page ${page} of \\d+`), { timeout: CATALOGUE_TIMEOUT });
  }

  /** The product names the catalogue shows right now, in order. */
  async shownProductNames(): Promise<string[]> {
    return this.products.getByRole("heading").allTextContents();
  }

  /** Exactly these products are shown (in any order); polled, because the list re-renders after each response. */
  async expectShownProducts(names: string[]): Promise<void> {
    await expect.poll(async () => (await this.shownProductNames()).sort(), { timeout: CATALOGUE_TIMEOUT }).toEqual([...names].sort());
  }

  async expectProductPrice(name: string, price: string): Promise<void> {
    await expect(this.productCard(name)).toContainText(price);
  }

  /** CART-10: clicks "Add to cart" on the product's card and asserts the API accepted it. */
  async addToCartAndExpectAdded(name: string): Promise<void> {
    const card = this.productCard(name);
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.url().endsWith("/cart/items") && r.request().method() === "POST"),
      card.getByRole("button", { name: "Add to cart" }).click(),
    ]);
    expect(response.ok(), `POST /cart/items -> ${response.status()}`).toBeTruthy();
  }

  /** CART-10: the card says how many of the product the cart holds. */
  async expectInCart(name: string, quantity: number): Promise<void> {
    await expect(this.productCard(name)).toContainText(`In your cart: ${quantity}`, { timeout: MUTATION_TIMEOUT });
  }

  private waitForProducts(matches: (url: URL) => boolean): Promise<Response> {
    return this.page.waitForResponse((r) => {
      const url = new URL(r.url());
      return url.pathname === "/products" && r.request().method() === "GET" && matches(url);
    });
  }
}
