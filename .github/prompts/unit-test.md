# Prompt: Angular Unit Tests

Use this prompt to generate comprehensive Jasmine/Karma unit tests for any Angular artifact.

---

## Component Test Generation

```
Generate a complete Jasmine/Karma unit test suite for the following Angular component:

**Component:** [ComponentName]
**File:** [path/to/component.ts]
**Template:** [path/to/component.html]

Analyze the component and generate tests for:

### Input/Output Tests
- Every @Input() with: default value, valid value, null, undefined, boundary values
- Every output() / @Output() — verify emission with correct payload
- input.required() — verify TestBed throws if not provided

### Template Rendering Tests
- Conditional blocks: @if / *ngIf — both true and false branches
- List rendering: @for / *ngFor — empty array, single item, multiple items
- Pipe output — verify transformed values in the DOM
- CSS class bindings — [class.x] and [ngClass]
- Style bindings — [style.x]
- Two-way binding — [(ngModel)] / formControl changes

### Interaction Tests
- Every (click), (change), (input), (submit) handler
- Keyboard events: Enter, Escape, Tab, Arrow keys
- Form validation: valid form, invalid form, each validator failing separately

### Lifecycle Tests
- ngOnInit: verify initial data load and subscriptions
- ngOnChanges: verify reaction to input changes
- ngOnDestroy: verify subscriptions are cleaned up (no memory leaks)

### Service Integration Tests
- Mock all injected services with jasmine.createSpyObj
- Verify service methods are called with correct arguments
- Test component behavior when service returns success
- Test component behavior when service returns error
- Test component behavior when service returns empty/null

### Change Detection Tests
- Verify OnPush component updates when signal/input changes
- Verify no unnecessary re-renders

### Accessibility Tests
- ARIA attributes are set correctly on interactive elements
- Role attributes are present where required

Use:
- TestBed.configureTestingModule with NO_ERRORS_SCHEMA only if justified
- fixture.detectChanges() explicitly — never rely on auto-detection
- By.css() for DOM queries — not document.querySelector
- expect(...).withContext('reason') for all assertions
- HttpClientTestingModule for any HTTP calls
```

---

## Service Test Generation

```
Generate a complete Jasmine/Karma unit test suite for:

**Service:** [ServiceName]
**File:** [path/to/service.ts]

Cover:

### HTTP Method Tests (use HttpClientTestingModule + HttpTestingController)
For each public method that makes an HTTP call:
- Success: 200 with valid payload → verify return value
- Client error: 400/401/403/404 → verify error handling
- Server error: 500/503 → verify error handling
- Network timeout → verify timeout handling
- Response mapping: raw DTO → domain model transformation

### Observable Tests
- Verify observables complete correctly
- Verify shareReplay / caching behavior
- Verify retry logic
- Verify error is caught and re-thrown as typed error

### State / Signal Tests
- Verify state updates after successful operations
- Verify state is unchanged after failed operations
- Verify computed signals update when source signals change

### Business Logic Tests
- Every private method that contains business logic (tested via public interface)
- Edge cases: empty input, maximum values, concurrent calls

afterEach(() => httpTestingController.verify());
```

---

## Pipe Test Generation

```
Generate Jasmine tests for:

**Pipe:** [PipeName]
**File:** [path/to/pipe.ts]

Cover:
- Every combination of input value × args
- Null and undefined inputs
- Empty string
- Boundary values (max int, very long strings, special characters)
- Locale-sensitive cases (dates, currencies, numbers)
- Pure pipe: verify same input → same output (deterministic)
- Impure pipe: verify transform is called on every change detection cycle
```

---

## Guard / Resolver Test Generation

```
Generate Jasmine tests for:

**Guard/Resolver:** [Name]
**File:** [path]

For Guards (CanActivateFn):
- Returns true when user has required role/permission
- Returns false and redirects when user lacks permission
- Returns false when user is not authenticated
- Handles async resolution (token refresh)

For Resolvers (ResolveFn<T>):
- Returns correct data for valid route params
- Handles 404 — redirects to not-found page
- Handles network error — redirects to error page
```

---

## Test Quality Rules

```
All generated tests must follow these rules:

1. No `any` type in test code.
2. No `as any` casts — use proper typed mocks.
3. Descriptive test names: "should [action] when [condition]".
4. Arrange-Act-Assert (AAA) structure in every test.
5. One assertion per test where possible (split complex assertions into multiple its).
6. No logic (if/for/switch) inside test bodies — use parameterized tests instead.
7. Reset mocks in beforeEach, not afterEach.
8. Use jasmine.objectContaining() and jasmine.arrayContaining() for partial matching.
9. Every spy must have a defined return value — no bare spyOn without .and.returnValue().
10. Test file must be co-located with the source file: foo.component.spec.ts.
```

---

## Coverage Report Analysis

```
After running `ng test --code-coverage`, analyze the coverage report and:

1. List all uncovered lines/branches.
2. For each uncovered line, explain WHY it is not covered.
3. Generate tests to cover remaining gaps.
4. Identify dead code (lines that cannot be reached) and flag for removal.
5. Report final coverage percentages per file.

Target: Statements ≥ 90%, Branches ≥ 85%, Lines ≥ 90%, Functions ≥ 95%
```
