# Skill: Performance

## Purpose
Provides performance patterns, code examples, and optimization techniques for this Angular application.

---

## OnPush Change Detection

### When to Use
Use `ChangeDetectionStrategy.OnPush` on **every component**. It makes Angular only check a component when:
1. An `@Input()` reference changes (not deep equality).
2. An event originates from the component or its children.
3. An Observable bound via the `async` pipe emits.
4. A signal value changes.
5. `markForCheck()` is called explicitly (avoid this).

### Patterns That Work with OnPush

```typescript
// ✅ Signal-based state — automatically triggers OnPush
@Component({ changeDetection: ChangeDetectionStrategy.OnPush })
export class ProductListComponent {
  private readonly service = inject(ProductService);
  readonly products = this.service.products;       // readonly signal
  readonly isLoading = this.service.isLoading;     // readonly signal
  readonly hasError = this.service.hasError;       // readonly signal
}
```

```html
<!-- ✅ async pipe — triggers OnPush on emission -->
@if (products$ | async; as products) {
  @for (p of products; track p.id) {
    <app-product-card [product]="p" />
  }
}
```

### Common OnPush Pitfalls
```typescript
// ❌ Mutating an array — reference doesn't change → no re-render
this.items.push(newItem); // WRONG

// ✅ Immutable update — new reference → triggers OnPush
this.items = [...this.items, newItem]; // correct
// or use signal:
this._items.update(items => [...items, newItem]);
```

---

## TrackBy

```html
<!-- ❌ No trackBy — entire list re-renders on any change -->
@for (user of users(); ) {
  <app-user-card [user]="user" />
}

<!-- ✅ TrackBy by ID — only changed items re-render -->
@for (user of users(); track user.id) {
  <app-user-card [user]="user" />
}

<!-- ✅ TrackBy with index for lists without stable IDs -->
@for (item of items(); track $index) {
  <li>{{ item }}</li>
}
```

---

## Virtual Scrolling

```typescript
// Use CdkVirtualScrollViewport for lists > 50 items
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  standalone: true,
  imports: [ScrollingModule],
  template: `
    <cdk-virtual-scroll-viewport itemSize="64" class="scroll-container">
      @for (item of items(); track item.id) {
        <app-item-row *cdkVirtualFor="let item of items()" [item]="item" />
      }
    </cdk-virtual-scroll-viewport>
  `,
  styles: [`
    .scroll-container {
      height: 600px; /* Must have fixed height */
    }
  `]
})
export class LargeListComponent {
  readonly items = input.required<Item[]>();
}
```

---

## Bundle Optimization

### Tree-Shakeable Barrel Exports
```typescript
// ❌ Barrel that re-exports everything — prevents tree-shaking
// shared/index.ts
export * from './components/user-card/user-card.component';
export * from './components/data-table/data-table.component';
export * from './services/user.service';
// ... 50 more exports

// ✅ Direct imports only
import { UserCardComponent } from '@app/shared/components/user-card/user-card.component';
```

### Lazy-Load Heavy Libraries
```typescript
// ❌ Eager import of large charting library
import { ChartModule } from 'heavy-chart-lib'; // adds 200kb to main bundle

// ✅ Lazy-load in the component that needs it
@defer (on interaction) {
  <app-chart [data]="chartData()" />
}
// ChartModule is loaded only when the user interacts with the placeholder
```

### Route-Level Code Splitting
```typescript
// Every feature route must be lazy-loaded
{
  path: 'reports',
  loadComponent: () => import('./features/reports/reports.component')
    .then(m => m.ReportsComponent)
}
// This ensures the reports feature is never downloaded on first load
```

---

## Memory Leak Prevention

```typescript
// Pattern 1 — takeUntilDestroyed (inject in constructor context)
@Component({ ... })
export class DataComponent {
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    interval(5000).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.refresh());
  }
}

// Pattern 2 — effect cleanup
@Component({ ... })
export class SyncComponent {
  constructor() {
    effect((onCleanup) => {
      const sub = externalEvent$.subscribe(e => this.handle(e));
      onCleanup(() => sub.unsubscribe());
    });
  }
}

// Pattern 3 — async pipe (zero manual cleanup)
// template: {{ data$ | async }}
// The async pipe unsubscribes when the component is destroyed automatically.
```

---

## Defer Blocks for Progressive Loading

```html
<!-- Load heavy component only when visible in viewport -->
@defer (on viewport; prefetch on idle) {
  <app-analytics-dashboard [data]="analyticsData()" />
} @loading (minimum 300ms) {
  <app-skeleton height="400px" />
} @error {
  <app-error-card message="Failed to load analytics" />
} @placeholder {
  <div class="analytics-placeholder" aria-hidden="true" style="height: 400px"></div>
}
```

---

## Preloading Strategy

```typescript
// Custom preloading — only preload routes marked with data.preload
@Injectable({ providedIn: 'root' })
export class SelectivePreloadingStrategy implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    return route.data?.['preload'] ? load() : EMPTY;
  }
}

// Registration
provideRouter(APP_ROUTES, withPreloading(SelectivePreloadingStrategy))

// Route configuration
{ path: 'dashboard', loadChildren: ..., data: { preload: true } }
{ path: 'admin', loadChildren: ..., data: { preload: false } }
```

---

## Web Workers for Heavy Computation

```typescript
// For computation that takes > 16ms (blocks one animation frame)
// app.component.ts
const worker = new Worker(new URL('./data-processor.worker', import.meta.url));

worker.onmessage = ({ data }) => this._processedData.set(data);
worker.postMessage({ rawData: largeDataset });

// data-processor.worker.ts
addEventListener('message', ({ data }) => {
  const result = expensiveComputation(data.rawData);
  postMessage(result);
});
```
