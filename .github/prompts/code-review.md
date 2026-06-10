# Prompt: Code Review

Use this prompt to perform a thorough, structured code review of a PR or changed file set.

---

## Review Initialization

```
Review the following Angular code changes:

**PR / Branch:** [PR number or branch name]
**Jira Ticket:** [PROJ-XXXX]
**Feature / Fix:** [brief description]
**Files changed:** [list file paths]

Perform a structured review across all dimensions below.
For each finding, provide:
- Severity: 🔴 Critical | 🟠 Major | 🟡 Minor | 🔵 Suggestion
- File + line number
- What is wrong
- What it should be (with corrected code snippet)
- Why it matters
```

---

## Dimension 1 — Security Review

```
Review the changed code for security vulnerabilities:

1. **XSS:** Is any user-controlled data rendered via innerHTML, bypassSecurityTrust*, or direct DOM APIs?
2. **Injection:** Is any user input concatenated into URLs, SQL queries, or shell commands?
3. **Authentication:** Are protected routes guarded both in the frontend AND verified server-side?
4. **Authorization:** Are role checks performed at the service/API level, not just in the template?
5. **Sensitive data exposure:** Are tokens, passwords, or PII logged or stored in localStorage?
6. **CSRF:** Are state-changing requests protected with anti-CSRF tokens or SameSite cookies?
7. **Dependency vulnerability:** Are any new npm packages added? Run `npm audit` and report findings.
8. **Input validation:** Is all user input validated with typed validators before use?
9. **Error messages:** Do error messages leak internal implementation details to the user?
10. **Content Security Policy:** Does the code violate CSP by using inline styles, eval, or unsafe-inline?
```

---

## Dimension 2 — Performance Review

```
Review for performance issues:

1. **Change detection:** Does any component use Default detection instead of OnPush without justification?
2. **trackBy:** Is trackBy present on every *ngFor / @for loop?
3. **Memory leaks:** Are all subscriptions unsubscribed? Are all effects/intervals cleaned up?
4. **Expensive computed values:** Are heavy calculations in the template or in computed()? Should they be memoized?
5. **HTTP calls:** Are any HTTP calls made in ngOnInit without caching? Could shareReplay be applied?
6. **Bundle size:** Have any large third-party libraries been added? Is tree-shaking possible?
7. **Image optimization:** Are images lazy-loaded? Are srcset and correct formats used?
8. **Virtual scrolling:** Is CdkVirtualScrollViewport used for lists > 50 items?
9. **Defer blocks:** Are @defer blocks used for below-the-fold or rarely-needed content?
10. **Unnecessary re-renders:** Are object/array literals created inline in templates (forcing new references each cycle)?
```

---

## Dimension 3 — Angular Best Practices

```
Review for Angular-specific issues:

1. **Standalone components:** Is NgModule used where standalone is appropriate?
2. **Signals:** Are BehaviorSubjects used where signals would be simpler and more efficient?
3. **Typed forms:** Are FormGroup and FormControl properly typed?
4. **Injection pattern:** Is constructor injection used correctly? Is inject() used in valid contexts?
5. **Lifecycle hooks:** Are lifecycle hooks implementing the correct interfaces (OnInit, OnDestroy)?
6. **Route guards:** Are class-based guards used where functional guards should be?
7. **Lazy loading:** Are new features eagerly loaded when they should be lazy?
8. **Resolver:** Does the component handle loading state itself when a resolver would be cleaner?
9. **Async pipe:** Is subscribe() used in component code where async pipe in the template would be safer?
10. **Template expressions:** Are complex expressions in the template that should be moved to the component?
```

---

## Dimension 4 — TypeScript & Code Quality

```
Review for TypeScript and clean code issues:

1. **any type:** Any usage of `any`, `as any`, or `// @ts-ignore`?
2. **Null safety:** Any non-null assertions (!) that could cause runtime errors?
3. **Naming:** Are names descriptive and consistent with the project conventions?
4. **Function length:** Any functions > 20 lines that should be broken up?
5. **File length:** Any files > 300 lines that should be split?
6. **Dead code:** Any unreachable code, unused imports, or commented-out code?
7. **Duplication:** Any logic that already exists in a shared service or utility?
8. **SOLID:** Does any class have more than one reason to change?
9. **Error handling:** Are errors caught silently (empty catch blocks)?
10. **Magic values:** Are magic numbers/strings used where constants or enums should be?
```

---

## Dimension 5 — Maintainability & Readability

```
Review for long-term maintainability:

1. **Comments:** Are comments explaining WHY (not WHAT)? Are there any misleading comments?
2. **Abstractions:** Is complexity hidden behind well-named functions/services?
3. **Consistency:** Does the code follow the patterns established in the rest of the feature?
4. **Test coverage:** Are the tests meaningful, or are they just testing implementation details?
5. **Test naming:** Do test names clearly describe the scenario being tested?
6. **Coupling:** Is the component tightly coupled to specific services in a way that prevents reuse?
7. **Configuration:** Are environment-specific values in environment.ts, not hardcoded?
8. **Logging:** Is logging consistent with the project's logging strategy?
9. **Feature flags:** Should this change be behind a feature flag?
10. **Documentation:** For public APIs, is there sufficient JSDoc for consumers?
```

---

## Dimension 6 — Accessibility

```
Review for accessibility compliance (WCAG 2.1 AA):

1. **Semantic HTML:** Are the correct HTML elements used (button vs div, nav, main, section)?
2. **ARIA labels:** Do all interactive elements have accessible names?
3. **ARIA roles:** Are roles used correctly and only where native semantics are insufficient?
4. **Keyboard navigation:** Can all interactions be performed without a mouse?
5. **Focus management:** Is focus managed correctly after modal open/close and route changes?
6. **Color contrast:** Are color contrast ratios ≥ 4.5:1 for normal text, 3:1 for large text?
7. **Error identification:** Are form errors announced to screen readers?
8. **Images:** Do all meaningful images have descriptive alt text?
9. **Motion:** Are animations respecting `prefers-reduced-motion`?
10. **Live regions:** Are dynamic content updates announced via aria-live?
```

---

## Review Summary Output

```
After completing all dimensions, provide:

## Review Summary

**Overall Assessment:** Approve / Request Changes / Needs Discussion

**Critical Issues (must fix before merge):**
[list with file:line]

**Major Issues (should fix before merge):**
[list with file:line]

**Minor Issues (nice to fix):**
[list with file:line]

**Suggestions (optional improvements):**
[list with file:line]

**Positive observations:**
[what was done well — important for team learning]

**Estimated review effort to resolve:** [hours]
```
