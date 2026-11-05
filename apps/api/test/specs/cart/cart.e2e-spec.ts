/**
 * API cases A-CART-01 … A-CART-17 from docs/test-plan.md §6.4. Amounts are
 * worked out by hand in the comment beside each assertion.
 */
import type { Session } from "@test/arrange/state";
import { TestApp, createTestApp } from "@test/fixture/app";
import { createProduct, createUser } from "@test/fixture/seed";
import { setCookie } from "@test/utils/http";

const PASSWORD = "Password123!";

interface Line {
  id: string;
  productId: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  discountCents: number;
  payableCents: number;
}

describe("cart API (A-CART)", () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());

  beforeEach(async () => {
    await app.prisma.cart.deleteMany();
    await app.prisma.product.deleteMany();
    await app.prisma.user.deleteMany();
    await createUser(app.prisma, { id: "usr_sam", email: "sam@example.com", password: PASSWORD });
    await createUser(app.prisma, { id: "usr_dana", email: "dana@example.com", password: PASSWORD });
    await createProduct(app.prisma, { id: "prd_dock", name: "iPhone dock", priceCents: 1999, discountPercent: 25 });
    await createProduct(app.prisma, { id: "prd_a", name: "Product A", priceCents: 1000 });
    await createProduct(app.prisma, { id: "prd_b", name: "Product B", priceCents: 350 });
    await createProduct(app.prisma, { id: "prd_c", name: "Product C", priceCents: 7, discountPercent: 10 });
  });

  const add = (cookies: string[], productId: string, quantity?: number) =>
    app.api
      .request({ method: "POST", url: "/cart/items" })
      .set("Cookie", cookies)
      .send(quantity === undefined ? { productId } : { productId, quantity });
  const getCart = (cookies: string[]) => app.api.request({ method: "GET", url: "/cart" }).set("Cookie", cookies);
  const quantities = (body: { lines: Line[] }) =>
    Object.fromEntries(body.lines.map((line) => [line.productId, line.quantity]));

  describe("signed-out cart", () => {
    it("CRT-001 a new visitor's cart is empty, and their first add gives them a cart cookie", async () => {
      const empty = await getCart([]).expect(200);
      expect(empty.body).toMatchObject({ itemCount: 0, lines: [], subtotalCents: 0, discountCents: 0, payableCents: 0 });

      const added = await add([], "prd_a").expect(200);
      expect(setCookie(added, "cart_token")).toMatch(/;\s*HttpOnly/i);
    });

    it("CRT-002 a product a visitor added is still in their cart on a later request with the same cookie", async () => {
      const guest = await app.state.guestWith(["prd_a", 2]);

      const res = await getCart(guest.cookies).expect(200);
      expect(quantities(res.body)).toEqual({ prd_a: 2 });
    });

    it("CRT-004 two different visitors have separate carts", async () => {
      const first = await app.state.guestWith(["prd_a"]);
      const second = await app.state.guestWith(["prd_b"]);

      expect(quantities((await getCart(first.cookies).expect(200)).body)).toEqual({ prd_a: 1 });
      expect(quantities((await getCart(second.cookies).expect(200)).body)).toEqual({ prd_b: 1 });
    });
  });

  describe("adding and changing lines", () => {
    let session: Session;
    let sam: string[];
    beforeEach(async () => {
      session = await app.state.signIn("sam@example.com", PASSWORD);
      sam = session.cookies;
    });

    it("CRT-006 adding an existing product with quantity 1, or 5, answers 200 with a line of that quantity", async () => {
      expect(quantities((await add(sam, "prd_a", 1).expect(200)).body)).toEqual({ prd_a: 1 });
      expect(quantities((await add(sam, "prd_b", 5).expect(200)).body)).toEqual({ prd_a: 1, prd_b: 5 });
    });

    it("CRT-007 a missing product answers 404, and a quantity of 0, -1 or 1.5 answers 400, leaving the cart unchanged", async () => {
      await app.state.addToCart(session, "prd_a", 1);

      expect((await add(sam, "prd_nope", 1).expect(404)).body.code).toBe("NOT_FOUND");
      for (const quantity of [0, -1, 1.5]) {
        const res = await add(sam, "prd_b", quantity).expect(400);
        expect(res.body.code).toBe("VALIDATION_FAILED");
        expect(Object.keys(res.body.fieldErrors)).toEqual(["quantity"]);
      }

      expect(quantities((await getCart(sam).expect(200)).body)).toEqual({ prd_a: 1 });
    });

    it("CRT-008 adding the same product twice (1, then 2) leaves one line with quantity 3", async () => {
      await app.state.addToCart(session, "prd_a", 1);
      const res = await add(sam, "prd_a", 2).expect(200);

      expect(res.body.lines).toHaveLength(1);
      expect(res.body.lines[0]).toMatchObject({ productId: "prd_a", quantity: 3 });
      expect(res.body.itemCount).toBe(3);
    });

    it("CRT-011 setting a line's quantity to 4 updates it and recalculates its amounts", async () => {
      const added = await app.state.addToCart(session, "prd_a", 1);

      const res = await app.api
        .request({ method: "PATCH", url: `/cart/items/${added.lines[0].id}` })
        .set("Cookie", sam)
        .send({ quantity: 4 })
        .expect(200);

      // 4 × 1000 ¢ = 4000 ¢, nothing off.
      expect(res.body.lines[0]).toMatchObject({ quantity: 4, lineTotalCents: 4000, payableCents: 4000 });
      expect(res.body).toMatchObject({ itemCount: 4, subtotalCents: 4000, payableCents: 4000 });
    });

    it("CRT-012 setting a line's quantity to 0 removes the line", async () => {
      const added = await app.state.addToCart(session, "prd_a", 2);

      const res = await app.api
        .request({ method: "PATCH", url: `/cart/items/${added.lines[0].id}` })
        .set("Cookie", sam)
        .send({ quantity: 0 })
        .expect(200);

      expect(res.body).toMatchObject({ lines: [], itemCount: 0 });
    });

    it("CRT-013 deleting a line removes it", async () => {
      await app.state.addToCart(session, "prd_a", 1);
      const added = await app.state.addToCart(session, "prd_b", 1);
      const lineB = added.lines.find((line) => line.productId === "prd_b")!;

      const res = await app.api.request({ method: "DELETE", url: `/cart/items/${lineB.id}` }).set("Cookie", sam).expect(200);

      expect(quantities(res.body)).toEqual({ prd_a: 1 });
    });
  });

  describe("merging on sign-in", () => {
    const signIn = (cookies: string[]) =>
      app.api.request({ method: "POST", url: "/auth/login" }).set("Cookie", cookies).send({ email: "sam@example.com", password: PASSWORD });

    it("CRT-016 guest A×2, B×1 signing in to an account holding A×1, C×1 leaves A×3, B×1, C×1", async () => {
      const sam = await app.state.signIn("sam@example.com", PASSWORD);
      await app.state.addToCart(sam, "prd_a", 1);
      await app.state.addToCart(sam, "prd_c", 1);
      const guest = await app.state.guestWith(["prd_a", 2], ["prd_b", 1]);

      const signedIn = await signIn(guest.cookies).expect(200);

      const cart = await getCart((signedIn.get("set-cookie") ?? []) as unknown as string[]).expect(200);
      expect(quantities(cart.body)).toEqual({ prd_a: 3, prd_b: 1, prd_c: 1 });
    });

    it("CRT-017 a guest with an empty cart signing in leaves the account's cart as it was", async () => {
      const sam = await app.state.signIn("sam@example.com", PASSWORD);
      await app.state.addToCart(sam, "prd_a", 2);

      const signedIn = await signIn([]).expect(200);

      const cart = await getCart((signedIn.get("set-cookie") ?? []) as unknown as string[]).expect(200);
      expect(quantities(cart.body)).toEqual({ prd_a: 2 });
    });

    it("CRT-018 a guest with items signing in to an account with no cart brings every item across", async () => {
      const guest = await app.state.guestWith(["prd_a", 2], ["prd_b", 1]);

      const signedIn = await signIn(guest.cookies).expect(200);

      const cart = await getCart((signedIn.get("set-cookie") ?? []) as unknown as string[]).expect(200);
      expect(quantities(cart.body)).toEqual({ prd_a: 2, prd_b: 1 });
    });

    it("CRT-019 after the merge the guest cookie is cleared, and signing in again with it does not add the guest's items twice", async () => {
      const guest = await app.state.guestWith(["prd_a", 2]);

      const first = await signIn(guest.cookies).expect(200);
      expect(setCookie(first, "cart_token")).toMatch(/^cart_token=;/);

      const second = await signIn(guest.cookies).expect(200);
      const cart = await getCart((second.get("set-cookie") ?? []) as unknown as string[]).expect(200);
      expect(quantities(cart.body)).toEqual({ prd_a: 2 });
    });
  });

  describe("amounts", () => {
    let session: Session;
    let sam: string[];
    beforeEach(async () => {
      session = await app.state.signIn("sam@example.com", PASSWORD);
      sam = session.cookies;
    });

    it("CRT-025 iPhone dock (1999 ¢, 25 % off) × 3 totals 5997 ¢, takes 1499 ¢ off and leaves 4498 ¢ to pay", async () => {
      const res = await add(sam, "prd_dock", 3).expect(200);

      // 3 × 1999 = 5997 ¢; 25 % of 5997 = 1499.25 → 1499 ¢ (not 3 × 500 = 1500 ¢).
      expect(res.body.lines[0]).toMatchObject({ lineTotalCents: 5997, discountCents: 1499, payableCents: 4498 });
      expect(res.body).toMatchObject({ subtotalCents: 5997, discountCents: 1499, payableCents: 4498 });
    });

    it("CRT-028 every line reports price, quantity, total and discount, and the cart its subtotal, discount and payable, in whole cents", async () => {
      await app.state.addToCart(session, "prd_a", 2);
      await app.state.addToCart(session, "prd_b", 1);

      const res = await getCart(sam).expect(200);

      for (const line of res.body.lines as Line[]) {
        for (const key of ["unitPriceCents", "quantity", "lineTotalCents", "discountCents", "payableCents"] as const) {
          expect(Number.isInteger(line[key])).toBe(true);
        }
      }
      // 2 × 1000 = 2000, 1 × 350 = 350, nothing off: 2350 / 0 / 2350.
      expect(res.body).toMatchObject({ subtotalCents: 2350, discountCents: 0, payableCents: 2350 });
      expect(res.body.lines.find((line: Line) => line.productId === "prd_a")).toMatchObject({
        unitPriceCents: 1000,
        quantity: 2,
        lineTotalCents: 2000,
        discountCents: 0,
      });
    });
  });

  describe("ownership", () => {
    it("CRT-033 changing or deleting a line from somebody else's cart answers exactly as a missing line, and leaves it alone", async () => {
      const sam = await app.state.signIn("sam@example.com", PASSWORD);
      const dana = (await app.state.signIn("dana@example.com", PASSWORD)).cookies;
      const samsLine = (await app.state.addToCart(sam, "prd_a", 1)).lines[0].id;

      const foreignPatch = await app.api.request({ method: "PATCH", url: `/cart/items/${samsLine}` }).set("Cookie", dana).send({ quantity: 9 });
      const missingPatch = await app.api.request({ method: "PATCH", url: "/cart/items/line_missing" }).set("Cookie", dana).send({ quantity: 9 });
      const foreignDelete = await app.api.request({ method: "DELETE", url: `/cart/items/${samsLine}` }).set("Cookie", dana);
      const missingDelete = await app.api.request({ method: "DELETE", url: "/cart/items/line_missing" }).set("Cookie", dana);

      expect(foreignPatch.status).toBe(missingPatch.status);
      expect(foreignPatch.text).toBe(missingPatch.text);
      expect(foreignDelete.status).toBe(missingDelete.status);
      expect(foreignDelete.text).toBe(missingDelete.text);
      expect(quantities((await getCart(sam.cookies).expect(200)).body)).toEqual({ prd_a: 1 });
    });

    it("CRT-034 a signed-out visitor changing a signed-in user's line gets the missing-line answer", async () => {
      const sam = await app.state.signIn("sam@example.com", PASSWORD);
      const samsLine = (await app.state.addToCart(sam, "prd_a", 1)).lines[0].id;
      const guest = (await app.state.guestWith(["prd_b"])).cookies;

      const foreign = await app.api.request({ method: "PATCH", url: `/cart/items/${samsLine}` }).set("Cookie", guest).send({ quantity: 9 });
      const missing = await app.api.request({ method: "PATCH", url: "/cart/items/line_missing" }).set("Cookie", guest).send({ quantity: 9 });

      expect(foreign.status).toBe(404);
      expect(foreign.text).toBe(missing.text);
      expect(quantities((await getCart(sam.cookies).expect(200)).body)).toEqual({ prd_a: 1 });
    });
  });
});
