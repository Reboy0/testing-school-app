import { expect } from "@playwright/test";
import { type ApiClient, listProducts, type ProductDto } from "@api/index";

/**
 * Every product matching `query`, read page by page until a page comes back empty. The catalogue's own page count is
 * not trusted for this: it is one of the things under test (CAT-08).
 */
export async function listAllProducts(api: ApiClient, query: Record<string, string> = {}): Promise<ProductDto[]> {
  const all: ProductDto[] = [];
  for (let page = 1; ; page++) {
    const { items } = await listProducts(api, { ...query, page });
    if (items.length === 0) return all;
    all.push(...items);
  }
}

/**
 * The names of the products the spec says a filter must show, worked out from the whole unfiltered catalogue (the
 * oracle), sorted. Fails if none match, so a filter test can never pass by showing nothing.
 */
export async function expectedProductNames(api: ApiClient, matches: (product: ProductDto) => boolean): Promise<string[]> {
  const names = (await listAllProducts(api)).filter(matches).map((p) => p.name).sort();
  expect(names.length, "the seeded catalogue has products for this filter").toBeGreaterThan(0);
  return names;
}
