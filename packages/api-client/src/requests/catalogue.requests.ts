import { ApiClient } from "#client/api-client";

export interface CataloguePageDto {
  items: Array<{ id: string; slug: string; name: string; price: number; [field: string]: unknown }>;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export const listProducts = (api: ApiClient, query: Record<string, string | number> = {}) =>
  api.get<CataloguePageDto>("/products", { query });

export const listCategories = (api: ApiClient) => api.get<Array<{ slug: string; name: string }>>("/categories");
