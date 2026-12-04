// Facts about the catalogue `pnpm db:reset` seeds (apps/api/prisma/catalogue-data.ts). Suites that run against the
// seeded database (E2E) pick their products here, so a change to the seed shows up in one place.

export interface SeededProduct {
  name: string;
  priceCents: number;
  discountPercent: number;
}

export const SEEDED_PRODUCTS = {
  /** On sale; at quantity 2 the line discount is the same however it is rounded (9198 × 20% = 1839.6 → 1840). */
  woodenTrainSet: { name: "Wooden train set", priceCents: 4599, discountPercent: 20 },
  /** On sale; at quantity 3 the spec's line discount (5997 × 25% = 1499.25 → 1499) differs from 3 × round(499.75) = 1500. */
  iphoneDock: { name: "iPhone dock", priceCents: 1999, discountPercent: 25 },
  /** Full price. */
  jigsawPuzzle: { name: "1000-piece jigsaw puzzle", priceCents: 1899, discountPercent: 0 },
  /** Full price. */
  webcam: { name: "1080p webcam", priceCents: 4200, discountPercent: 0 },
} satisfies Record<string, SeededProduct>;

/** A category with more than one page of products (16 at 12 a page). */
export const SEEDED_CATEGORY_WITH_TWO_PAGES = { slug: "books", name: "Books", productCount: 16 };

/** Formats cents the way the web app shows prices (apps/web/lib/money.ts: en-US, USD). */
export function formatUsd(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}
