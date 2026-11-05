# API integration tests

Built to the same layering as the browser suite (see `e2e/docs/architecture.md`).

```
test/
├── arrange/       State — a case's starting state through the app's own services (no HTTP)
├── fixture/       app.ts (Nest app + api client) · seed.ts (rows a case needs) · isolation.ts
├── db/            db-helpers (fingerprint, reset) · isolated (create → act → remove → prove unchanged)
├── data/          faker builders for request bodies
├── utils/         cookies and the error contract · Maildev · withIds
├── specs/<area>/  auth · users · catalogue · cart · cross-cutting · db · validation
├── env.ts         envalid — fails fast on a missing variable
└── global-setup.ts, jest-e2e.json
```

The HTTP client is not here: `ApiClient` and the request functions live in
`packages/common` (`@school/common`) and are shared with the E2E suite. Specs
call `app.api.request({ method, url })`, which returns supertest's `Test`.

**Arrange through the app, act over HTTP.** A case builds what it starts from
with `app.state` — signing in, registering, filling a cart, saving an address,
issuing or redeeming a reset token, rotating a refresh token — which calls
AuthService, CartService and UsersService directly, and rows with
`fixture/seed.ts`. The only requests a case sends are the ones it is about
(Act) and the reads that check the outcome (Assert). Where the response of a
request is itself the oracle — the Set-Cookie attributes a sign-out must
match, say — that request stays HTTP.

Every case starts from and leaves behind an empty `school_test`
(`fixture/isolation.ts` truncates after each one); the db suite additionally
proves each case left the database byte-for-byte as it found it.

```bash
pnpm --filter @school/api test:e2e
```
