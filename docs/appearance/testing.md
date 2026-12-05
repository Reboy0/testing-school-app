# Appearance — Test Plan

**Scenario ID prefix:** `TH-NN`. The same ID is in this plan, at the start of the test title (`it('TH-04: N. …')`) and therefore in the CLI output, the JUnit reports and OpenCards. `pnpm t:plan` checks all three.

**Spec:** [spec.md](../spec.md)

## Test summary

| Level | Scenarios | Implemented |
|---|---|---|
| Unit | 1 | 0 (0%) |
| Integration | 1 | 0 (0%) |
| E2E | 3 | 0 (0%) |
| **Total** | **4** | **0 (0%)** |

A scenario verified at several levels is counted under each level, so the level rows add up to more than the total. The total counts a scenario as implemented when every level it lists has a test.

## 1. Scope and risks

**In scope:** the light and dark themes, the toggle, persistence and the palette.

| Priority | Risk |
|---|---|
| P2 | The theme flashes on load · a chosen theme is forgotten · an element is unreadable in one theme |

## 2. Requirement coverage

| Requirement (docs/spec.md) | Scenarios |
|---|---|
| THEME-01 | TH-01 |
| THEME-02 | TH-02 |
| THEME-03 | TH-03 |
| THEME-04 | TH-04 |

## 3. Scenario catalog

### Theme

**TH-01: The app follows the system colour scheme until the reader chooses, and the header offers the toggle to everyone**

| | |
|---|---|
| **Technique** | ECP |
| **Level(s)** | Integration, E2E |
| **Side** | FE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | colorScheme dark, nothing stored → dark; toggle visible signed in and out |
| **Implementation** | Integration: _planned_ · E2E: _planned_ |

**TH-02: A chosen theme persists across navigation, a reload and a later visit, and overrides the system**

| | |
|---|---|
| **Technique** | STATE |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | System dark, choose light → reload, new page → light |
| **Implementation** | E2E: _planned_ |

**TH-03: A stored theme is applied before the first paint**

| | |
|---|---|
| **Technique** | INVARIANT |
| **Level(s)** | E2E |
| **Side** | FE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | `localStorage.theme = "dark"` → `data-theme="dark"` on the first frame |
| **Implementation** | E2E: _planned_ |

**TH-04: Every colour comes from the shared palette**

| | |
|---|---|
| **Technique** | INVARIANT |
| **Level(s)** | Unit |
| **Side** | FE |
| **Priority** | P2 |
| **Type** | Positive |
| **Test Data** | No hex, rgb or named Tailwind colour classes in components |
| **Implementation** | Unit: _planned_ |

## 4. Test case tree

```
Appearance
└── Theme
    ├── TH-01: The app follows the system colour scheme until the reader chooses, and the header offers the toggle to everyone [Integration, E2E]
    ├── TH-02: A chosen theme persists across navigation, a reload and a later visit, and overrides the system [E2E]
    ├── TH-03: A stored theme is applied before the first paint [E2E]
    └── TH-04: Every colour comes from the shared palette [Unit]
```

## 5. Exit criteria

- Every P0 scenario implemented at every level it lists, and green on the pull request pipeline.
- A known defect stays marked (`it.fails` / `test.fail`) until its fix lands; the fix removes the marker.
- `pnpm t:plan` passes.

## 6. Open questions

- OQ-1: TH-04 needs a home: a frontend unit spec that scans components, or a lint rule. A lint rule is not a test and has no result in OpenCards.
