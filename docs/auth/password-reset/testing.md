# Password reset — Test Plan

**Scenario ID prefix:** `PWD-NN`. The same ID is in this plan, at the start of the test title (`it('PWD-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| API | 4 | 0 (0%) |
| **Total** | **4** | **0 (0%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** forgot-password and reset-password (API and forms). **Out of scope:** sign-in.

| Priority | Risk |
|---|---|
| P0 | A reset link works twice or after 15 minutes · other sessions survive a reset · the endpoint reveals registered addresses |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| AUTH-07 | PWD-01..PWD-03 |
| AUTH-10 | PWD-04 |

## 3. Scenario catalog

### Resetting

**PWD-01: A reset link sets the new password and ends every other session of the account**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | Two signed-in sessions; redeem the mailed token with `NewPassword123` → 204; both refresh tokens → 401; sign-in with the new password → 200 |
| **Implementation** | API: _planned_ |

**PWD-02: N. A reset token works only once**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Redeem the same token twice → 204, then 400 INVALID_TOKEN |
| **Implementation** | API: _planned_ |
| **Known defect** | resetPassword does not check `usedAt` (apps/api/src/auth/auth.service.ts). |

**PWD-03: N. A reset token older than 15 minutes is refused**

| | |
|---|---|
| **Technique** | BVA |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Token issued 14:59 ago → accepted; 15:01 ago → 400 INVALID_TOKEN |
| **Implementation** | API: _planned_ |

### Requesting a reset

**PWD-04: A forgot-password request returns 202 for any address and reveals nothing about which exist**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | Registered and unregistered address → both 202 with equal bodies |
| **Implementation** | API: _planned_ |

## 4. Test case tree

```
Password reset
├── Resetting
│   ├── PWD-01: A reset link sets the new password and ends every other session of the account [API]
│   ├── PWD-02: N. A reset token works only once [API]
│   └── PWD-03: N. A reset token older than 15 minutes is refused [API]
└── Requesting a reset
    └── PWD-04: A forgot-password request returns 202 for any address and reveals nothing about which exist [API]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
