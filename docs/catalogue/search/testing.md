# Search and filters — Test Plan

**Scenario ID prefix:** `SEARCH-NN`. The same ID is in this plan, at the start of the test title (`it('SEARCH-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Integration | 1 | 0 (0%) |
| API | 5 | 0 (0%) |
| **Total** | **6** | **0 (0%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** search, category and price filters, GET /categories, the filter panel.

| Priority | Risk |
|---|---|
| P1 | A filter returns products that do not match · a product exactly at a price bound is dropped · a filter change leaves the visitor on an empty page |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| CAT-02 | SEARCH-01 |
| CAT-03 | SEARCH-02 |
| CAT-04 | SEARCH-03 |
| CAT-05 | SEARCH-04 |
| CAT-06 | SEARCH-05 |
| CAT-09 | SEARCH-06 |

## 3. Scenario catalog

### Search

**SEARCH-01: A search term matches product names that contain it, ignoring case**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | `search=CHAIR` finds "Office chair"; `search=zzz` → empty list |
| **Implementation** | API: _planned_ |

### Filters

**SEARCH-02: A category filter returns only products in that category, including products in several categories**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | A product in `garden` and `tools` appears under both |
| **Implementation** | API: _planned_ |

**SEARCH-03: The category list holds every category with its slug and name**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | GET /categories → 5 seeded categories `{ slug, name }` |
| **Implementation** | API: _planned_ |

**SEARCH-04: A category and a price range combine**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | `category=garden&minPrice=1000&maxPrice=2000` → only garden products in range |
| **Implementation** | API: _planned_ |

**SEARCH-05: A product priced exactly at minPrice or maxPrice is included**

| | |
|---|---|
| **Technique** | BVA |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Price 1000: `minPrice=1000` and `maxPrice=1000` include it; 1001 excludes it |
| **Implementation** | API: _planned_ |

**SEARCH-06: Changing any filter returns the visitor to page 1**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | On page 3, change the category → GET /products with `page=1` |
| **Implementation** | Integration: _planned_ |

## 4. Test case tree

```
Search and filters
├── Search
│   └── SEARCH-01: A search term matches product names that contain it, ignoring case [API]
└── Filters
    ├── SEARCH-02: A category filter returns only products in that category, including products in several categories [API]
    ├── SEARCH-03: The category list holds every category with its slug and name [API]
    ├── SEARCH-04: A category and a price range combine [API]
    ├── SEARCH-05: A product priced exactly at minPrice or maxPrice is included [API]
    └── SEARCH-06: Changing any filter returns the visitor to page 1 [Integration]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
