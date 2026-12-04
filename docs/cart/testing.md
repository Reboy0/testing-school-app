# Cart — Test Plan

**Scenario ID prefix:** `CRT-NN`. The same ID is in this plan, at the start of the test title (`it('CRT-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Unit | 2 | 2 (100%) |
| Integration | 2 | 0 (0%) |
| API | 8 | 0 (0%) |
| E2E | 1 | 0 (0%) |
| **Total** | **10** | **0 (0%)** |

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
| CART-01 | CRT-01 |
| CART-02 | CRT-02 |
| CART-03 | CRT-03 |
| CART-04 | CRT-04 |
| CART-05 | CRT-05 |
| CART-06 | CRT-06 |
| CART-07 | CRT-07 |
| CART-08 | CRT-08 |
| CART-09 | CRT-09 |
| CART-10 | CRT-10 |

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
| **Level(s)** | Integration, E2E |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Add ×2 → 2; add another product → 3; remove the first line → 1 |
| **Implementation** | Integration: _planned_ · E2E: _planned_ |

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
└── Cart in the page
    ├── CRT-08: The item count beside the cart matches the cart after every change, a removal included [Integration, E2E]
    └── CRT-10: Adding shows that it is under way, cannot send twice, and then shows how many the cart holds [Integration]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
