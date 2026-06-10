# Skill: Angular

## Purpose
This skill provides deep, project-specific Angular knowledge so Copilot generates code that fits this codebase's patterns, not generic examples.

---

## Components

### Authoring Standard
```typescript
// Every component follows this template
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-[feature]-[name]',
  standalone: true,
  imports: [/* only what the template uses */],
  templateUrl: './[name].component.html',
  styleUrl: './[name].component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class [Name]Component {
  // Inputs first
  readonly data = input.required<[Type]>();
  readonly config = input<[ConfigType]>({ transform: ... });

  // Outputs second
  readonly selected = output<[Type]>();
  readonly closed = output<void>();

  // Injected services third (use inject())
  private readonly service = inject([Name]Service);

  // Computed state fourth
  readonly displayName = computed(() => this.data().name.toUpperCase());

  // Methods last
  onSelect(item: [Type]): void {
    this.selected.emit(item);
  }
}
```

### Control Flow (Angular 17+)
```html
<!-- Use new control flow syntax — NOT *ngIf, *ngFor, *ngSwitch -->
@if (isLoading()) {
  <app-skeleton />
} @else if (hasError()) {
  <app-error-banner [message]="errorMessage()" />
} @else if (items().length === 0) {
  <app-empty-state />
} @else {
  @for (item of items(); track item.id) {
    <app-item-card [item]="item" (selected)="onSelect($event)" />
  }
}

<!-- Defer below-the-fold content -->
@defer (on viewport) {
  <app-heavy-chart [data]="chartData()" />
} @placeholder {
  <div class="chart-placeholder" aria-hidden="true"></div>
}
```

---

## Directives

### Attribute Directive Pattern
```typescript
@Directive({
  selector: '[appTooltip]',
  standalone: true,
  host: {
    '(mouseenter)': 'show()',
    '(mouseleave)': 'hide()',
    '[attr.aria-describedby]': 'tooltipId',
  }
})
export class TooltipDirective {
  readonly appTooltip = input.required<string>();
  readonly tooltipId = `tooltip-${Math.random().toString(36).slice(2)}`;

  private readonly overlayRef = inject(OverlayRef);

  show(): void { /* ... */ }
  hide(): void { /* ... */ }
}
```

---

## Pipes

### Pure Pipe Pattern
```typescript
@Pipe({ name: 'formatCurrency', standalone: true, pure: true })
export class FormatCurrencyPipe implements PipeTransform {
  transform(value: number, currency = 'USD', locale = 'en-US'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency', currency
    }).format(value);
  }
}
```

---

## Services

### HTTP Service Pattern
```typescript
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = inject(API_BASE_URL); // injection token

  // State
  private readonly _users = signal<User[]>([]);
  readonly users = this._users.asReadonly();

  // Cached stream
  private readonly users$ = this.http.get<UserDTO[]>(`${this.apiBase}/users`).pipe(
    map(dtos => dtos.map(mapUserDtoToUser)),
    tap(users => this._users.set(users)),
    shareReplay({ bufferSize: 1, refCount: true }),
    catchError(err => throwError(() => new AppError('Failed to load users', err)))
  );

  getUsers(): Observable<User[]> {
    return this.users$;
  }

  getUserById(id: string): Observable<User> {
    return this.http.get<UserDTO>(`${this.apiBase}/users/${id}`).pipe(
      map(mapUserDtoToUser),
      catchError(err => throwError(() => new AppError(`User ${id} not found`, err)))
    );
  }
}
```

---

## Signals Reference

```typescript
// Writable signal
const count = signal(0);

// Read
console.log(count()); // 0

// Write
count.set(1);
count.update(c => c + 1);

// Computed (memoized, lazy)
const doubled = computed(() => count() * 2);

// Effect (side effects — use sparingly)
const ref = inject(DestroyRef);
effect(() => {
  console.log('count changed:', count());
  // No cleanup needed for simple effects
  // For effects with subscriptions:
  return () => { /* cleanup */ };
});

// Input signal
readonly userId = input.required<string>();

// Model signal (two-way binding)
readonly value = model<string>('');
```

---

## RxJS Patterns

### Correct Operator Selection
```typescript
// switchMap — cancel previous (search, autocomplete)
searchTerm$.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap(term => this.searchService.search(term))
)

// concatMap — queue, preserve order (sequential writes)
saveQueue$.pipe(concatMap(item => this.service.save(item)))

// mergeMap — parallel, unordered (independent requests)
ids$.pipe(mergeMap(id => this.service.load(id), 3)) // concurrency limit = 3

// exhaustMap — ignore until complete (form submit, prevent duplicate)
submitClicks$.pipe(exhaustMap(() => this.service.submit(form.value)))
```

### Unsubscription Pattern
```typescript
// Pattern 1 — takeUntilDestroyed (preferred in components/directives)
private readonly destroyRef = inject(DestroyRef);

this.service.data$.pipe(
  takeUntilDestroyed(this.destroyRef)
).subscribe(data => this._data.set(data));

// Pattern 2 — async pipe (preferred in templates)
// template: {{ data$ | async }}

// Pattern 3 — explicit unsubscribe (for non-component code)
private readonly sub = new Subscription();
ngOnInit() { this.sub.add(this.stream$.subscribe(...)); }
ngOnDestroy() { this.sub.unsubscribe(); }
```

---

## Routing

```typescript
// app.routes.ts
export const APP_ROUTES: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component')
      .then(m => m.DashboardComponent),
    canActivate: [authGuard],
    resolve: { summary: dashboardResolver },
    title: 'Dashboard'
  },
  {
    path: 'users',
    loadChildren: () => import('./features/users/users.routes')
      .then(m => m.USERS_ROUTES),
    canActivate: [authGuard, roleGuard('admin')]
  },
  { path: '**', loadComponent: () => import('./features/not-found/not-found.component')
      .then(m => m.NotFoundComponent) }
];

// Functional guard
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.isAuthenticated() ? true : router.createUrlTree(['/login']);
};

// Functional resolver
export const dashboardResolver: ResolveFn<DashboardSummary> = () => {
  return inject(DashboardService).getSummary().pipe(
    catchError(() => inject(Router).navigate(['/error']).then(() => EMPTY))
  );
};
```
