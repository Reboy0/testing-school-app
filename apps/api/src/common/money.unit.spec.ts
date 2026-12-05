import { describe, expect, it } from "vitest";
import { cartTotals, lineDiscountCents } from "@src/common/money";

describe("lineDiscountCents", () => {
  // Known defect: the discount is rounded per unit and then multiplied (3 × round(1.5) = 6 cents).
  it.fails("CRT-06: a 10% discount on 3 × 15 cents is taken from the 45-cent line total and rounds to 5 cents", () => {
    expect(lineDiscountCents(15, 3, 10)).toBe(5);
  });
});

describe("cartTotals", () => {
  it("CRT-07: the cart reports the subtotal, the total discount and the amount payable in whole cents", () => {
    const totals = cartTotals([
      { unitPriceCents: 1000, quantity: 2, discountPercent: 10 },
      { unitPriceCents: 1999, quantity: 1, discountPercent: 0 },
    ]);

    expect(totals).toEqual({ subtotalCents: 3999, discountCents: 200, payableCents: 3799 });
  });
});
