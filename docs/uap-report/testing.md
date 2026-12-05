# UAP incident report — Test Plan

**Scenario ID prefix:** `RPT-NN`. The same ID is in this plan, at the start of the test title (`it('RPT-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Integration | 6 | 0 (0%) |
| API | 10 | 0 (0%) |
| E2E | 2 | 0 (0%) |
| **Total** | **13** | **0 (0%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** filing, listing, reading, amending and deleting UAP reports (API and forms). The scenario prefix is `RPT` because the spec already uses `UAP-NN` for its clauses.

| Priority | Risk |
|---|---|
| P0 | An agent reads or changes another agent's report · an invalid report is stored · a value for a hidden field is stored |
| P1 | Errors not shown per field · a form sends an invalid draft |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| UAP-01 | RPT-01 |
| UAP-02 | RPT-02 |
| UAP-03 | RPT-03 |
| UAP-04..UAP-06 | RPT-04 |
| UAP-07 | RPT-04, RPT-05 |
| UAP-08 | RPT-06 |
| UAP-09..UAP-15 | RPT-07 |
| UAP-16..UAP-18 | RPT-08 |
| UAP-19 | RPT-09 |
| UAP-20, UAP-21 | RPT-10 |
| UAP-22, UAP-23 | RPT-11 |
| UAP-24..UAP-27 | RPT-12 |
| UAP-26 | RPT-12 |
| UAP-28 | RPT-13 |
| UAP-29 | RPT-12, RPT-13 |

## 3. Scenario catalog

### Access

**RPT-01: N. Filing, listing and reading reports needs a signed-in user**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | No session → 401 on POST, GET list, GET one |
| **Implementation** | API: _planned_ |

**RPT-02: N. An agent lists only their own reports and gets 403 for another agent's**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Two agents with one report each; GET another's id → 403 |
| **Implementation** | API: _planned_ |

**RPT-03: N. Only the filing agent may amend or delete a report; a missing report is 404**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | PATCH/DELETE another's → 403; unknown id → 404 |
| **Implementation** | API: _planned_ |

### Validation

**RPT-04: N. Required fields, text limits, trimming and the case-number format are enforced**

| | |
|---|---|
| **Technique** | BVA, ECP |
| **Level(s)** | API, Integration |
| **Side** | BE, FE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | Required text 2/3/255/256 chars; textarea 1000/1001; "   " empty; `UAP-2026-0001` ok, `UAP-26-1` refused |
| **Implementation** | API: _planned_ · Integration: _planned_ |

**RPT-05: N. A duplicate case number is refused with 409 against the case number field**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P0 |
| **Type** | Negative |
| **Test Data** | File `UAP-2026-0001` twice → 409, fieldErrors.caseNumber |
| **Implementation** | API: _planned_ |

**RPT-06: N. Dates may not be in the future, and the report date may not precede the sighting**

| | |
|---|---|
| **Technique** | BVA |
| **Level(s)** | API |
| **Side** | BE |
| **Priority** | P1 |
| **Type** | Negative |
| **Test Data** | Tomorrow → refused; report date a day before sighting → refused against reportDate |
| **Implementation** | API: _planned_ |

**RPT-07: Conditional fields appear, become required and lose their value exactly as the rules say**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration, API |
| **Side** | BE, FE |
| **Priority** | P0 |
| **Type** | Positive |
| **Test Data** | Shape Other, debris/biological evidence, witnesses, CE-2..4, High threat; switching back clears and never stores the value |
| **Implementation** | Integration: _planned_ · API: _planned_ |

### Form behaviour

**RPT-08: N. An invalid form sends nothing, shows each error beside its field with a summary, and focuses the first**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Negative |
| **Test Data** | Submit empty → no request, N errors, summary links, focus on case number |
| **Implementation** | Integration: _planned_ |

**RPT-09: Errors appear only after the first submit and clear as each field becomes valid**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Type before submit → no error; after a rejected submit, fix a field → its error goes |
| **Implementation** | Integration: _planned_ |

**RPT-10: The submit button is disabled only while a submission is in flight, and long text is typed then reported**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | Integration |
| **Side** | FE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | Invalid form → enabled; held request → disabled; 256 chars → "at most 255 (256)" |
| **Implementation** | Integration: _planned_ |

### Lifecycle

**RPT-11: A filed report returns 201 and is shown read-only with its case number; the agent name is prefilled**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API, E2E |
| **Side** | BE, FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | File a valid report as "Dana" → 201, read-only view, case number shown |
| **Implementation** | API: _planned_ · E2E: _planned_ |

**RPT-12: An amendment is validated like a filing, opens with the stored answers and records when it happened**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API, Integration |
| **Side** | BE, FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Amend into an invalid state → refused "changes were not saved"; keep own case number → no 409 |
| **Implementation** | API: _planned_ · Integration: _planned_ |

**RPT-13: Deleting asks first; confirming removes the report and frees its case number**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | API, E2E |
| **Side** | BE, FE |
| **Priority** | P1 |
| **Type** | Positive |
| **Test Data** | Cancel → still there; confirm → 204, 404 on read, case number reusable |
| **Implementation** | API: _planned_ · E2E: _planned_ |

## 4. Test case tree

```
UAP incident report
├── Access
│   ├── RPT-01: N. Filing, listing and reading reports needs a signed-in user [API]
│   ├── RPT-02: N. An agent lists only their own reports and gets 403 for another agent's [API]
│   └── RPT-03: N. Only the filing agent may amend or delete a report; a missing report is 404 [API]
├── Validation
│   ├── RPT-04: N. Required fields, text limits, trimming and the case-number format are enforced [API, Integration]
│   ├── RPT-05: N. A duplicate case number is refused with 409 against the case number field [API]
│   ├── RPT-06: N. Dates may not be in the future, and the report date may not precede the sighting [API]
│   └── RPT-07: Conditional fields appear, become required and lose their value exactly as the rules say [Integration, API]
├── Form behaviour
│   ├── RPT-08: N. An invalid form sends nothing, shows each error beside its field with a summary, and focuses the first [Integration]
│   ├── RPT-09: Errors appear only after the first submit and clear as each field becomes valid [Integration]
│   └── RPT-10: The submit button is disabled only while a submission is in flight, and long text is typed then reported [Integration]
└── Lifecycle
    ├── RPT-11: A filed report returns 201 and is shown read-only with its case number; the agent name is prefilled [API, E2E]
    ├── RPT-12: An amendment is validated like a filing, opens with the stored answers and records when it happened [API, Integration]
    └── RPT-13: Deleting asks first; confirming removes the report and frees its case number [API, E2E]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- OQ-1: OpenCards has no suite for UAP reports yet. Create one (prefix RPT) with requirements UAP-01..UAP-29 before reporting these tests.
