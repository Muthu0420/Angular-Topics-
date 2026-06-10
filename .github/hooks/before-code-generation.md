# Hook: Before Code Generation

This hook runs automatically before Copilot generates any component, service, directive, pipe, guard, resolver, or other Angular artifact. It enforces codebase consistency and prevents duplication.

---

## Hook Definition

```json
{
  "name": "before-code-generation",
  "trigger": "pre-generate",
  "description": "Analyzes the codebase before generating any code to prevent duplication and ensure consistency",
  "steps": [
    "analyze-project-structure",
    "search-existing-implementation",
    "search-existing-api-contracts",
    "search-existing-services",
    "search-existing-models",
    "search-existing-tests",
    "generate-reuse-report"
  ]
}
```

---

## Step 1 — Analyze Project Structure

```bash
# Understand the module and feature layout before generating anything
find src/app -type d | head -50
ls src/app/core/
ls src/app/shared/
ls src/app/features/
```

**Copilot must answer:**
- Which feature folder does the new code belong in?
- Does the feature folder already exist?
- What is the naming convention in use?

---

## Step 2 — Search Existing Implementation

```
Before creating [ComponentName / ServiceName]:

Search for similar implementations:
1. Search for files matching: *[keyword]*.component.ts
2. Search for files matching: *[keyword]*.service.ts
3. Open and read the most similar existing file
4. Identify what can be reused or extended

If an equivalent already exists → reuse it.
If a similar one exists → extend it.
Only if nothing similar exists → create new.
```

---

## Step 3 — Search Existing API Contracts

```
Before adding any HTTP call:

1. Search all files in src/app/core/services/ for the endpoint URL pattern
2. Search all files in src/app/core/interceptors/ for request/response transforms
3. Search all interface files for the DTO shape
4. Identify the existing service method that wraps this endpoint

Questions to answer:
- Is this endpoint already called somewhere else in the codebase?
- Is the response DTO already defined?
- Is there already a mapping function from DTO to domain model?
- Is there already error handling for this endpoint?

If yes to any → reuse the existing artifact.
```

---

## Step 4 — Search Existing Services

```bash
# Run these searches before creating any new service
grep -r "Injectable" src/app --include="*.ts" -l
grep -r "[keyword]" src/app/core/services --include="*.ts" -l
grep -r "[keyword]" src/app/shared/services --include="*.ts" -l
```

**Decision rules:**
| Scenario | Action |
|----------|--------|
| Service with same responsibility found | Inject and call the existing service |
| Service with adjacent responsibility found | Add a method to the existing service |
| No related service exists | Create a new service in the correct location |

---

## Step 5 — Search Existing Models

```bash
# Search for existing interfaces and types before defining new ones
grep -r "interface I[Keyword]" src/app --include="*.ts"
grep -r "type [Keyword]" src/app --include="*.ts"
grep -r "[Keyword]DTO\|[Keyword]Model\|[Keyword]Entity" src/app --include="*.ts"
```

**Decision rules:**
| Scenario | Action |
|----------|--------|
| Exact interface found | Import and use it |
| Similar interface found | Extend it with `extends` or use `Pick<T,K>` / `Omit<T,K>` |
| No interface found | Create in `src/app/core/models/` or feature-specific `models/` folder |

---

## Step 6 — Search Existing Tests

```bash
# Find existing test utilities, builders, and mocks
find src -name "*.spec.ts" | xargs grep -l "[keyword]" 2>/dev/null
find src -name "mock-*.ts" | head -20
find src -name "*.builder.ts" | head -20
find src -name "*.fixture.ts" | head -20
```

**Before generating tests:**
- Find existing test builders and mock factories
- Reuse `HttpClientTestingModule` setup patterns from existing specs
- Reuse existing jasmine spy configurations
- Do not create new mock objects if a shared mock factory exists

---

## Step 7 — Generate Reuse Report

Before generating any code, output this report:

```
## Pre-Generation Reuse Analysis

### Components Found (reusable)
- [ ] [component name] at [path] — [can reuse / extend / replace]

### Services Found (reusable)
- [ ] [service name] at [path] — [method to call or extend]

### Models Found (reusable)
- [ ] [interface name] at [path] — [reuse / extend with Pick/Omit]

### Tests Found (reusable)
- [ ] [spec file] at [path] — [patterns to copy]

### Decision
[ ] Reusing existing artifacts: [list]
[ ] Extending existing artifacts: [list]
[ ] Creating new (justified because): [reason]

### Risk
[ ] No existing functionality will be broken
[ ] Public API contracts are preserved
[ ] Existing tests will still pass
```

Only after this report is complete should Copilot generate any code.
