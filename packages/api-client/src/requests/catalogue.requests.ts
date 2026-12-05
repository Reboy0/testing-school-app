import { ApiClient } from "#client/api-client";

export interface ProductDto {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  discountPercent: number;
  effectivePriceCents: number;
  imageUrl: string;
  stock: number;
  categories: Array<{ id: string; slug: string; name: string }>;
}

export interface CataloguePageDto {
  items: ProductDto[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export type CatalogueQuery = Partial<Record<"q" | "category" | "minPrice" | "maxPrice" | "sort" | "page", string | number>>;

export const listProducts = (api: ApiClient, query: CatalogueQuery = {}) => api.get<CataloguePageDto>("/products", { query });

export const listCategories = (api: ApiClient) => api.get<Array<{ id: string; slug: string; name: string }>>("/categories");
