# Profile and addresses — Test Plan

**Scenario ID prefix:** `PROF-NN`. The same ID is in this plan, at the start of the test title (`it('PROF-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| API | 5 | 3 (60%) |
| E2E | 1 | 1 (100%) |
| **Total** | **6** | **4 (67%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** /users/me, addresses, the /profile page. **Out of scope:** form labels (`docs/cross-cutting`).

| Priority | Risk |
|---|---|
| P0 | A user reads or changes another user's profile or addresses · a partial update wipes fields |
| P1 | Two default addresses · the profile page is missing a section |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| USER-01 | PROF-01 |
| USER-02 | PROF-02 |
| USER-03 | PROF-03 |
| USER-04 | PROF-04, PROF-05 |
| USER-06 | PROF-06 |

## 3. Scenario catalog

### Profile

**PROF-01: The signed-in user gets their own profile with exactly the documented fields**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | GET /users/me → `{ id, email, name, phone, role, createdAt }`, nothing else |
| **Implementation** | API: [profile.api.spec.ts](../../apps/api/test/api/domain/users/profile.api.spec.ts) |

**PROF-02: N. Requesting another user's profile by id returns 403**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | GET /users/:otherId → 403 |
| **Implementation** | API: [profile.api.spec.ts](../../apps/api/test/api/domain/users/profile.api.spec.ts) |
| **Known defect** | GET /users/:id returns any user's profile (apps/api/src/users/users.controller.ts, getById). The test is `it.fails` until it is fixed. |

**PROF-03: Updating some fields leaves the others as they were**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | PATCH /users/me `{ phone }` → name unchanged; `{ name }` → phone unchanged |
| **Implementation** | API: [profile.api.spec.ts](../../apps/api/test/api/domain/users/profile.api.spec.ts) |

### Addresses

**PROF-04: N. A user lists, creates, updates and deletes only their own addresses**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Own address → 200/201/204; another user's address id → 403 |
| **Implementation** | API: _planned_ |

**PROF-05: A user never has more than one default address**

| | |
|---|---|
| **Technique** | INVARIANT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Create a second address with `isDefault: true` → the first is no longer default |
| **Implementation** | API: _planned_ |

### Profile page

**PROF-06: The profile page shows the user's email and, below it, the Addresses section**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Signed in → /profile: email, profile form, "Addresses" heading |
| **Implementation** | E2E: [profile.spec.ts](../../e2e-testing/tests/profile/profile.spec.ts) |

## 4. Test case tree

```
Profile and addresses
├── Profile
│   ├── PROF-01: The signed-in user gets their own profile with exactly the documented fields [API]
│   ├── PROF-02: N. Requesting another user's profile by id returns 403 [API]
│   └── PROF-03: Updating some fields leaves the others as they were [API]
├── Addresses
│   ├── PROF-04: N. A user lists, creates, updates and deletes only their own addresses [API]
│   └── PROF-05: A user never has more than one default address [API]
└── Profile page
    └── PROF-06: The profile page shows the user's email and, below it, the Addresses section [E2E]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
