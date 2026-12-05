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
