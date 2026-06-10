# Prompt: Feature Development

Use this prompt when implementing a new feature from a Jira story or product spec.

---

## Phase 1 — Ticket Analysis

```
I am implementing the following feature:

**Jira Ticket:** [PROJ-XXXX]
**Title:** [ticket title]
**Description:** [paste acceptance criteria]
**Priority:** [P0–P3]
**Sprint:** [sprint name]
**Dependencies:** [list other tickets or services this depends on]

Before writing any code, analyze:
1. Is this a new feature, enhancement, or replacement of existing functionality?
2. Which existing feature is most similar? (identify folder path)
3. What existing services, models, and components can be reused?
4. What new files will need to be created?
5. Which teams / modules are affected and need to be notified?
```

---

## Phase 2 — Architecture Analysis

```
For the feature above, answer:

1. **Module placement:** Which feature module should this live in? Why?
2. **Component tree:** Draw the parent → child component hierarchy.
3. **State management:** Local signal state, service-level BehaviorSubject, or NgRx? Justify.
4. **Data flow:** How does data move from API → service → component → template?
5. **Routing:** Does this require new routes, guards, or resolvers?
6. **Lazy loading:** Can this feature be lazy-loaded? If not, explain why.
7. **Shared dependencies:** List every import from `src/app/shared/` and `src/app/core/`.
8. **API contracts:** List every HTTP endpoint this feature calls. Are they already defined in a service?
9. **Error states:** How are API errors, empty states, and loading states handled?
10. **Accessibility:** What ARIA roles and keyboard interactions are required?
```

---

## Phase 3 — Implementation Plan

```
Generate a step-by-step implementation plan for [feature name].

Format each step as:
- Step N: [action]
  - File: [path]
  - What changes: [description]
  - Depends on: [previous step or external ticket]
  - Estimated complexity: [S/M/L]

Include steps for:
1. Model/interface creation or update
2. Service method creation or update
3. Component scaffold
4. Template implementation
5. Route registration
6. Guard/resolver (if needed)
7. Unit tests
8. Integration tests
9. Accessibility audit
10. Performance check (bundle size, change detection)
```

---

## Phase 4 — Code Generation

```
Implement [specific step from plan above].

Requirements:
- Angular 18+, standalone component, OnPush change detection.
- Use existing services — do not create a new one if an equivalent exists.
- Use existing models — extend with a new interface if needed, do not duplicate.
- Strict TypeScript — no `any`, no non-null assertions without justification.
- Follow the folder structure and naming conventions in this project.
- Include trackBy on all loops.
- Handle loading, error, and empty states in the template.
- Add data-testid attributes on all interactive elements for E2E tests.
- Follow WCAG 2.1 AA for accessibility.

After generating code, list:
1. All new files created (path + purpose)
2. All existing files modified (path + what changed)
3. All new dependencies added (justify each one)
```

---

## Phase 5 — Risk & Dependencies

```
For the implementation above:

1. **Breaking changes:** Does anything change a public API, shared component input, or route path?
2. **Feature flags:** Should this be behind a feature flag for gradual rollout?
3. **Backward compatibility:** Does this work alongside the existing implementation during a phased rollout?
4. **Performance impact:** Any new heavy computations, large payloads, or blocking operations?
5. **Security considerations:** Any new user inputs, file uploads, or third-party integrations?
6. **Migration steps:** Any database migrations, config changes, or environment variable updates?
```

---

## Phase 6 — Test Plan

```
Generate a complete test plan for [feature name].

### Unit Tests (Jasmine/Karma)
- Component: test all @Input combinations, @Output emissions, template rendering
- Service: test all public methods, HTTP calls (use HttpClientTestingModule), error handling
- Pipe/Directive: test all transformation cases and edge cases

### Integration Tests
- Test component + service together with a real (in-memory) HTTP stub
- Test route navigation and guard behaviour

### E2E Tests (Playwright)
- Happy path: user completes the main flow
- Error path: API returns 500 — user sees error message
- Empty state: API returns empty array — user sees empty state UI
- Accessibility: keyboard navigation works end-to-end

### Coverage Target
- Statements: ≥ 90%
- Branches: ≥ 85%
- Lines: ≥ 90%
```

---

## Phase 7 — Definition of Done

```
[ ] All acceptance criteria from Jira ticket met
[ ] Unit test coverage ≥ 90%
[ ] No new lint errors
[ ] No TypeScript errors in strict mode
[ ] Production build passes with no budget violations
[ ] Accessibility audit passes (axe-core or Lighthouse)
[ ] Performance: no regression in Core Web Vitals
[ ] PR created, linked to Jira, reviewer assigned
[ ] Jira ticket moved to "In Review"
[ ] Release notes entry drafted
```
