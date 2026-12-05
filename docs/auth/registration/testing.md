# Registration — Test Plan

**Scenario ID prefix:** `REG-NN`. The same ID is in this plan, at the start of the test title (`it('REG-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| API | 4 | 2 (50%) |
| **Total** | **4** | **2 (50%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** signing up (POST /auth/register, the register form) and how passwords are stored. **Out of scope:** signing in and sessions (`docs/auth/session`), password reset (`docs/auth/password-reset`).

| Priority | Risk |
|---|---|
| P0 | A weak password is accepted · a duplicate email creates a second account · a password or its hash leaks in a response |
| P1 | A form shows the API error only as a summary |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| AUTH-01 | REG-01..REG-03 |
| AUTH-02 | REG-04 |

## 3. Scenario catalog

### Signing up

**REG-01: A visitor registers with an email, a name and a strong password and is signed in**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | `{ email: unique, name: "Dana", password: "Password123!" }` → 201 `{ id }`, session cookies set |
| **Implementation** | API: [register.api.spec.ts](../../../apps/api/test/api/domain/auth/register.api.spec.ts) |

**REG-02: N. A password shorter than 10 characters or without an upper-case letter, a lower-case letter or a digit is refused, one message per rule**

| | |
|---|---|
| **Technique** | BVA, ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Parametrized, one row per rule: `Passwor12` (9 chars), `password123`, `PASSWORD123`, `Passwordabc` → 400 VALIDATION_FAILED with that rule's message in fieldErrors.password |
| **Implementation** | API: [register.api.spec.ts](../../../apps/api/test/api/domain/auth/register.api.spec.ts) |

**REG-03: N. Registering an email that already exists returns 409**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Existing `dana@example.com`; the same email in another case `Dana@Example.com` → 409 EMAIL_TAKEN |
| **Implementation** | API: _planned_ |

### Password storage

**REG-04: N. The password is stored only as a salted hash and appears in no API response**

| | |
|---|---|
| **Technique** | INVARIANT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Two users with the same password have different hashes; register, login and GET /users/me bodies contain neither the password nor `passwordHash` |
| **Implementation** | API: _planned_ |

## 4. Test case tree

```
Registration
├── Signing up
│   ├── REG-01: A visitor registers with an email, a name and a strong password and is signed in [API]
│   ├── REG-02: N. A password shorter than 10 characters or without an upper-case letter, a lower-case letter or a digit is refused, one message per rule [API]
│   └── REG-03: N. Registering an email that already exists returns 409 [API]
└── Password storage
    └── REG-04: N. The password is stored only as a salted hash and appears in no API response [API]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- OQ-1: AUTH-01 does not say whether emails are compared case-insensitively. REG-03 assumes they are.
