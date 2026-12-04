import { mockApi } from "#test/api-mock";
import type { UserProfile } from "@/lib/types";

export const profile = (overrides: Partial<UserProfile> = {}): UserProfile => ({
  id: "usr_1",
  email: "dana@example.com",
  name: "Dana",
  phone: null,
  role: "USER",
  createdAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

export const emptyCart = () => ({
  id: null,
  lines: [],
  itemCount: 0,
  subtotalCents: 0,
  discountCents: 0,
  payableCents: 0,
});

/** The session request every page sends on load: signed in as `user`, or signed out (401) with no user. */
export const mockSession = (user?: UserProfile) =>
  mockApi(
    "GET",
    "users/me",
    user
      ? { status: 200, body: user }
      : { status: 401, body: { code: "UNAUTHENTICATED", message: "Sign in to continue", fieldErrors: null } },
  );

/** The cart request every page sends on load. */
export const mockCart = (cart: object = emptyCart()) => mockApi("GET", "cart", { status: 200, body: cart });
