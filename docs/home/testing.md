# Home page — Test Plan

**Scenario ID prefix:** `HP-NN`. The same ID is in this plan, at the start of the test title (`it('HP-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| E2E | 3 | 2 (67%) |
| **Total** | **3** | **2 (67%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** the home page for visitors and signed-in users, and the catalogue on it.

| Priority | Risk |
|---|---|
| P1 | A visitor gets no way to sign in · a signed-in user isn't greeted · the home catalogue differs from /catalogue |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| HOME-01 | HP-01, HP-02 |
| HOME-02 | HP-03 |

## 3. Scenario catalog

### Home page

**HP-01: A visitor is told what the app is and offered links to sign in and register**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Signed out → "School App", "Log in" → /login, "Create an account" → /register |
| **Implementation** | E2E: [home.spec.ts](../../e2e-testing/tests/home/home.spec.ts) |

**HP-02: A signed-in user is greeted by name and offered a link to their profile**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Signed in as a new user → "Welcome back, <name>", "Your profile" → /profile |
| **Implementation** | E2E: [home.spec.ts](../../e2e-testing/tests/home/home.spec.ts) |

**HP-03: The home page shows the same catalogue, search, filters, sorting and pagination as /catalogue, signed in or not**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | Same first page of products on / and /catalogue, for a visitor and a user |
| **Implementation** | E2E: _planned_ |

## 4. Test case tree

```
Home page
└── Home page
    ├── HP-01: A visitor is told what the app is and offered links to sign in and register [E2E]
    ├── HP-02: A signed-in user is greeted by name and offered a link to their profile [E2E]
    └── HP-03: The home page shows the same catalogue, search, filters, sorting and pagination as /catalogue, signed in or not [E2E]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
