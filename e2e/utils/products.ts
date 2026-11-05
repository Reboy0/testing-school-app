import { expect } from "@playwright/test";
import { listProducts, type ApiClient, type Product } from "@school/common";

/** The first product a search finds. */
export async function findProduct(api: ApiClient, query: string): Promise<Product> {
  const { items } = await listProducts(api, { q: query });
  expect(items.length, `no product matches "${query}"`).toBeGreaterThan(0);
  return items[0];
}

/** Every product a filter matches, across all of its pages. */
export async function allProducts(api: ApiClient, filter: Record<string, string> = {}): Promise<Product[]> {
  const products: Product[] = [];
  for (let page = 1; page < 50; page += 1) {
    const { items } = await listProducts(api, { ...filter, page });
    if (items.length === 0) break;
    products.push(...items);
  }
  return products;
}
