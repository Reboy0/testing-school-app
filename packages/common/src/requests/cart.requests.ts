import type { ApiClient } from "#client/api-client";

export const addToCart = (api: ApiClient, productId: string, quantity = 1) =>
  api.post<unknown>("/cart/items", { productId, quantity });
