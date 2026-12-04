import { emptyCartDto, errorDto, type ProfileDto } from "@school/test-data";
import { mockApi } from "#test/api-mock";

// Response bodies come from @school/test-data, shared by every suite; this file only wires them into MSW.

/** The session request every page sends on load: signed in as `user`, or signed out (401) with no user. */
export const mockSession = (user?: ProfileDto) =>
  mockApi(
    "GET",
    "users/me",
    user ? { status: 200, body: user } : { status: 401, body: errorDto("UNAUTHENTICATED", "Sign in to continue") },
  );

/** The cart request every page sends on load. */
export const mockCart = (cart: object = emptyCartDto()) => mockApi("GET", "cart", { status: 200, body: cart });
