# Cart — Test Plan

**Scenario ID prefix:** `CRT-NN`. The same ID is in this plan, at the start of the test title (`it('CRT-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Unit | 2 | 2 (100%) |
| Integration | 2 | 0 (0%) |
| API | 8 | 0 (0%) |
| E2E | 5 | 5 (100%) |
| **Total** | **15** | **5 (33%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** guest and account carts, adding, changing and removing lines, merging on sign-in, amounts, the header count and the add-to-cart control.

| Priority | Risk |
|---|---|
| P0 | Wrong amounts · a guest's cart is lost on sign-in · another visitor's cart can be changed |
| P1 | The header count is stale · a double click adds twice |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| CART-01 | CRT-01, CRT-14 |
| CART-02 | CRT-02 |
| CART-03 | CRT-03 |
| CART-04 | CRT-04 |
| CART-05 | CRT-05, CRT-15 |
| CART-06 | CRT-06, CRT-13 |
| CART-07 | CRT-07, CRT-12 |
| CART-08 | CRT-08, CRT-11 |
| CART-09 | CRT-09 |
| CART-10 | CRT-10, CRT-11 |

## 3. Scenario catalog

### Guest cart

**CRT-01: A visitor who is not signed in keeps their cart when they come back**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | POST /cart/items without a session → `cart_token` cookie; GET /cart with it → the same line |
| **Implementation** | API: _planned_ |

### Changing the cart

**CRT-02: N. Adding needs a product that exists and a quantity of at least 1**

| | |
|---|---|
| **Technique** | BVA, ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | quantity 1 → 201; 0, -1, 1.5 → 400; unknown productId → 404 |
| **Implementation** | API: _planned_ |

**CRT-03: Adding a product already in the cart increases that line instead of adding a second one**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | Add product A ×2, then ×3 → one line, quantity 5 |
| **Implementation** | API: _planned_ |
| **Known defect** | addItem always creates a new line (apps/api/src/cart/cart.service.ts). |

**CRT-04: Setting a quantity to 0 or deleting the line removes it**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | PATCH quantity 0 → line gone; DELETE → line gone |
| **Implementation** | API: _planned_ |

**CRT-05: Signing in adds the guest cart to the account's cart and loses nothing**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | Guest: A×2, B×1; account: A×1 → after sign-in A×3, B×1 |
| **Implementation** | API: _planned_ |

**CRT-09: N. A line that is not in the requester's own cart is answered as one that does not exist**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | PATCH/DELETE another visitor's line id → the same 404 as a random id |
| **Implementation** | API: _planned_ |

### Amounts

**CRT-06: A percentage discount is taken from the line total and rounded to the nearest cent**

| | |
|---|---|
| **Technique** | BVA |
| **Level(s)** | Unit, API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | 3 × 15 cents at 10% → 5 cents (not 3 × round(1.5) = 6) |
| **Implementation** | Unit: [money.unit.spec.ts](../../apps/api/src/common/money.unit.spec.ts) · API: _planned_ |
| **Known defect** | lineDiscountCents rounds the discount per unit and multiplies it (apps/api/src/common/money.ts). The unit test is `it.fails` until it is fixed. |

**CRT-07: The cart reports each line and the subtotal, the total discount and the amount payable in whole cents**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | Unit, API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | 2 × 1000 at 10% + 1 × 1999 → subtotal 3999, discount 200, payable 3799 |
| **Implementation** | Unit: [money.unit.spec.ts](../../apps/api/src/common/money.unit.spec.ts) · API: _planned_ |

### Cart in the page

**CRT-08: The item count beside the cart matches the cart after every change, a removal included**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Add ×2 → 2; add another product → 3; remove the first line → 1 |
| **Implementation** | Integration: _planned_ |
| **Known defect** | removeLine drops the line but not `itemCount` (apps/web/lib/cart.tsx). See CRT-11. |

**CRT-10: Adding shows that it is under way, cannot send twice, and then shows how many the cart holds**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | POST /cart/items held in flight → button disabled, one request; resolved → "In cart: 1" |
| **Implementation** | Integration: _planned_ |

### Shopping in the browser

**CRT-11: The cart count follows every change: two products added in the catalogue, one removed in the cart**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Signed in: search and add the jigsaw puzzle → Cart (1), card "In your cart: 1"; add the webcam → Cart (2); header → /cart, two lines; remove the puzzle → one line, Cart (1) |
| **Implementation** | E2E: [shopping.spec.ts](../../e2e-testing/tests/cart/shopping.spec.ts) |
| **Known defect** | removeLine drops the line but not `itemCount` (apps/web/lib/cart.tsx), so the header keeps "Cart (2)". The test is `test.fail` until it is fixed. |

**CRT-12: The cart page shows each line and the subtotal, discount and total for a sale product and a full-price one**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Wooden train set (4599, 20% off) ×2 via "+" and the webcam (4200): train line $45.99 each, struck $91.98, $73.58; subtotal $133.98, discount −$18.40, total $115.58; Cart (3) |
| **Implementation** | E2E: [cart-amounts.spec.ts](../../e2e-testing/tests/cart/cart-amounts.spec.ts) |

**CRT-13: Three products at 25% off get one discount from the line total, rounded to the cent**

| | |
|---|---|
| **Technique** | BVA |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | iPhone dock (1999, 25% off) ×3: subtotal $59.97, discount −$14.99, total $44.98 |
| **Implementation** | E2E: [cart-amounts.spec.ts](../../e2e-testing/tests/cart/cart-amounts.spec.ts) |
| **Known defect** | The discount is rounded per unit and multiplied: −$15.00 (apps/api/src/common/money.ts). The test is `test.fail` until it is fixed. |

**CRT-14: A visitor's cart is still there after a reload and on a later visit in a new tab**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | Signed out: add the webcam → Cart (1); reload → Cart (1); new tab → /cart lists the webcam |
| **Implementation** | E2E: [guest-cart.spec.ts](../../e2e-testing/tests/cart/guest-cart.spec.ts) |

**CRT-15: Signing in adds the guest cart to the account's cart: same products sum, nothing is lost**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | Account cart: puzzle ×1 (via API). Guest: puzzle ×1 + webcam ×1. Sign in → puzzle $37.98 (×2), webcam $42.00, Cart (3) |
| **Implementation** | E2E: [guest-cart.spec.ts](../../e2e-testing/tests/cart/guest-cart.spec.ts) |

## 4. Test case tree

```
Cart
├── Guest cart
│   └── CRT-01: A visitor who is not signed in keeps their cart when they come back [API]
├── Changing the cart
│   ├── CRT-02: N. Adding needs a product that exists and a quantity of at least 1 [API]
│   ├── CRT-03: Adding a product already in the cart increases that line instead of adding a second one [API]
│   ├── CRT-04: Setting a quantity to 0 or deleting the line removes it [API]
│   ├── CRT-05: Signing in adds the guest cart to the account's cart and loses nothing [API]
│   └── CRT-09: N. A line that is not in the requester's own cart is answered as one that does not exist [API]
├── Amounts
│   ├── CRT-06: A percentage discount is taken from the line total and rounded to the nearest cent [Unit, API]
│   └── CRT-07: The cart reports each line and the subtotal, the total discount and the amount payable in whole cents [Unit, API]
├── Cart in the page
│   ├── CRT-08: The item count beside the cart matches the cart after every change, a removal included [Integration]
│   └── CRT-10: Adding shows that it is under way, cannot send twice, and then shows how many the cart holds [Integration]
└── Shopping in the browser
    ├── CRT-11: The cart count follows every change: two products added in the catalogue, one removed in the cart [E2E]
    ├── CRT-12: The cart page shows each line and the subtotal, discount and total for a sale product and a full-price one [E2E]
    ├── CRT-13: Three products at 25% off get one discount from the line total, rounded to the cent [E2E]
    ├── CRT-14: A visitor's cart is still there after a reload and on a later visit in a new tab [E2E]
    └── CRT-15: Signing in adds the guest cart to the account's cart: same products sum, nothing is lost [E2E]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
