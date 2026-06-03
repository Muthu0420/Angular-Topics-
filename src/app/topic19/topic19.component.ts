// ============================================================
// TOPIC 19: Angular Signals — Complete Deep Dive
// ------------------------------------------------------------
// Angular 16+ introduce aana reactivity system.
// Zone.js-ku alternative — fine-grained, explicit, fast!
//
// Concepts:
//  1. signal()         — writable reactive state
//  2. computed()       — derived state, auto-tracks
//  3. effect()         — side effects on change
//  4. input() / model()— signal-based component APIs
//  5. toSignal()       — Observable → Signal
//  6. toObservable()   — Signal → Observable
//  7. linkedSignal()   — reset-on-source-change (Angular 19)
// ============================================================

import {
  Component, signal, computed, effect,
  OnInit, OnDestroy, inject, Injector,
  runInInjectionContext
} from '@angular/core';
import { CommonModule }   from '@angular/common';
import { FormsModule }    from '@angular/forms';
import { HttpClient }     from '@angular/common/http';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { interval, Subject }      from 'rxjs';
import { map, takeUntil, debounceTime } from 'rxjs/operators';
import { SignalChildComponent }   from './signal-child.component';

@Component({
  selector:   'app-topic19',
  standalone:  true,
  imports:    [CommonModule, FormsModule, SignalChildComponent],
  template: `
    <div class="box">
      <h2>Topic 19: Angular Signals</h2>
      <p class="subtitle">
        Fine-grained reactivity — signal(), computed(), effect() — Zone.js-ku alternative!
      </p>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 1: signal() — basics
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ signal() — Writable Reactive State</h3>
        <pre class="code">{{ signalCode }}</pre>

        <div class="demo-grid">
          <!-- Counter -->
          <div class="demo-box">
            <div class="demo-label">Counter (number signal)</div>
            <div class="big-val">{{ counter() }}</div>
            <div class="btn-row">
              <button class="btn gray sm" (click)="decrement()">−</button>
              <button class="btn gray sm" (click)="counter.set(0)">Reset</button>
              <button class="btn blue sm" (click)="increment()">+</button>
            </div>
          </div>

          <!-- Object signal with update -->
          <div class="demo-box">
            <div class="demo-label">User (object signal)</div>
            <div class="obj-display">
              <div>Name: <strong>{{ user().name }}</strong></div>
              <div>Score: <strong>{{ user().score }}</strong></div>
            </div>
            <div class="btn-row">
              <button class="btn blue sm" (click)="addScore()">+10 Score</button>
              <button class="btn orange sm" (click)="resetUser()">Reset User</button>
            </div>
          </div>

          <!-- Array signal -->
          <div class="demo-box">
            <div class="demo-label">Tags (array signal)</div>
            <div class="tags-display">
              <span *ngFor="let t of tags()" class="tag">
                {{ t }} <span (click)="removeTag(t)" class="tag-x">✕</span>
              </span>
            </div>
            <div class="btn-row">
              <button class="btn blue sm" (click)="addTag()">+ Add Tag</button>
              <button class="btn gray sm" (click)="tags.set([])">Clear</button>
            </div>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 2: computed()
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ computed() — Derived Reactive State</h3>
        <pre class="code">{{ computedCode }}</pre>

        <div class="cart-demo">
          <div class="cart-row">
            <label>Price (₹):</label>
            <input type="number" [ngModel]="price()"
                   (ngModelChange)="price.set(+$event)"
                   class="num-input" min="0" />
          </div>
          <div class="cart-row">
            <label>Quantity:</label>
            <input type="number" [ngModel]="qty()"
                   (ngModelChange)="qty.set(+$event)"
                   class="num-input" min="1" max="99" />
          </div>
          <div class="cart-row">
            <label>Discount (%):</label>
            <input type="range" min="0" max="50" step="5"
                   [ngModel]="discount()"
                   (ngModelChange)="discount.set(+$event)" />
            <span class="range-val">{{ discount() }}%</span>
          </div>

          <div class="computed-chain">
            <div class="chain-step">
              <span class="cs-label">subtotal</span>
              <span class="cs-formula">price({{ price() }}) × qty({{ qty() }})</span>
              <span class="cs-val">= ₹{{ subtotal() }}</span>
            </div>
            <div class="chain-arrow">↓ computed()</div>
            <div class="chain-step">
              <span class="cs-label">discountAmt</span>
              <span class="cs-formula">subtotal × {{ discount() }}%</span>
              <span class="cs-val">= ₹{{ discountAmt() }}</span>
            </div>
            <div class="chain-arrow">↓ computed()</div>
            <div class="chain-step total-step">
              <span class="cs-label">total</span>
              <span class="cs-formula">subtotal − discountAmt</span>
              <span class="cs-val total-val">= ₹{{ total() }}</span>
            </div>
          </div>

          <p class="note">
            computed() — LAZY. Signal read panna, dependencies track.
            Dependency change panna mattum re-compute. Idhu thaan RxJS combineLatest-ku advantage!
          </p>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 3: effect()
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ effect() — Side Effects on Signal Change</h3>
        <pre class="code">{{ effectCode }}</pre>

        <div class="effect-demo">
          <div class="effect-panel">
            <div class="effect-label">effect() log (counter changes auto-log):</div>
            <div class="effect-terminal">
              <div *ngFor="let l of effectLog()" class="effect-row">{{ l }}</div>
              <div *ngIf="effectLog().length === 0" class="effect-empty">
                Counter change panna effect() fire aagum...
              </div>
            </div>
          </div>
          <div class="effect-controls">
            <div class="effect-counter">{{ counter() }}</div>
            <div class="btn-row">
              <button class="btn gray sm" (click)="decrement()">−</button>
              <button class="btn blue sm" (click)="increment()">+</button>
            </div>
            <p class="note">
              effect() idha track pannum: counter signal.<br/>
              Template-la *ngFor — effect() illama render!
            </p>
          </div>
        </div>

        <div class="effect-rules">
          <div class="rule-row">
            <span class="rule-icon ok">✅</span>
            <span>DOM manipulation, localStorage write, analytics call</span>
          </div>
          <div class="rule-row">
            <span class="rule-icon ok">✅</span>
            <span>Console log, external API notify, toast show</span>
          </div>
          <div class="rule-row">
            <span class="rule-icon bad">❌</span>
            <span>Derived values — computed() use pannum (effect-la signal write panna avoid)</span>
          </div>
          <div class="rule-row">
            <span class="rule-icon bad">❌</span>
            <span>effect() result-a template-la use panna — computed() use pannum</span>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 4: input() + model()
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ input() + model() — Signal Component APIs</h3>
        <pre class="code">{{ inputModelCode }}</pre>

        <div class="parent-controls">
          <label class="control-label">
            Parent label:
            <input [(ngModel)]="childLabel" class="inline-input" />
          </label>
          <label class="control-label">
            Multiplier: {{ childMultiplier() }}
            <input type="range" min="1" max="5"
                   [ngModel]="childMultiplier()"
                   (ngModelChange)="childMultiplier.set(+$event)" class="range-sm" />
          </label>
          <label class="control-label">
            Parent rating: <strong>{{ sharedRating() }}</strong>
            (child star click panna idha update aagum! — model())
          </label>
        </div>

        <app-signal-child
          [label]="childLabel"
          [multiplier]="childMultiplier()"
          [(rating)]="sharedRating">
        </app-signal-child>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 5: toSignal() + toObservable()
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>5️⃣ toSignal() / toObservable() — Signal ↔ Observable Bridge</h3>
        <pre class="code">{{ interopCode }}</pre>

        <div class="interop-demo">
          <!-- toSignal — Observable to Signal -->
          <div class="interop-box">
            <div class="ib-title">toSignal() — interval Observable → Signal</div>
            <div class="ib-val">{{ timerSig() }}</div>
            <div class="ib-note">No async pipe! No subscribe! Signal auto-update.</div>
          </div>

          <!-- toObservable — Signal to Observable (debounce demo) -->
          <div class="interop-box">
            <div class="ib-title">toObservable() — Signal → debounced Observable</div>
            <input [(ngModel)]="searchTerm"
                   (ngModelChange)="searchSignal.set($event)"
                   class="search-input" placeholder="Type to search..." />
            <div class="ib-val sm">Debounced: "{{ debouncedSearch() }}"</div>
            <div class="ib-note">searchSignal → toObservable() → debounceTime(500) → toSignal()</div>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 6: linkedSignal (Angular 19)
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>6️⃣ linkedSignal() — Source change panna auto-reset (Angular 19)</h3>
        <pre class="code">{{ linkedSignalCode }}</pre>

        <div class="linked-demo">
          <div class="linked-label">Category:</div>
          <div class="btn-row">
            <button *ngFor="let c of categories"
                    class="btn sm" [class.blue]="selectedCategory() === c"
                    [class.gray]="selectedCategory() !== c"
                    (click)="selectedCategory.set(c)">{{ c }}</button>
          </div>

          <div class="linked-label" style="margin-top:10px">
            Items in "{{ selectedCategory() }}":
          </div>
          <div class="btn-row">
            <button *ngFor="let item of categoryItems()[selectedCategory()]"
                    class="btn sm" [class.blue]="selectedItem() === item"
                    [class.gray]="selectedItem() !== item"
                    (click)="selectedItem.set(item)">{{ item }}</button>
          </div>

          <div class="linked-result">
            Selected: <strong>{{ selectedCategory() }}</strong> →
            <strong>{{ selectedItem() }}</strong>
            <span class="linked-note">
              (category change panna selectedItem auto-reset to first item!)
            </span>
          </div>
        </div>
      </section>


      <!-- Quick ref -->
      <section class="card">
        <h3>📋 Signals vs RxJS — When to use?</h3>
        <table class="ref-table">
          <tr><th>Scenario</th><th>Use Signal</th><th>Use RxJS</th></tr>
          <tr *ngFor="let r of comparison">
            <td>{{ r.scenario }}</td>
            <td class="center" [class.win]="r.signal">{{ r.signal ? '✅' : '—' }}</td>
            <td class="center" [class.win]="r.rxjs">{{ r.rxjs ? '✅' : '—' }}</td>
          </tr>
        </table>
        <p class="note">
          Real apps-la — both use pannuvom! toSignal() + toObservable() bridge-a use panni
          best of both worlds get pannuvom.
        </p>
      </section>

    </div>
  `,
  styles: [`
    .box        { font-family:Arial,sans-serif; padding:20px; max-width:800px; margin:auto; }
    h2          { color:#3f51b5; margin-bottom:4px; }
    h3          { color:#e65100; margin-bottom:10px; font-size:15px; }
    .subtitle   { color:#757575; font-size:13px; margin-bottom:16px; }
    .card       { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                  padding:16px; margin-bottom:16px; }
    pre.code    { background:#263238; color:#cfd8dc; padding:12px; border-radius:6px;
                  font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:0 0 12px; }
    code        { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note       { font-size:12px; color:#757575; margin:6px 0; }

    .btn-row    { display:flex; gap:6px; flex-wrap:wrap; margin:6px 0; }
    .btn        { padding:6px 12px; border:none; border-radius:5px; cursor:pointer;
                  font-size:13px; color:white; }
    .btn.blue   { background:#3f51b5; }
    .btn.gray   { background:#757575; }
    .btn.orange { background:#e65100; }
    .btn.sm     { font-size:12px; padding:4px 10px; }

    /* signal() demo */
    .demo-grid  { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
    .demo-box   { background:white; border:1px solid #c5cae9; border-radius:8px; padding:12px; }
    .demo-label { font-size:11px; color:#757575; margin-bottom:6px; }
    .big-val    { font-size:42px; font-weight:bold; color:#3f51b5; text-align:center;
                  line-height:1; margin:6px 0; }
    .obj-display{ font-size:13px; margin:8px 0; line-height:1.8; }
    .tags-display{ display:flex; gap:4px; flex-wrap:wrap; min-height:28px; margin:6px 0; }
    .tag        { background:#e8eaf6; color:#3f51b5; padding:2px 8px; border-radius:12px;
                  font-size:11px; display:flex; align-items:center; gap:4px; }
    .tag-x      { cursor:pointer; color:#c62828; font-size:10px; }

    /* computed() */
    .cart-demo  { }
    .cart-row   { display:flex; align-items:center; gap:10px; margin-bottom:8px; font-size:13px; }
    .cart-row label { min-width:100px; color:#333; }
    .num-input  { width:80px; padding:6px 8px; border:1px solid #b0bec5; border-radius:5px;
                  font-size:13px; }
    .range-val  { min-width:36px; font-size:13px; color:#3f51b5; font-weight:bold; }
    .computed-chain { background:#eceff1; border-radius:8px; padding:12px; margin:8px 0; }
    .chain-step { display:flex; align-items:center; gap:10px; padding:6px 10px;
                  background:white; border-radius:5px; margin:2px 0; flex-wrap:wrap; }
    .cs-label   { font-size:12px; font-weight:bold; color:#3f51b5; min-width:90px; }
    .cs-formula { font-size:11px; color:#546e7a; flex:1; font-family:monospace; }
    .cs-val     { font-size:13px; font-weight:bold; color:#2e7d32; }
    .chain-arrow{ text-align:center; color:#90a4ae; font-size:11px; padding:1px 12px; }
    .total-step { border:2px solid #43a047; background:#e8f5e9; }
    .total-val  { font-size:16px; color:#1b5e20; }

    /* effect() */
    .effect-demo { display:grid; grid-template-columns:1fr 200px; gap:10px; margin-bottom:10px; }
    .effect-panel{ }
    .effect-label{ font-size:12px; color:#555; margin-bottom:6px; }
    .effect-terminal { background:#1e272e; border-radius:6px; padding:8px;
                       min-height:80px; max-height:140px; overflow-y:auto; }
    .effect-row { font-family:monospace; font-size:11px; color:#80cbc4;
                  padding:2px 0; border-bottom:1px solid #2d3436; }
    .effect-empty{ font-size:11px; color:#546e7a; font-style:italic; }
    .effect-controls { display:flex; flex-direction:column; align-items:center; gap:8px;
                       background:white; border-radius:8px; padding:12px; border:1px solid #e0e0e0; }
    .effect-counter { font-size:44px; font-weight:bold; color:#3f51b5; line-height:1; }
    .effect-rules { }
    .rule-row   { display:flex; align-items:flex-start; gap:8px; margin-bottom:4px;
                  font-size:12px; color:#333; }
    .rule-icon  { font-size:13px; flex-shrink:0; }

    /* input/model */
    .parent-controls { background:#e8eaf6; border-radius:8px; padding:12px; margin-bottom:8px; }
    .control-label  { display:flex; align-items:center; gap:8px; font-size:13px;
                      margin-bottom:8px; flex-wrap:wrap; }
    .inline-input   { padding:4px 8px; border:1px solid #b0bec5; border-radius:4px; font-size:13px; }
    .range-sm       { width:120px; }

    /* toSignal / toObservable */
    .interop-demo { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
    .interop-box  { background:white; border:1px solid #b0bec5; border-radius:8px; padding:12px; }
    .ib-title     { font-size:11px; color:#546e7a; margin-bottom:8px; font-weight:bold; }
    .ib-val       { font-size:36px; font-weight:bold; color:#3f51b5; text-align:center;
                    margin:8px 0; }
    .ib-val.sm    { font-size:16px; }
    .ib-note      { font-size:10px; color:#9e9e9e; font-style:italic; }
    .search-input { width:100%; padding:8px; border:1px solid #b0bec5;
                    border-radius:5px; font-size:13px; box-sizing:border-box; margin-bottom:6px; }

    /* linkedSignal */
    .linked-demo { background:#eceff1; border-radius:8px; padding:12px; }
    .linked-label { font-size:12px; color:#555; margin-bottom:6px; font-weight:bold; }
    .linked-result { margin-top:10px; font-size:13px; background:white;
                     padding:8px 12px; border-radius:6px; }
    .linked-note  { font-size:11px; color:#757575; display:block; margin-top:4px; }

    /* ref table */
    .ref-table  { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:7px 10px; border-bottom:1px solid #eee; }
    .center     { text-align:center; }
    .win        { color:#1b5e20; font-weight:bold; }
  `]
})
export class Topic19Component implements OnInit, OnDestroy {

  private injector = inject(Injector);
  private destroy$ = new Subject<void>();

  // ── 1. signal() demos ─────────────────────────────────────
  counter = signal(0);

  user = signal({ name: 'Karthik', score: 0 });

  tags    = signal<string[]>(['Angular', 'RxJS']);
  private tagCounter = 3;
  decrement(): void { this.counter.update(n => n - 1); }
  increment(): void { this.counter.update(n => n + 1); }
  addScore():  void { this.user.update(u => ({ ...u, score: u.score + 10 })); }
  resetUser(): void { this.user.set({ name: 'Karthik', score: 0 }); }
  addTag(): void { this.tags.update(t => [...t, `Tag${this.tagCounter++}`]); }
  removeTag(tag: string): void { this.tags.update(t => t.filter(x => x !== tag)); }

  // ── 2. computed() — cart ──────────────────────────────────
  price    = signal(500);
  qty      = signal(2);
  discount = signal(10);

  subtotal    = computed(() => this.price() * this.qty());
  discountAmt = computed(() => Math.round(this.subtotal() * this.discount() / 100));
  total       = computed(() => this.subtotal() - this.discountAmt());

  // ── 3. effect() ───────────────────────────────────────────
  effectLog = signal<string[]>([]);

  // Field initializer — injection context available here
  private counterLogger = effect(() => {
    const val  = this.counter();
    const time = new Date().toLocaleTimeString('en-IN', { hour12: false });
    this.effectLog.update(l =>
      [`[${time}] effect fired — counter = ${val}`, ...l].slice(0, 6)
    );
  });

  // ── 4. input() + model() ──────────────────────────────────
  childLabel      = 'Angular Signals';
  childMultiplier = signal(2);
  sharedRating    = signal(3);

  // ── 5. toSignal / toObservable ────────────────────────────
  // interval Observable → Signal (no subscribe/async pipe needed!)
  timerSig = toSignal(
    interval(1000).pipe(map(n => n + 1)),
    { initialValue: 0 }
  );

  searchTerm   = '';
  searchSignal = signal('');

  // Signal → Observable → debounce → back to Signal
  debouncedSearch = toSignal(
    toObservable(this.searchSignal).pipe(
      debounceTime(500)
    ),
    { initialValue: '' }
  );

  // ── 6. linkedSignal simulation ────────────────────────────
  categories = ['Frontend', 'Backend', 'DevOps'];
  categoryItems = signal<Record<string, string[]>>({
    Frontend: ['Angular', 'React', 'Vue'],
    Backend:  ['Node.js', 'Django', 'Spring'],
    DevOps:   ['Docker', 'K8s', 'CI/CD'],
  });

  selectedCategory = signal('Frontend');
  selectedItem     = signal('Angular');

  // linkedSignal simulation — category change panna item auto-reset
  // (Angular 19 linkedSignal() idhu thaan pannum)
  private catEffect = effect(() => {
    const cat  = this.selectedCategory();
    const items = this.categoryItems()[cat] ?? [];
    this.selectedItem.set(items[0] ?? '');
  });

  ngOnInit(): void {
    console.log('%c Topic19: Signals loaded!', 'color:#1b5e20;font-weight:bold');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Code strings ─────────────────────────────────────────

  signalCode = `import { signal } from '@angular/core';

// Create — initial value pass pannuvom
count = signal(0);
name  = signal('Karthik');
user  = signal({ name: 'K', score: 0 });
tags  = signal<string[]>([]);

// Read — function call panna maadiri!
count()        // → 0
name()         // → 'Karthik'
user().score   // → 0

// Write — 3 ways:
count.set(5)                       // direct set
count.update(n => n + 1)          // current value use panni update
user.update(u => ({ ...u, score: u.score + 10 }))  // object spread

// Template-la — signal() call pannum, auto subscribe!
// {{ count() }}  →  Zone.js thevai illai, fine-grained update`;

  computedCode = `import { computed } from '@angular/core';

price    = signal(500);
qty      = signal(2);
discount = signal(10);

// computed — dependency auto-track pannudu!
subtotal    = computed(() => this.price() * this.qty());
discountAmt = computed(() => this.subtotal() * this.discount() / 100);
total       = computed(() => this.subtotal() - this.discountAmt());

// Key properties:
// 1. LAZY — read panna mattum compute (not eagerly)
// 2. MEMOIZED — same dependency? cached value return
// 3. AUTO-TRACK — signal() reads inside = auto dependency!
// 4. READ-ONLY — .set() panna mudiyathu, only derived

// price change → subtotal re-compute → total re-compute (chain!)`;

  effectCode = `import { effect } from '@angular/core';

count = signal(0);

// effect() — side effects for signal changes
// Field initializer-la define — injection context available
private logEffect = effect(() => {
  const n = this.count();         // read → auto-dependency!
  console.log('count changed:', n);
  localStorage.setItem('count', String(n));  // side effect!
});

// Cleanup support
private timerEffect = effect((onCleanup) => {
  const timer = setInterval(() => ..., 1000);
  onCleanup(() => clearInterval(timer));  // re-run munn cleanup!
});

// allowSignalWrites — effect-la signal write panna (rare!)
private syncEffect = effect(() => {
  this.doubled.set(this.count() * 2);
}, { allowSignalWrites: true });

// ✅ Use effect for: localStorage, analytics, DOM, toast, logging
// ❌ Don't use for: derived values → use computed() instead`;

  inputModelCode = `// OLD way — @Input decorator
@Input() label!: string;
@Input({ required: true }) count!: number;
@Output() countChange = new EventEmitter<number>();

// NEW way — Signal APIs (Angular 17.1+)
label      = input.required<string>();   // required, no default
multiplier = input(2);                   // optional, default = 2
rating     = model(0);                   // two-way = @Input + @Output!

// computed() from inputs — reactively derived!
combined = computed(() => this.label() + ' × ' + this.multiplier());

// model() — child writes, parent receives!
increment() { this.rating.update(r => r + 1); }

// Parent template:
// <app-child
//   label="Angular"          ← string literal
//   [multiplier]="mySignal()" ← Signal binding
//   [(rating)]="parentRating" ← two-way model binding!
// />`;

  interopCode = `import { toSignal, toObservable } from '@angular/core/rxjs-interop';

// toSignal() — Observable → Signal (no subscribe/async pipe!)
timerSig = toSignal(
  interval(1000),
  { initialValue: 0 }   // required — first render-ku value
);
// Template: {{ timerSig() }}  — auto-update, no async pipe!

// toObservable() — Signal → Observable (RxJS operators use pannalam!)
searchSig = signal('');
debouncedSearch = toSignal(
  toObservable(this.searchSig).pipe(
    debounceTime(500),            // Signal → Observable → pipe → Signal!
    distinctUntilChanged()
  ),
  { initialValue: '' }
);

// HttpClient result → Signal
private http = inject(HttpClient);
todos = toSignal(
  this.http.get<Todo[]>('/api/todos'),
  { initialValue: [] }
);
// Template: *ngFor="let t of todos()"  — no subscribe!`;

  linkedSignalCode = `// linkedSignal() — Angular 19 new primitive
// Source signal change panna, linked signal auto-reset!

const options = signal(['Tamil Nadu', 'Kerala', 'Karnataka']);
// selectedOption resets to first item when options changes!
const selectedOption = linkedSignal(() => options()[0]);

// Real example: Category → Items dependent select
const categories = signal(['Frontend', 'Backend']);
const items = signal({ Frontend: ['Angular','React'], Backend: ['Node','Django'] });

const selectedCat  = signal('Frontend');
const selectedItem = linkedSignal(
  () => items()[selectedCat()][0]  // category change panna → first item auto-select!
);

// Manual override possible
selectedItem.set('React');  // user manually picks
selectedCat.set('Backend'); // → selectedItem resets to 'Node' auto!`;

  comparison = [
    { scenario: 'Component local state',            signal: true,  rxjs: false },
    { scenario: 'Derived/computed values',           signal: true,  rxjs: false },
    { scenario: 'HTTP requests',                     signal: false, rxjs: true  },
    { scenario: 'debounceTime, distinctUntilChanged',signal: false, rxjs: true  },
    { scenario: 'WebSocket / event streams',         signal: false, rxjs: true  },
    { scenario: 'Template binding (no async pipe)',  signal: true,  rxjs: false },
    { scenario: 'Complex operator chains',           signal: false, rxjs: true  },
    { scenario: 'Share state between components',    signal: true,  rxjs: true  },
    { scenario: 'Side effects (localStorage etc.)',  signal: true,  rxjs: false },
  ];
}
