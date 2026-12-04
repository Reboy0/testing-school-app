# Sorting and pagination — Test Plan

**Scenario ID prefix:** `SORT-NN`. The same ID is in this plan, at the start of the test title (`it('SORT-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Unit | 2 | 2 (100%) |
| API | 4 | 0 (0%) |
| **Total** | **4** | **0 (0%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** price sorting and pagination of GET /products, and the helpers behind them.

| Priority | Risk |
|---|---|
| P1 | Prices sorted as text · products repeat or vanish between pages · the last products are on no reachable page |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| CAT-07 | SORT-01, SORT-02 |
| CAT-08 | SORT-03, SORT-04 |

## 3. Scenario catalog

### Sorting

**SORT-01: Sorting by price orders products by price as a number, ascending and descending**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Prices 900, 1000, 10000 → ascending 900, 1000, 10000 |
| **Implementation** | API: _planned_ |

**SORT-02: Products of equal price keep the same order between pages**

| | |
|---|---|
| **Technique** | INVARIANT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | 15 products at the same price, page 1 + page 2 → 15 distinct ids |
| **Implementation** | API: _planned_ |

### Pagination

**SORT-03: N. Every matching product is on a reachable page: the page count rounds up**

| | |
|---|---|
| **Technique** | BVA |
| **Level(s)** | Unit, API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Negative |
| **Test Data** | 24 → 2 pages, 25 → 3 pages, 0 → 0 pages |
| **Implementation** | Unit: [pagination.unit.spec.ts](../../../apps/api/src/common/pagination.unit.spec.ts) · API: _planned_ |
| **Known defect** | totalPages uses Math.round (apps/api/src/common/pagination.ts). The unit test is `it.fails` until it is fixed. |

**SORT-04: A page holds 12 products and reports the page, the page size, the total and the page count**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | Unit, API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | 30 items, page 2 → items 13..24; `{ page: 2, pageSize: 12, total: 30, totalPages: 3 }` |
| **Implementation** | Unit: [pagination.unit.spec.ts](../../../apps/api/src/common/pagination.unit.spec.ts) · API: _planned_ |

## 4. Test case tree

```
Sorting and pagination
├── Sorting
│   ├── SORT-01: Sorting by price orders products by price as a number, ascending and descending [API]
│   └── SORT-02: Products of equal price keep the same order between pages [API]
└── Pagination
    ├── SORT-03: N. Every matching product is on a reachable page: the page count rounds up [Unit, API]
    └── SORT-04: A page holds 12 products and reports the page, the page size, the total and the page count [Unit, API]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
