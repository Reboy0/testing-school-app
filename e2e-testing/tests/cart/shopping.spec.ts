import { SEEDED_PRODUCTS } from "@school/test-data";
import { test } from "@fixture/test";

const { jigsawPuzzle, webcam } = SEEDED_PRODUCTS;

test.describe("Shopping: catalogue to cart", () => {
  // Known defect: removing a line drops it from the list but leaves the header count as it was
  // (apps/web/lib/cart.tsx, removeLine does not update itemCount).
  test.fail("CRT-11: the cart count follows every change: two products added in the catalogue, one removed in the cart", async ({
    app: { catalogue, cart },
  }) => {
    await catalogue.open();
    await catalogue.expectCartCount(0);

    await catalogue.search(jigsawPuzzle.name);
    await catalogue.addToCartAndExpectAdded(jigsawPuzzle.name);
    await catalogue.expectInCart(jigsawPuzzle.name, 1);
    await catalogue.expectCartCount(1);

    await catalogue.search(webcam.name);
    await catalogue.addToCartAndExpectAdded(webcam.name);
    await catalogue.expectInCart(webcam.name, 1);
    await catalogue.expectCartCount(2);

    await catalogue.openCartFromHeader();
    await cart.expectProducts([jigsawPuzzle.name, webcam.name]);

    await cart.removeLine(jigsawPuzzle.name);

    await cart.expectProducts([webcam.name]);
    await cart.expectCartCount(1);
  });
});
