# School App

`docs/spec.md` is the oracle: anything the app does against a clause is a defect. The application code (`apps/api/src`, `apps/web/app|components|lib`, `packages/shared`) is the system under test — tests never change it to make themselves pass.

## Testing

### Where tests live

| Suite | Location | File name | Plan levels | Run from the repo root |
|---|---|---|---|---|
| Backend unit | next to the file under test in `apps/api/src/` | `<name>.unit.spec.ts` | Unit, Integration | `pnpm t:be` |
| Backend API | `apps/api/test/api/domain/<domain>/` | `<feature>.api.spec.ts` | API, Integration | `pnpm t:api` (needs Docker) |
| Frontend | next to the file under test in `apps/web/app/`, `components/`, `lib/` | `<name>.spec.ts`, `<Component>.spec.tsx` | Unit (logic), Integration (rendered component) | `pnpm t:fe` |
| E2E | `e2e-testing/tests/<feature>/` | `<journey>.spec.ts` | E2E | `pnpm t:e2e`, `pnpm t:e2e:smoke` (`@smoke` tag) |

A file with any other name or in any other folder never runs, and `pnpm t:plan` fails on it.

- **API suite** (`building-api-test-framework`): the Nest app runs in-process, Postgres comes from testcontainers with one database per worker, cloned from a template migrated with the real Prisma migrations. No seeds. State comes from the app's own services through `getService()` (`test/api/state/*.state.ts`), tokens from `issueToken()`, and every builder registers its own cleanup. SQL/Prisma writes outside a service live only in `test/api/state/sql/`, one named function with a `// native:` comment each. Only `domain/auth` specs sign in over HTTP.
- **Shared test packages** at the repo root, imported by package name by every suite. Their internal imports use `#…` subpath imports, never tsconfig `paths`. Something a second suite needs goes here, never into a local copy:
  - `@school/api-client` (`packages/api-client`): the one `ApiClient` (supertest) and one request function per endpoint. The API suite targets the in-process server, E2E targets `API_URL`.
  - `@school/test-data` (`packages/test-data`): data builders (`buildUserInput`, `uniqueEmail`), API response factories (`profileDto`, `emptyCartDto`, `errorDto`) and shared constants.
  - `@school/db-client` (`packages/db-client`): the generic `Db` (`query`, `withTransaction`, `ping`, `close`) and `queries/*` functions that take `db` first. It reads no environment: the caller passes its connection string.
- **E2E** (`building-playwright-test-framework`): page objects in `e2e-testing/app/page/` behind the `Application` facade, fixtures in `fixture/test.ts` (`db`, `api` per worker; `createdUser`, `app`, `unauthorizedApp` per test). The app has no `data-testid`s and is not changed for tests, so locators use roles and labels. Signed-in tests start through the `app` fixture (sign-in via `page.request`); only `tests/auth` walks the login form.
- **Frontend** (`testing-frontend-components`): the real components and providers (`#test/render`), only the network faked with MSW (`#test/api-mock`, `mockApi()`); every request a test triggers is declared and asserted.
  Specs import `test` from `#test/test` and start from its fixtures: `visitor` / `signedIn` (session and cart answered), `user` (userEvent), and one object per form or component under test (`registerForm`, in `test/components/`). That object renders the component and is the only place that locates its elements; specs never call `getByLabelText` or other queries for a field the object already exposes.

Tests, fixtures, helpers and runner configs import through aliases (`@test/*`, `@src/*`, `@/*`, `@app/*`, `@fixture/*`, `#test/*`, `@env`), never `./` or `../`. `pnpm lint` enforces it.

They import environment variables by name (`import { CI } from '#test/env'`, `import { API_URL } from '@env'`) from `apps/api/test/env.ts`, `apps/web/test/env.ts` or `e2e-testing/env.ts` (envalid), and use them under that name. Never read `process.env` in them. Before using a new variable, declare it there with its validator and export it. Credentials and URLs get no default.

### Assertions live in page and component objects

E2E and component specs read as steps: they call page objects (`e2e-testing/app/page/*`), component objects (`apps/web/test/components/*`) and helpers (`e2e-testing/utils/*`), and every check is one of their `expect…` methods (`cart.expectSummary(…)`, `registerForm.expectFieldError(…)`, `expectRefreshTokenRefused(page, token)`). A spec never calls `expect(` itself; a check a spec needs becomes a method on the object it is about. The API suite is the exception, by its skill: an API spec asserts the status and body of `api.request()` itself.

### Parametrized tests

One scenario checked with several rows of data is one parametrized test, and the scenario ID goes in the title template, never a `describe`:

- API / Vitest: `test.for(rows)('REG-02: N. a password $label is refused: $message', async (row, { api }) => …)`. Use `test.for`, not `test.each`: only `test.for` hands the test context (the `api` fixture) to the test.
- E2E / Playwright: a loop that declares one test per row, `for (const { width } of WIDTHS) test(\`XC-07: at ${width} px …\`, …)`.

Every row reports under the scenario's ID, with its data in the title. The plan's **Test Data** names the rows.

### Parallel runs

- Vitest runs test files in parallel workers. The API suite runs `API_TEST_WORKERS` (default 4) workers, each on its own Postgres database, so specs need no ordering and no shared state. Tests inside a file run in order; never `describe.concurrent` (per-test cleanup is sequential).
- Playwright runs every test in parallel (`fullyParallel`), `CPUs − 1` workers locally (max 6) and 3 in CI. Each test brings its own user and data through fixtures.
- CI runs `backend-unit`, `frontend` and `api` side by side, then E2E as one job per browser (`matrix.browser`), each reported to OpenCards as `e2e-<browser>`. Every test job writes its results as a table to the job summary (`scripts/junit-summary.mjs`).

### Known defects

A test for a clause the app violates today is written against the spec and marked `it.fails` (Vitest) or `test.fail` (Playwright), with a comment naming the defect and the scenario's **Known defect** row in the plan. The suite stays green; when the fix lands the test turns red, and the fix removes the marker.

### Test plans and scenario IDs

Every feature has a test plan at `docs/<feature>/testing.md` with its own scenario ID prefix — the prefix of its OpenCards suite (`LOGIN`, `REG`, `PWD`, `PROF`, `CATL`, `SEARCH`, `SORT`, `CRT`, `HP`, `TH`, `XC`; `RPT` for UAP reports). The plan is the single source of truth for what is covered. The same ID appears in three places: the plan's scenario block, the start of the test title (`it('CRT-06: …')`, `it('PROF-02: N. …')`), and therefore the CLI output and the JUnit reports that CI uploads and reports to OpenCards. A test whose title doesn't start with its ID has no result in OpenCards. One test, one ID, one OpenCards case.

Every time you add or change a test:

1. Find its scenario in the feature's plan. If none fits, add a scenario block with the next free ID; never reuse or renumber an ID. If the feature has no plan yet, create `docs/<feature>/testing.md` first.
2. Start the test title with `<ID>: `, followed by `N. ` for a negative scenario. In `it.each` / `test.each`, the ID goes in the title template.
3. List the test file under its level in the scenario's **Implementation** row (`Unit: [file](path) · API: _planned_`).
4. Map the ID in **Requirement coverage**, add it to the **Test case tree**, and update the **Test summary**. `pnpm t:plan --summary` prints the correct numbers and tree.
5. Run `pnpm t:plan` and the suite you touched, and report both results.

### Running locally

```bash
docker compose up -d          # Postgres + Maildev (the API suite starts its own Postgres)
pnpm install
cp e2e-testing/.env.example e2e-testing/.env
pnpm t:be && pnpm t:api && pnpm t:fe
pnpm t:e2e                    # starts the API and the web app unless they already run; needs a migrated, seeded DB
```

### CI

`.github/workflows/tests.yml` runs on every push to any branch, when a pull request into `main` is opened (drafts too), reopened or marked ready, by hand (Actions → Tests → Run workflow: suite, E2E scope, browser), and when `post-deploy.yml` calls it after a deploy. Its `gate` job skips the whole run when the same code (the commit's tree of files) already passed the complete suite: a green automatic run uploads an artifact `tested-<tree>`, kept 90 days. A run by hand always runs and never marks code as tested. Render deploys `main` only once its checks pass (`autoDeployTrigger: checksPass` in `render.yaml`); a deploy that skipped them (Manual Deploy in Render) is covered by `post-deploy.yml`, on a GitHub `deployment_status` or by hand.

Each test job runs one root `pnpm t:*` command, uploads its JUnit file and reports it to OpenCards with `./.github/actions/report-to-opencards` under `if: ${{ !cancelled() }}`. A new suite gets a job that does all three, `needs: gate` and the same `if:` as its neighbours, and a `suite` option for runs by hand. A job log ending in `opencards: not sent - missing OPENCARDS_TOKEN` means results don't reach OpenCards until that repository secret is set. The pipeline stays green either way.
