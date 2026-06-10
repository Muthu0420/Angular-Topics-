# Prompt: Bug Fix

Use this prompt whenever you are investigating or fixing a defect in the codebase.

---

## Phase 1 — Root Cause Analysis (do this BEFORE touching any code)

```
I need to fix the following bug:

**Bug description:** [paste Jira ticket or symptom description]
**Environment:** [dev / staging / prod]
**Angular version:** [e.g. 18.2]
**Browser / device:** [e.g. Chrome 124, iOS Safari 17]
**Reproducible steps:**
  1. [step]
  2. [step]
**Expected behavior:** [what should happen]
**Actual behavior:** [what is happening]
**Error message / stack trace:**
  [paste here]

Before writing any fix:
1. Identify the root cause — not just the symptom.
2. Trace the execution path from UI event → component → service → HTTP → state.
3. List every file and function in the call chain.
4. Identify all modules that import or depend on the affected code.
5. Check whether a similar bug was fixed elsewhere in the codebase — reuse that pattern.
6. Confirm whether the bug is in the component, service, pipe, guard, interceptor, or template.
```

---

## Phase 2 — Impact Assessment

```
For the bug above, answer these questions:

1. Which components render the affected data?
2. Which services fetch or mutate the affected data?
3. Which routes are affected?
4. Which tests currently cover this code path? (list spec file paths)
5. Does this bug exist in other similar features? (scan for the pattern)
6. What is the blast radius if we change the root cause?
7. Are there active feature flags controlling this code path?
```

---

## Phase 3 — Generate Fix

```
Generate a minimal, targeted fix for the root cause identified above.

Requirements:
- Fix ONLY the root cause — do not refactor unrelated code.
- Preserve all existing @Input(), @Output(), public methods, and HTTP contracts.
- Maintain OnPush change detection compatibility.
- Follow the existing code style in the affected file.
- Add a single inline comment only if the fix is non-obvious.
- Do not introduce new dependencies.

Provide:
1. The exact file path and line numbers being changed.
2. A before/after diff.
3. Explanation of WHY this fix works.
```

---

## Phase 4 — Risk Assessment

```
For the fix above, provide:

1. **Risk level:** Low / Medium / High
2. **Reason:** [why this risk level]
3. **Side effects:** list any possible unintended consequences
4. **Rollback plan:** how to revert if the fix causes a regression
5. **Monitoring:** what logs / metrics to watch after deployment
```

---

## Phase 5 — Test Cases

```
Generate Jasmine/Karma unit tests for the bug fix.

Cover:
1. The exact failing scenario that triggered the bug.
2. Happy path — confirm the fix works.
3. Edge cases:
   - Null / undefined inputs
   - Empty arrays / empty observables
   - Network error (HTTP 500, 404, timeout)
   - Concurrent requests
4. Regression test — a test named "should not regress: [bug description]".

Use the existing test helpers and mocks in this project.
Stub HTTP calls with HttpClientTestingModule.
Do not use `any` in test code.
```

---

## Phase 6 — PR Checklist

```
Before creating the PR for this bug fix, confirm:

[ ] Root cause identified and documented
[ ] Fix is minimal and targeted
[ ] All existing tests pass (ng test --no-watch)
[ ] New regression tests added
[ ] No new lint errors (ng lint)
[ ] No TypeScript errors (ng build --configuration=production)
[ ] PR linked to Jira ticket
[ ] PR description includes: symptom, root cause, fix approach, risk level
[ ] Reviewer assigned
```
