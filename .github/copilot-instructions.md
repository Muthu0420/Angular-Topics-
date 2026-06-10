# GitHub Copilot — Global Project Instructions

> These instructions apply to every Copilot interaction in this repository.
> Read them fully before generating any code, test, or documentation.

---

## 1. Project Context

This is a **large enterprise Angular application** with multiple teams, shared libraries, and strict SLAs. Every change can affect downstream consumers. Treat the codebase as production-critical at all times.

---

## 2. Angular Standards

### Framework Version
- Angular **18+** only. No deprecated APIs.
- Use the **standalone component** architecture — no `NgModule` unless integrating a third-party library that requires one.

### Component Authoring
```typescript
// CORRECT — standalone, typed inputs/outputs
@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `...`
})
export class UserCardComponent {
  readonly user = input.required<User>();
  readonly selected = output<User>();
}
```

### Signals
- Prefer `signal()`, `computed()`, and `effect()` over `BehaviorSubject` for **local/component state**.
- Use `input()` / `output()` signal-based APIs for component I/O.
- Never mix signal state with manual `markForCheck()` calls — OnPush + signals handle this automatically.

### RxJS Best Practices
- Always `unsubscribe` via `takeUntilDestroyed(destroyRef)` or the `async` pipe — never raw `.subscribe()` without cleanup.
- Prefer higher-order operators: `switchMap`, `mergeMap`, `concatMap`, `exhaustMap` — choose the right one for the use case.
- Keep streams composable; avoid deeply nested `.pipe()` chains longer than 6 operators — extract to named helper streams.
- Use `shareReplay({ bufferSize: 1, refCount: true })` for shared HTTP streams.

### Change Detection
- Default to `ChangeDetectionStrategy.OnPush` for every component.
- Never call `detectChanges()` from component code — signals and the async pipe handle this.
- Avoid `ApplicationRef.tick()` except in integration test bootstrapping.

### Lazy Loading
- Every feature module/route **must** be lazy-loaded via `loadComponent` or `loadChildren`.
- Route-level code-splitting is mandatory — no eager feature imports at `AppModule`/`AppComponent` level.

### Route Guards & Resolvers
- Guards: use functional guards (`CanActivateFn`) — no class-based guards in new code.
- Resolvers: prefer `ResolveFn<T>` with typed return values.
- Always handle resolver errors and redirect to an error page rather than leaving the user on a blank screen.

---

## 3. TypeScript Standards

```jsonc
// tsconfig.json — enforce strict mode
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

- **No `any`** — use `unknown` and narrow with type guards, or define a proper interface.
- **Interfaces over classes** for data shapes; classes only when behaviour is attached.
- **Enums**: prefer `const enum` for compile-time inlining; avoid string enums — use string literal union types instead.
- **Utility types**: leverage `Partial<T>`, `Required<T>`, `Readonly<T>`, `Pick<T,K>`, `Omit<T,K>`, `ReturnType<F>` before writing custom mapped types.
- **Generics**: use descriptive names (`TEntity`, `TResponse`) not single letters except in short, locally scoped functions.

---

## 4. Code Quality Principles

| Principle | Rule |
|-----------|------|
| **SOLID** | Single responsibility per class/function; depend on abstractions (injection tokens), not concretions |
| **DRY** | Before writing any utility, search `src/shared/` — reuse before creating |
| **KISS** | Prefer explicit, readable code over clever one-liners |
| **Clean Code** | Functions < 20 lines; files < 300 lines; descriptive names; no dead code |

---

## 5. Security

### XSS Prevention
- **Never** use `innerHTML` directly — always pipe through Angular's `DomSanitizer.sanitize()`.
- Avoid `bypassSecurityTrustHtml` / `bypassSecurityTrustUrl` unless explicitly reviewed by the Security team.
- Use Angular's built-in interpolation (`{{ }}`) — it escapes by default.

### Input Sanitization
- Sanitize all user inputs at the service layer before persisting or sending to APIs.
- Use `AbstractControl.validators` for reactive-form validation — never trust client-side validation alone.

### Authentication & Authorization
- JWT tokens stored in **httpOnly cookies** — never in `localStorage` or `sessionStorage`.
- Route guards + server-side authorization — never rely solely on frontend guards.
- Refresh-token rotation must be handled in a dedicated `AuthInterceptor`.

---

## 6. Performance

### Rendering
- `trackBy` is **mandatory** on every `*ngFor` / `@for` loop.
- Use `@defer` blocks for below-the-fold content.
- Virtual scrolling (`CdkVirtualScrollViewport`) for lists > 50 items.

### Memory Leak Prevention
- Every `effect()` and `interval`/`timer` Observable must be cleaned up.
- Use `DestroyRef` injection instead of manual lifecycle hooks where possible.
- Audit `EventEmitter` — prefer signal `output()` to avoid forgotten subscriptions.

### Bundle Optimization
- Barrel (`index.ts`) exports should be tree-shakeable — avoid re-exporting entire modules.
- Use `@angular/build` with `optimization: true` and `budgets` configured in `angular.json`.

---

## 7. Before Generating Any Code — Mandatory Checklist

Copilot **must** complete every step before writing a single line:

1. **Analyze existing structure** — read the relevant feature folder, shared folder, and core folder.
2. **Reuse existing patterns** — identify how similar features are built in this codebase.
3. **Reuse existing services** — search `src/app/core/services/` and `src/app/shared/services/`.
4. **Reuse existing models** — search `src/app/core/models/` and `src/app/shared/models/`.
5. **Reuse existing components** — search `src/app/shared/components/` before creating a new one.
6. **Never duplicate logic** — if a function exists, call it; do not rewrite it.
7. **Never break existing functionality** — trace every public API, `@Input`, `@Output`, and route before changing them.
8. **Preserve API contracts** — HTTP service method signatures, DTOs, and interceptors must not silently change.
9. **Preserve UI behavior** — CSS classes, ARIA labels, data-testid attributes, and event handlers must survive refactors.

**If any reusable artifact exists → use it. If uncertain → ask before creating a new one.**

---

## 8. Commit & PR Hygiene

- Commit messages follow **Conventional Commits**: `feat:`, `fix:`, `refactor:`, `test:`, `chore:`, `docs:`.
- Every PR must include: a description, impacted modules list, test evidence, and a rollback plan.
- Link every PR to its Jira ticket: `Closes PROJ-<id>`.

---

## 9. Prohibited Patterns

```typescript
// NEVER do this
const data: any = response;                    // no any
document.getElementById('app').innerHTML = x; // no direct DOM manipulation
localStorage.setItem('token', jwt);           // no token in localStorage
new Subject().subscribe(() => { /* no cleanup */ }); // no untracked subscriptions
console.log(sensitiveData);                   // no sensitive data in logs
```
