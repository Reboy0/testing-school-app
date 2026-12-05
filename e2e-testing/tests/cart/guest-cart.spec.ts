import { Application } from "@app/index";
import { addToCart, listProducts } from "@api/index";
import { formatUsd, SEEDED_PRODUCTS } from "@school/test-data";
import { test } from "@fixture/test";
import { Tag } from "@tags";
import { apiSignedInAs } from "@utils/api-session";
import { signInBrowser } from "@utils/session";

const { jigsawPuzzle, webcam } = SEEDED_PRODUCTS;

test.describe("Guest cart", () => {
  test("CRT-14: a visitor's cart is still there after a reload and on a later visit in a new tab", { tag: Tag.Smoke }, async ({
    unauthorizedApp: { catalogue },
    page,
  }) => {
    await catalogue.open();
    await catalogue.search(webcam.name);
    await catalogue.addToCartAndExpectAdded(webcam.name);
    await catalogue.expectCartCount(1);

    await page.reload();
    await catalogue.expectCartCount(1);

    // A later visit: a new tab of the same browser, straight to the cart.
    const later = new Application(await page.context().newPage());
    await later.cart.open();
    await later.cart.expectProducts([webcam.name]);
    await later.cart.expectCartCount(1);
  });

  test("CRT-15: signing in adds the guest cart to the account's cart: same products sum, nothing is lost", async ({
    unauthorizedApp: { catalogue, cart },
    createdUser,
    api,
    page,
  }) => {
    // The account already holds one puzzle from an earlier visit.
    const [puzzle] = (await listProducts(api, { q: jigsawPuzzle.name })).items;
    const account = await apiSignedInAs(createdUser);
    await addToCart(account, puzzle.id, 1);

    // As a guest, the same browser adds a puzzle and a webcam.
    await catalogue.open();
    await catalogue.search(jigsawPuzzle.name);
    await catalogue.addToCartAndExpectAdded(jigsawPuzzle.name);
    await catalogue.search(webcam.name);
    await catalogue.addToCartAndExpectAdded(webcam.name);
    await catalogue.expectCartCount(2);

    await signInBrowser(page, createdUser);
    await cart.open();

    await cart.expectProducts([jigsawPuzzle.name, webcam.name]);
    await cart.expectLine(jigsawPuzzle.name, { unitPrice: formatUsd(1899), payable: formatUsd(2 * 1899) });
    await cart.expectLine(webcam.name, { unitPrice: formatUsd(4200), payable: formatUsd(4200) });
    await cart.expectCartCount(3);
  });
});
