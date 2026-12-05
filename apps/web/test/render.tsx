import { render, type RenderResult } from "@testing-library/react";
import type { ReactElement } from "react";
import { CartProvider } from "@/lib/cart";
import { SessionProvider } from "@/lib/session";

/**
 * Renders inside the app's real providers, as app/layout.tsx does. The session and the cart load over the network,
 * so a test answers GET /users/me and GET /cart with mockApi() (see test/fixtures.ts).
 */
export function renderWithProviders(ui: ReactElement): RenderResult {
  return render(
    <SessionProvider>
      <CartProvider>{ui}</CartProvider>
    </SessionProvider>,
  );
}
