import { formatUsd, SEEDED_PRODUCTS } from "@school/test-data";
import { test } from "@fixture/test";

const { woodenTrainSet, iphoneDock, webcam } = SEEDED_PRODUCTS;

test.describe("Cart amounts", () => {
  test("CRT-12: the cart shows each line's unit price, struck total and amount payable, then the subtotal, discount and total", async ({
    app: { catalogue, cart },
  }) => {
    await catalogue.open();
    await catalogue.search(woodenTrainSet.name);
    await catalogue.expectProductPrice(woodenTrainSet.name, formatUsd(3679)); // 4599 less 20% (920)
    await catalogue.addToCartAndExpectAdded(woodenTrainSet.name);
    await catalogue.search(webcam.name);
    await catalogue.addToCartAndExpectAdded(webcam.name);
    await cart.open();

    await cart.increaseQuantity(woodenTrainSet.name);

    // 2 × 4599 = 9198, 20% of the line = 1839.6 → 1840 off, 7358 payable; the webcam is full price.
    await cart.expectLine(woodenTrainSet.name, { unitPrice: formatUsd(4599), struckTotal: formatUsd(9198), payable: formatUsd(7358) });
    await cart.expectLine(webcam.name, { unitPrice: formatUsd(4200), payable: formatUsd(4200) });
    await cart.expectSummary({ subtotal: formatUsd(13398), discount: formatUsd(1840), total: formatUsd(11558) });
    await cart.expectCartCount(3);
  });

  // Known defect: the discount is rounded per unit, then multiplied: 3 × round(499.75) = 1500 instead of 1499
  // (apps/api/src/common/money.ts, lineDiscountCents).
  test.fail("CRT-13: three iPhone docks at 25% off get one discount from the line total, rounded to the cent", async ({
    app: { catalogue, cart },
  }) => {
    await catalogue.open();
    await catalogue.search(iphoneDock.name);
    await catalogue.addToCartAndExpectAdded(iphoneDock.name);
    await cart.open();

    await cart.increaseQuantity(iphoneDock.name);
    await cart.increaseQuantity(iphoneDock.name);

    // 3 × 1999 = 5997, 25% = 1499.25 → 1499 off, 4498 payable.
    await cart.expectSummary({ subtotal: formatUsd(5997), discount: formatUsd(1499), total: formatUsd(4498) });
  });
});
