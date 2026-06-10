# Hook: Before Refactor

This hook runs before any refactoring operation to prevent breaking changes and ensure safe, incremental refactoring in a large enterprise codebase.

---

## Hook Definition

```json
{
  "name": "before-refactor",
  "trigger": "pre-refactor",
  "description": "Performs dependency analysis, impact analysis, and regression risk assessment before refactoring",
  "steps": [
    "dependency-analysis",
    "impact-analysis",
    "regression-risk-analysis",
    "safety-gates"
  ]
}
```

---

## Step 1 — Dependency Analysis

```bash
# Find all files that import from the target file(s)
TARGET_FILE="src/app/features/users/user.service.ts"

# Direct importers
grep -r "from.*user.service" src --include="*.ts" -l

# Barrel re-exports (indirect consumers)
grep -r "from.*users" src --include="index.ts" -l
grep -r "UserService" src --include="*.ts" -l

# Check if exported from a library entry point
cat src/app/shared/index.ts | grep "UserService"
```

**Output a dependency tree:**
```
UserService (target)
├── UserListComponent (direct consumer)
│   └── AppComponent (indirect — via router)
├── AdminDashboardComponent (direct consumer)
│   └── AdminModule (indirect)
├── UserResolver (direct consumer)
│   └── users.routes.ts (indirect)
└── UserListComponent.spec.ts (test consumer)
```

---

## Step 2 — Impact Analysis

For each consumer found in Step 1, analyze:

```
Consumer: [component/service/test name]
File: [path]
Impact:
  - Uses these public APIs: [list method/property names]
  - Would break if: [describe what change would cause failure]
  - Risk: Low / Medium / High
  - Owner team: [if known from CODEOWNERS]
  - Requires notification: Yes / No

Breaking change checklist:
[ ] Does this refactor rename any public method?
[ ] Does this refactor change any method signature?
[ ] Does this refactor rename any @Input() or @Output()?
[ ] Does this refactor change any observable stream type?
[ ] Does this refactor change any route path?
[ ] Does this refactor change any CSS class used by tests?
[ ] Does this refactor change any data-testid attribute?
[ ] Does this refactor change any injection token?
```

If any checkbox is ticked → this is a **BREAKING CHANGE**. Additional steps required:
1. Add `@deprecated` JSDoc to old API
2. Create migration guide
3. Notify dependent teams via PR description
4. Schedule removal in next major sprint

---

## Step 3 — Regression Risk Analysis

```
Assess regression risk for this refactor:

1. Test coverage of affected code:
   - Run: ng test --code-coverage -- --include=**/[target-file].spec.ts
   - Coverage < 80% → HIGH risk (add tests before refactoring)
   - Coverage 80–90% → MEDIUM risk
   - Coverage > 90% → LOW risk

2. Complexity of affected code:
   - Cyclomatic complexity > 10 → HIGH risk
   - Cyclomatic complexity 5–10 → MEDIUM risk
   - Cyclomatic complexity < 5 → LOW risk

3. Consumer count:
   - > 10 direct consumers → HIGH risk
   - 3–10 direct consumers → MEDIUM risk
   - < 3 direct consumers → LOW risk

4. Time since last change:
   - Not changed in > 6 months (stable, many consumers) → MEDIUM risk
   - Actively changed (recent, known state) → LOW risk

Overall Risk Rating: [aggregate]
Recommendation: [Proceed / Add tests first / Defer to dedicated refactor sprint]
```

---

## Step 4 — Safety Gates

The following gates must pass before the refactor proceeds:

```
Gate 1 — Test baseline
[ ] Run: ng test --watch=false
[ ] All tests pass (zero failures before refactoring begins)
[ ] Coverage report captured as baseline

Gate 2 — Build baseline
[ ] Run: ng build --configuration=production
[ ] Build passes with no errors
[ ] Bundle sizes recorded as baseline

Gate 3 — Lint baseline
[ ] Run: ng lint
[ ] Zero lint errors before refactoring begins

Gate 4 — Type check baseline
[ ] Run: npx tsc --noEmit
[ ] Zero TypeScript errors before refactoring begins

If any gate fails → fix it BEFORE starting the refactor.
This ensures all failures after refactoring are caused by the refactor.
```

---

## Refactoring Strategy Selection

Based on the analysis above, choose the safest strategy:

| Situation | Strategy |
|-----------|----------|
| Low risk, < 3 consumers | Direct refactor in one PR |
| Medium risk, 3–10 consumers | Strangler fig: add new API alongside old, migrate consumers, remove old |
| High risk, > 10 consumers | Feature flag: deploy new implementation behind flag, migrate incrementally |
| Breaking API change | Deprecation period: mark old API deprecated, keep it working for 1 sprint, then remove |
| Public library change | Semver bump + migration schematics |

---

## Post-Refactor Verification

After refactoring, run the full gate suite again and diff against baselines:

```bash
ng test --watch=false --code-coverage
ng build --configuration=production
ng lint
npx tsc --noEmit

# Compare bundle sizes
ls -lh dist/*/main.js
# Must not exceed baseline by > 5%

# Coverage must not decrease
# All tests must still pass
```
