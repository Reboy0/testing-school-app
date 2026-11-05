import type { ApiClient } from "#client/api-client";

export interface Product {
  id: string;
  name: string;
  priceCents: number;
}

export interface ProductPage {
  items: Product[];
  total: number;
}

export const listProducts = (api: ApiClient, query: Record<string, string | number> = {}) =>
  api.get<ProductPage>("/products", { query });
