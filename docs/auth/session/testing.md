# Sign-in and session — Test Plan

**Scenario ID prefix:** `LOGIN-NN`. The same ID is in this plan, at the start of the test title (`it('LOGIN-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Integration | 2 | 2 (100%) |
| API | 5 | 2 (40%) |
| E2E | 2 | 2 (100%) |
| **Total** | **8** | **5 (62%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** signing in, the session cookies, refreshing and signing out, the return to a guarded page, and the header for signed-in and signed-out visitors. **Out of scope:** registration, password reset.

| Priority | Risk |
|---|---|
| P0 | A failed sign-in reveals which emails exist · a revoked session can be restored · cookies readable by scripts |
| P1 | The user lands on the wrong page after sign-in · the header offers the wrong links |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| AUTH-03 | LOGIN-01 |
| AUTH-04 | LOGIN-02 |
| AUTH-05 | LOGIN-03, LOGIN-04 |
| AUTH-06 | LOGIN-05 |
| AUTH-09 | LOGIN-06 |
| AUTH-11 | LOGIN-07, LOGIN-08 |

## 3. Scenario catalog

### Signing in

**LOGIN-01: A successful sign-in sets HttpOnly session cookies for 15 minutes and 30 days**

| | |
|---|---|
| **Technique** | CONTRACT |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | `access_token`: HttpOnly, Max-Age=900 · `refresh_token`: HttpOnly, Max-Age=2592000 |
| **Implementation** | API: [login.api.spec.ts](../../../apps/api/test/api/domain/auth/login.api.spec.ts) |

**LOGIN-02: N. A wrong password and an unknown email get the same 401 and body**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Registered email + `Wrong-password-1`; unregistered email + `Wrong-password-1` → both 401, equal bodies |
| **Implementation** | API: [login.api.spec.ts](../../../apps/api/test/api/domain/auth/login.api.spec.ts) |
| **Known defect** | An unknown email answers 404 NO_SUCH_USER (apps/api/src/auth/auth.service.ts, login). The test is `it.fails` until it is fixed. |

**LOGIN-05: After signing in from a page that required it, the user is back on that page**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Signed out → /profile → /login?returnTo=%2Fprofile → sign in → /profile |
| **Implementation** | E2E: [sign-in.spec.ts](../../../e2e-testing/tests/auth/sign-in.spec.ts) |
| **Known defect** | LoginForm always navigates to `/` and ignores `returnTo` (apps/web/components/LoginForm.tsx). The test is `test.fail` until it is fixed. |

### Refreshing and signing out

**LOGIN-03: Refreshing a session issues a new refresh token and revokes the one presented**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | POST /auth/refresh with a valid `refresh_token` → 200, a different token; the old one → 401 |
| **Implementation** | API: _planned_ |

**LOGIN-04: N. A revoked or expired refresh token returns 401**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | A token revoked by a refresh; a token past `expiresAt`; no cookie → 401 INVALID_SESSION |
| **Implementation** | API: _planned_ |

**LOGIN-06: N. After signing out, the session's refresh token is refused and a reload stays signed out**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API, E2E |
| **Side** | BE, FE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Sign out from the header → the refresh token held before → 401; /profile → /login |
| **Implementation** | API: _planned_ · E2E: [sign-out.spec.ts](../../../e2e-testing/tests/auth/sign-out.spec.ts) |

### Header

**LOGIN-07: A signed-in user sees their name linking to the profile and a sign-out button, not sign-in or register**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | GET /users/me → 200 `{ name: "Dana" }` |
| **Implementation** | Integration: [SiteHeader.spec.tsx](../../../apps/web/components/SiteHeader.spec.tsx) |

**LOGIN-08: A visitor sees links to sign in and register, and neither a name nor a way to sign out**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | GET /users/me → 401 UNAUTHENTICATED |
| **Implementation** | Integration: [SiteHeader.spec.tsx](../../../apps/web/components/SiteHeader.spec.tsx) |

## 4. Test case tree

```
Sign-in and session
├── Signing in
│   ├── LOGIN-01: A successful sign-in sets HttpOnly session cookies for 15 minutes and 30 days [API]
│   ├── LOGIN-02: N. A wrong password and an unknown email get the same 401 and body [API]
│   └── LOGIN-05: After signing in from a page that required it, the user is back on that page [E2E]
├── Refreshing and signing out
│   ├── LOGIN-03: Refreshing a session issues a new refresh token and revokes the one presented [API]
│   ├── LOGIN-04: N. A revoked or expired refresh token returns 401 [API]
│   └── LOGIN-06: N. After signing out, the session's refresh token is refused and a reload stays signed out [API, E2E]
└── Header
    ├── LOGIN-07: A signed-in user sees their name linking to the profile and a sign-out button, not sign-in or register [Integration]
    └── LOGIN-08: A visitor sees links to sign in and register, and neither a name nor a way to sign out [Integration]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- None.
