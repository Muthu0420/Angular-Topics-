# Prompt: Refactoring

Use this prompt before refactoring any existing code to ensure safety and traceability.

---

## Phase 1 — Pre-Refactor Analysis (mandatory)

```
I want to refactor the following code:

**File(s):** [list file paths]
**Reason:** [why is this refactor needed? performance / maintainability / tech debt / migration]
**Scope:** [component / service / module / library / entire feature]

Before making any changes:
1. List every class, function, and variable that is exported from these files.
2. List every file that imports from these files (reverse dependency graph).
3. Identify every @Input(), @Output(), and public method that external consumers use.
4. Identify every route that renders these components.
5. Identify every HTTP endpoint called by these services.
6. Check whether any E2E or integration tests directly reference these artifacts.
7. Check whether any shared library or micro-frontend consumes this code.
```

---

## Phase 2 — Dependency Impact Map

```
Generate a dependency impact map for the refactor above.

Format:
REFACTORED FILE → [list of direct consumers]
  └─ CONSUMER A → [list of its consumers]
  └─ CONSUMER B → [list of its consumers]

Flag any consumer that is:
- In a different team's domain
- Part of a public shared library
- Used in > 3 unrelated features
- Covered by a contract test

These flagged consumers require explicit sign-off before the refactor proceeds.
```

---

## Phase 3 — Behavior Preservation Checklist

```
Before and after the refactor, verify that these behaviors are unchanged:

1. All @Input() property names and types
2. All @Output() EventEmitter names and payload types
3. All public service method signatures (name, parameters, return type)
4. All route paths and route parameter names
5. All CSS class names used by external styles or tests
6. All data-testid attributes used by E2E tests
7. All ARIA labels and roles
8. All HTTP request URLs and payloads
9. All error messages surfaced to the user
10. All feature flag keys

If any of the above must change → treat it as a BREAKING CHANGE and plan a migration.
```

---

## Phase 4 — Generate Refactored Code

```
Refactor [file/function/component] with the following goals:
[list specific goals: e.g., "migrate from class-based to standalone component", "replace BehaviorSubject with signal", "extract duplicated logic into shared service"]

Rules:
- Preserve ALL existing public APIs listed in Phase 1.
- Make changes incrementally — one logical unit at a time.
- Keep the refactored code in the same file unless a split is explicitly planned.
- Follow existing naming conventions.
- Do not introduce new third-party dependencies.
- Do not improve unrelated code in the same PR (separate concerns).

Output format:
1. BEFORE (original code with line numbers)
2. AFTER (refactored code)
3. Explanation of each change
4. List of anything that COULD NOT be preserved and why
```

---

## Phase 5 — Migration Notes

```
Generate migration notes for the refactor above.

Include:
1. **Consumers that need updating:** [file paths + what to change]
2. **Deprecation path:** If old API must remain temporarily, show how to add @deprecated JSDoc and the timeline to remove it.
3. **Search & replace patterns:** Exact find/replace strings for automated migration.
4. **Testing strategy:** Which existing tests will break and what to update.
5. **Rollout approach:** Can this be deployed incrementally? Feature-flagged? Dark-launched?
6. **Estimated effort:** Hours per consumer file.
```

---

## Phase 6 — Regression Risk Matrix

```
Rate the risk of regression for each affected area:

| Area | Risk | Reason | Mitigation |
|------|------|---------|------------|
| [component name] | Low/Med/High | [why] | [how to mitigate] |
| [service name] | Low/Med/High | [why] | [how to mitigate] |
| [route] | Low/Med/High | [why] | [how to mitigate] |

Overall risk: Low / Medium / High
Recommended: Proceed / Proceed with feature flag / Defer to next sprint
```
