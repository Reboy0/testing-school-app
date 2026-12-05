# Catalogue — Test Plan

**Scenario ID prefix:** `CATL-NN`. The same ID is in this plan, at the start of the test title (`it('CATL-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Integration | 1 | 0 (0%) |
| API | 1 | 0 (0%) |
| **Total** | **2** | **0 (0%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** the product data in GET /products and the catalogue loading state. **Out of scope:** search and filters (`docs/catalogue/search`), sorting and pagination (`docs/catalogue/sorting`).

| Priority | Risk |
|---|---|
| P1 | A product is shown without its price after discount · "no products found" flashes while loading |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| CAT-01 | CATL-01 |
| CAT-10 | CATL-02 |

## 3. Scenario catalog

### Products

**CATL-01: Each product carries its id, slug, name, description, prices, discount, image, stock and categories**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | A product on sale (20% off 1000 cents) → `discountPercent: 20`, price after discount 800 |
| **Implementation** | API: _planned_ |

**CATL-02: While the catalogue loads, the page says so and never reports that nothing was found**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | GET /products held in flight → "Loading…", no "No products found" |
| **Implementation** | Integration: _planned_ |

## 4. Test case tree

```
Catalogue
└── Products
    ├── CATL-01: Each product carries its id, slug, name, description, prices, discount, image, stock and categories [API]
    └── CATL-02: While the catalogue loads, the page says so and never reports that nothing was found [Integration]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- OQ-1: The API suite builds its own state and the app cannot create products. Catalogue specs need a named SQL fallback (`state/sql/`) that inserts products.
