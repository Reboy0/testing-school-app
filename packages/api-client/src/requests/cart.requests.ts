import { ApiClient } from "#client/api-client";

export const getCart = (api: ApiClient) => api.request({ method: "GET", url: "/cart" });

export const addToCart = (api: ApiClient, productId: string, quantity: number) =>
  api.request({ method: "POST", url: "/cart/items", body: { productId, quantity } });
