# Cross-cutting: forms, accessibility, errors, security — Test Plan

**Scenario ID prefix:** `XC-NN`. The same ID is in this plan, at the start of the test title (`it('XC-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Integration | 3 | 1 (33%) |
| API | 3 | 1 (33%) |
| E2E | 2 | 1 (50%) |
| **Total** | **8** | **3 (38%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** what every form, page and endpoint must do: field errors, labels, the error format, health, session checks, keyboard use, widths, loading states.

| Priority | Risk |
|---|---|
| P0 | A protected endpoint answers without a session · an error leaks internals |
| P1 | A field error is shown only in a summary · a field has no label · the main journey needs a mouse |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| AUTH-08 | XC-01 |
| USER-05 | XC-02 |
| NFR-ERR-01 | XC-03 |
| NFR-OPS-01 | XC-04 |
| NFR-A11Y-01 | XC-05 |
| NFR-SEC-01 | XC-06 |
| NFR-RESP-01 | XC-07 |
| NFR-UX-01 | XC-08 |

## 3. Scenario catalog

### Forms

**XC-01: N. A field the API rejects shows the API's message beside that field**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Negative |
| **Test Data** | POST /auth/register → 400 `fieldErrors.password` → described by the password input |
| **Implementation** | Integration: [RegisterForm.spec.tsx](../../apps/web/components/RegisterForm.spec.tsx) |

**XC-02: Every form input has a programmatically associated label**

| | |
|---|---|
| **Technique** | INVARIANT |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Login, register, forgot, reset, profile, address forms: every input found by its label |
| **Implementation** | Integration: _planned_ |

**XC-08: Forms and pages show loading, empty and error states and never send a request twice**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | A held request → disabled submit, one request; 500 → error message |
| **Implementation** | Integration: _planned_ |

### API

**XC-03: N. Every API error has the format { code, message, fieldErrors } and reveals no internals**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Negative |
| **Test Data** | Unknown route, invalid body, 401, 403 → the same three keys, no stack |
| **Implementation** | API: _planned_ |

**XC-04: The API answers a health check**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | GET /health → 200 `{ status: "ok" }` |
| **Implementation** | API: _planned_ |

**XC-06: N. Protected endpoints refuse a request without a valid session**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Parametrized, one row per case: no cookie, a malformed token, a token signed with another key, an expired token → GET /users/me 401 `{ code: UNAUTHENTICATED, message, fieldErrors: null }` |
| **Implementation** | API: [session.api.spec.ts](../../apps/api/test/api/domain/security/session.api.spec.ts) |

### Pages

**XC-05: The main journey can be completed with the keyboard alone**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | Register → catalogue → add to cart → sign out, Tab and Enter only |
| **Implementation** | E2E: _planned_ |

**XC-07: Key pages work at 375, 768 and 1280 px without horizontal scrolling**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | Parametrized, one test per width (375, 768, 1280): /, /catalogue, /cart, /login each have scrollWidth ≤ clientWidth |
| **Implementation** | E2E: [responsive.spec.ts](../../e2e-testing/tests/layout/responsive.spec.ts) |

## 4. Test case tree

```
Cross-cutting: forms, accessibility, errors, security
├── Forms
│   ├── XC-01: N. A field the API rejects shows the API's message beside that field [Integration]
│   ├── XC-02: Every form input has a programmatically associated label [Integration]
│   └── XC-08: Forms and pages show loading, empty and error states and never send a request twice [Integration]
├── API
│   ├── XC-03: N. Every API error has the format { code, message, fieldErrors } and reveals no internals [API]
│   ├── XC-04: The API answers a health check [API]
│   └── XC-06: N. Protected endpoints refuse a request without a valid session [API]
└── Pages
    ├── XC-05: The main journey can be completed with the keyboard alone [E2E]
    └── XC-07: Key pages work at 375, 768 and 1280 px without horizontal scrolling [E2E]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
