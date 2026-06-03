// ============================================================
// TOPIC 13: RxJS Operators — Transformation, Flattening, Combination
// ------------------------------------------------------------
// RxJS = Reactive Extensions for JavaScript.
// Operators = Observable pipeline-la data transform pannuvom.
//
// Concepts:
//  1. map / filter / tap        — basic transformation
//  2. debounceTime + distinctUntilChanged + switchMap — search pattern
//  3. switchMap vs mergeMap vs concatMap vs exhaustMap — flattening
//  4. combineLatest             — multiple streams → one
//  5. forkJoin                  — parallel requests, wait all
// ============================================================

import {
  Component, inject, OnInit, OnDestroy,
  signal, computed
} from '@angular/core';
import { CommonModule }    from '@angular/common';
import { FormsModule }     from '@angular/forms';
import {
  Subject, BehaviorSubject, combineLatest, forkJoin, of
} from 'rxjs';
import {
  debounceTime, distinctUntilChanged, switchMap,
  map, filter, tap, takeUntil, delay
} from 'rxjs/operators';
import { RxjsDemoService, SearchResult } from './services/rxjs-demo.service';

@Component({
  selector:   'app-topic13',
  standalone:  true,
  imports:    [CommonModule, FormsModule],
  template: `
    <div class="box">
      <h2>Topic 13: RxJS Operators</h2>
      <p class="subtitle">
        Observable pipeline — data transform, filter, combine pannuvom!
      </p>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 1: map / filter / tap
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ map / filter / tap — Basic Transformation</h3>
        <pre class="code">{{ basicOpsCode }}</pre>

        <div class="demo-row">
          <label class="field-label">Number:</label>
          <input type="number" [(ngModel)]="pipelineInput"
                 class="input-sm" (ngModelChange)="runPipeline($event)" />
        </div>

        <div class="pipeline-viz" *ngIf="pipelineInput !== null">
          <div class="pipe-step">
            <span class="step-label">Input</span>
            <span class="step-val">{{ pipelineInput }}</span>
          </div>
          <span class="arrow">→ map(x*2) →</span>
          <div class="pipe-step">
            <span class="step-label">After map</span>
            <span class="step-val">{{ afterMap() }}</span>
          </div>
          <span class="arrow">→ filter(&gt;10) →</span>
          <div class="pipe-step" [class.filtered]="afterFilter() === null">
            <span class="step-label">After filter</span>
            <span class="step-val">{{ afterFilter() !== null ? afterFilter() : '🚫 filtered out' }}</span>
          </div>
        </div>
        <p class="note">
          <strong>tap()</strong> — side effects pannum (console.log, loading state), stream-a change panna mattathu.
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 2: Live Search — debounceTime + distinctUntilChanged + switchMap
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ Search Pattern — debounceTime + distinctUntilChanged + switchMap</h3>
        <pre class="code">{{ searchCode }}</pre>

        <div class="search-box-wrap">
          <input
            [ngModel]="searchQuery()"
            (ngModelChange)="onSearch($event)"
            placeholder="Type to search (Angular, React, TypeScript...)"
            class="search-input" />
          <span *ngIf="searching()" class="search-spinner">⏳</span>
        </div>

        <div class="search-stats" *ngIf="searchQuery()">
          Typed: <strong>"{{ searchQuery() }}"</strong>
          | API called: <strong>{{ apiCallCount() }} times</strong>
          (debounce saves unnecessary calls!)
        </div>

        <div class="search-results">
          <div *ngIf="!searching() && searchResults().length === 0 && searchQuery()" class="no-results">
            No results for "{{ searchQuery() }}"
          </div>
          <div *ngFor="let r of searchResults()" class="result-row">
            <span class="result-name">{{ r.name }}</span>
            <span class="result-cat">{{ r.category }}</span>
          </div>
        </div>

        <div class="operator-pills">
          <span class="pill blue">debounceTime(400ms)</span>
          <span class="arrow-sm">→</span>
          <span class="pill purple">distinctUntilChanged()</span>
          <span class="arrow-sm">→</span>
          <span class="pill green">switchMap(search$)</span>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 3: Flattening operators comparison
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ Flattening Operators — switchMap vs mergeMap vs concatMap vs exhaustMap</h3>
        <pre class="code">{{ flattenCode }}</pre>

        <table class="compare-table">
          <tr>
            <th>Operator</th>
            <th>New request comes?</th>
            <th>Behaviour</th>
            <th>Use Case</th>
          </tr>
          <tr *ngFor="let r of flattenRows" [class]="r.cls">
            <td><code>{{ r.op }}</code></td>
            <td>{{ r.onNew }}</td>
            <td>{{ r.behaviour }}</td>
            <td class="use-td">{{ r.use }}</td>
          </tr>
        </table>

        <!-- switchMap cancel demo -->
        <div class="cancel-demo">
          <div class="cancel-title">switchMap cancel demo:</div>
          <div class="demo-row">
            <button class="btn blue sm" (click)="fireSwitch('A')">Fire A</button>
            <button class="btn blue sm" (click)="fireSwitch('B')">Fire B</button>
            <button class="btn blue sm" (click)="fireSwitch('C')">Fire C</button>
          </div>
          <div class="cancel-log">
            <div *ngFor="let l of switchLog()" class="cancel-row"
                 [class.cancelled]="l.includes('CANCELLED')"
                 [class.completed]="l.includes('✅')">
              {{ l }}
            </div>
            <p *ngIf="switchLog().length === 0" class="ev-empty">
              Buttons click pannu — rapid click panna previous request cancel aagum!
            </p>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 4: combineLatest
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ combineLatest — Multiple streams → one combined value</h3>
        <pre class="code">{{ combineCode }}</pre>

        <div class="combine-demo">
          <div class="slider-row">
            <label>Price: ₹{{ price() }}</label>
            <input type="range" min="100" max="5000" step="100"
                   [ngModel]="price()" (ngModelChange)="price.set($event)" />
          </div>
          <div class="slider-row">
            <label>Qty: {{ qty() }}</label>
            <input type="range" min="1" max="20"
                   [ngModel]="qty()" (ngModelChange)="qty.set($event)" />
          </div>
          <div class="slider-row">
            <label>Discount: {{ discount() }}%</label>
            <input type="range" min="0" max="50" step="5"
                   [ngModel]="discount()" (ngModelChange)="discount.set($event)" />
          </div>

          <div class="combine-result">
            <div class="result-line">
              Subtotal: ₹{{ price() }} × {{ qty() }} = <strong>₹{{ subtotal() }}</strong>
            </div>
            <div class="result-line">
              Discount: {{ discount() }}% = <strong class="red-txt">−₹{{ discountAmt() }}</strong>
            </div>
            <div class="result-final">
              Total: <strong>₹{{ total() }}</strong>
            </div>
          </div>
        </div>

        <p class="note">
          combineLatest — ANY ONE stream change panna, immediately new combined value emit! Form validation, dependent dropdowns-ku perfect.
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 5: forkJoin — parallel requests
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>5️⃣ forkJoin — Parallel API calls, wait for ALL</h3>
        <pre class="code">{{ forkJoinCode }}</pre>

        <button class="btn blue" (click)="loadAllParallel()"
                [disabled]="forkState() === 'loading'">
          {{ forkState() === 'loading' ? 'Loading 3 APIs... ⏳' : 'Load All (forkJoin)' }}
        </button>

        <div *ngIf="forkState() === 'loading'" class="fork-loading">
          <div class="fork-api" [class.done]="forkProgress().user">
            {{ forkProgress().user ? '✅' : '⏳' }} User API (600ms)
          </div>
          <div class="fork-api" [class.done]="forkProgress().posts">
            {{ forkProgress().posts ? '✅' : '⏳' }} Posts API (900ms)
          </div>
          <div class="fork-api" [class.done]="forkProgress().settings">
            {{ forkProgress().settings ? '✅' : '⏳' }} Settings API (400ms)
          </div>
          <div class="fork-note">All 3 run in parallel — waits for slowest (900ms)</div>
        </div>

        <div *ngIf="forkState() === 'success'" class="state-box success">
          <div class="fork-result">
            <strong>User:</strong> {{ forkResult().user?.name }} ({{ forkResult().user?.role }})<br/>
            <strong>Posts:</strong> {{ forkResult().posts?.join(', ') }}<br/>
            <strong>Settings:</strong> theme={{ forkResult().settings?.theme }}, lang={{ forkResult().settings?.lang }}
          </div>
          <p class="note">
            All 3 APIs ran in parallel — total time = slowest API time (900ms), not 600+900+400=1900ms!
          </p>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           Quick Reference
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>📋 RxJS Operators — Quick Reference</h3>
        <table class="ref-table">
          <tr><th>Category</th><th>Operator</th><th>What it does</th></tr>
          <tr *ngFor="let r of quickRef" [class.cat-row]="r.isCat">
            <td>{{ r.cat }}</td>
            <td><code>{{ r.op }}</code></td>
            <td>{{ r.desc }}</td>
          </tr>
        </table>
      </section>

    </div>
  `,
  styles: [`
    .box        { font-family:Arial,sans-serif; padding:20px; max-width:820px; margin:auto; }
    h2          { color:#3f51b5; margin-bottom:4px; }
    h3          { color:#e65100; margin-bottom:10px; font-size:15px; }
    .subtitle   { color:#757575; font-size:13px; margin-bottom:16px; }
    .card       { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                  padding:16px; margin-bottom:16px; }
    pre.code    { background:#263238; color:#cfd8dc; padding:12px; border-radius:6px;
                  font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:0 0 12px; }
    code        { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note       { font-size:12px; color:#757575; margin:6px 0; }

    .demo-row   { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:10px; }
    .btn        { padding:7px 14px; border:none; border-radius:5px; cursor:pointer;
                  font-size:13px; color:white; }
    .btn.blue   { background:#3f51b5; }
    .btn.sm     { font-size:12px; padding:5px 10px; }
    .btn:disabled { opacity:0.4; cursor:not-allowed; }
    .input-sm   { width:80px; padding:6px 8px; border:1px solid #ccc;
                  border-radius:5px; font-size:13px; }
    .field-label{ font-size:13px; color:#555; }

    /* Pipeline viz */
    .pipeline-viz { display:flex; align-items:center; gap:8px; flex-wrap:wrap;
                    margin:10px 0; padding:10px; background:#eceff1; border-radius:6px; }
    .pipe-step  { background:white; border:2px solid #3f51b5; border-radius:6px;
                  padding:8px 12px; text-align:center; min-width:80px; }
    .pipe-step.filtered { border-color:#e53935; }
    .step-label { display:block; font-size:10px; color:#757575; margin-bottom:2px; }
    .step-val   { display:block; font-size:16px; font-weight:bold; color:#3f51b5; }
    .pipe-step.filtered .step-val { color:#e53935; }
    .arrow      { color:#555; font-size:11px; white-space:nowrap; }

    /* Search */
    .search-box-wrap { position:relative; display:flex; align-items:center; gap:8px; margin-bottom:8px; }
    .search-input { flex:1; padding:10px 14px; border:2px solid #3f51b5; border-radius:24px;
                    font-size:14px; outline:none; }
    .search-spinner { font-size:18px; }
    .search-stats { font-size:12px; color:#555; margin-bottom:8px; }
    .search-results { min-height:40px; }
    .result-row { display:flex; gap:12px; padding:6px 10px; border-bottom:1px solid #e0e0e0;
                  align-items:center; }
    .result-name { font-weight:bold; font-size:13px; flex:1; }
    .result-cat { background:#e8eaf6; color:#3f51b5; padding:2px 8px;
                  border-radius:10px; font-size:11px; }
    .no-results { color:#757575; font-style:italic; font-size:13px; padding:8px 0; }
    .operator-pills { display:flex; align-items:center; gap:6px; margin-top:10px; flex-wrap:wrap; }
    .pill       { padding:4px 10px; border-radius:12px; font-size:11px; color:white; font-weight:bold; }
    .pill.blue  { background:#1565c0; }
    .pill.purple{ background:#6a1b9a; }
    .pill.green { background:#2e7d32; }
    .arrow-sm   { color:#555; font-size:14px; }

    /* Compare table */
    .compare-table { width:100%; border-collapse:collapse; font-size:12px; margin-bottom:10px; }
    .compare-table th { background:#37474f; color:white; padding:8px; text-align:left; }
    .compare-table td { padding:7px 8px; border-bottom:1px solid #eee; }
    .use-td     { color:#555; font-style:italic; }
    .row-switch td  { background:#e3f2fd; }
    .row-merge  td  { background:#fce4ec; }
    .row-concat td  { background:#f3e5f5; }
    .row-exhaust td { background:#e8f5e9; }

    /* Cancel demo */
    .cancel-demo  { background:#eceff1; border-radius:6px; padding:10px; margin-top:8px; }
    .cancel-title { font-size:12px; font-weight:bold; color:#37474f; margin-bottom:6px; }
    .cancel-log   { background:#1e272e; border-radius:5px; padding:8px; min-height:50px; }
    .cancel-row   { font-family:monospace; font-size:11px; padding:2px 0;
                    color:#90a4ae; border-bottom:1px solid #2d3436; }
    .cancel-row.cancelled { color:#ef9a9a; text-decoration:line-through; }
    .cancel-row.completed { color:#a5d6a7; }
    .ev-empty   { color:#546e7a; font-size:11px; font-style:italic; margin:4px 0; }

    /* combineLatest */
    .combine-demo { background:#eceff1; border-radius:6px; padding:12px; }
    .slider-row   { display:flex; align-items:center; gap:10px; margin-bottom:8px; }
    .slider-row label { min-width:120px; font-size:13px; color:#333; }
    .slider-row input { flex:1; }
    .combine-result { background:white; border-radius:6px; padding:12px;
                      margin-top:8px; border:1px solid #b0bec5; }
    .result-line  { font-size:13px; margin-bottom:4px; color:#333; }
    .result-final { font-size:16px; margin-top:8px; color:#1b5e20; border-top:1px solid #eee;
                    padding-top:8px; }
    .red-txt      { color:#c62828; }

    /* forkJoin */
    .fork-loading { background:#e3f2fd; border-radius:6px; padding:10px; margin-top:8px; }
    .fork-api     { padding:4px 0; font-size:13px; color:#1565c0; }
    .fork-api.done{ color:#2e7d32; }
    .fork-note    { font-size:11px; color:#1565c0; margin-top:6px; font-style:italic; }
    .state-box    { border-radius:6px; padding:12px; margin-top:8px; font-size:13px; }
    .state-box.success { background:#e8f5e9; color:#1b5e20; }
    .fork-result  { line-height:1.8; }

    /* Ref table */
    .ref-table    { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:6px 10px; border-bottom:1px solid #eee; }
    .cat-row td   { background:#f5f5f5; font-weight:bold; color:#444; }
  `]
})
export class Topic13Component implements OnInit, OnDestroy {

  private svc      = inject(RxjsDemoService);
  private destroy$ = new Subject<void>();

  // ── 1. Pipeline demo ──────────────────────────────────────
  pipelineInput: number = 3;
  afterMap    = signal<number>(6);
  afterFilter = signal<number | null>(6);

  runPipeline(val: number): void {
    const mapped = val * 2;
    this.afterMap.set(mapped);
    this.afterFilter.set(mapped > 10 ? mapped : null);
  }

  // ── 2. Search demo ────────────────────────────────────────
  private search$ = new Subject<string>();
  searchQuery   = signal('');
  searching     = signal(false);
  searchResults = signal<SearchResult[]>([]);
  apiCallCount  = signal(0);

  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.search$.next(query);
  }

  // ── 3. switchMap cancel demo ──────────────────────────────
  private switchInput$ = new Subject<string>();
  switchLog = signal<string[]>([]);

  fireSwitch(label: string): void {
    const time = new Date().toLocaleTimeString('en-IN', { hour12: false });
    this.switchLog.update(l => [`[${time}] Fired "${label}" — previous CANCELLED`, ...l].slice(0, 8));
    this.switchInput$.next(label);
  }

  // ── 4. combineLatest — computed signals ───────────────────
  price    = signal(1000);
  qty      = signal(2);
  discount = signal(10);

  subtotal    = computed(() => this.price() * this.qty());
  discountAmt = computed(() => Math.round(this.subtotal() * this.discount() / 100));
  total       = computed(() => this.subtotal() - this.discountAmt());

  // ── 5. forkJoin demo ──────────────────────────────────────
  forkState    = signal<'idle' | 'loading' | 'success'>('idle');
  forkProgress = signal({ user: false, posts: false, settings: false });
  forkResult   = signal<any>({});

  loadAllParallel(): void {
    this.forkState.set('loading');
    this.forkProgress.set({ user: false, posts: false, settings: false });

    // Show individual completions for educational purpose
    setTimeout(() => this.forkProgress.update(p => ({ ...p, settings: true })), 420);
    setTimeout(() => this.forkProgress.update(p => ({ ...p, user: true })),     620);
    setTimeout(() => this.forkProgress.update(p => ({ ...p, posts: true })),    920);

    forkJoin({
      user:     this.svc.fetchUser(42),
      posts:    this.svc.fetchUserPosts(42),
      settings: this.svc.fetchSettings(),
    }).pipe(takeUntil(this.destroy$)).subscribe(result => {
      this.forkResult.set(result);
      this.forkState.set('success');
    });
  }

  ngOnInit(): void {
    // Search pipeline
    this.search$.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      tap(() => { this.searching.set(true); this.apiCallCount.update(n => n + 1); }),
      switchMap(q => q.trim() ? this.svc.search(q) : of([] as SearchResult[])),
      tap(() => this.searching.set(false)),
      takeUntil(this.destroy$)
    ).subscribe(results => this.searchResults.set(results));

    // switchMap cancel stream (shows cancellation in log)
    this.switchInput$.pipe(
      switchMap(label => {
        const time = new Date().toLocaleTimeString('en-IN', { hour12: false });
        return this.svc.slowSearch(label, 1000).pipe(
          map(r => ({ label, result: r[0], time }))
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(({ label, result, time }) => {
      this.switchLog.update(l =>
        [`[${time}] ✅ "${label}" completed: ${result}`, ...l].slice(0, 8)
      );
    });

    console.log('%c Topic13: RxJS Operators loaded!', 'color:#1b5e20;font-weight:bold');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Code strings ─────────────────────────────────────────

  basicOpsCode = `import { of } from 'rxjs';
import { map, filter, tap } from 'rxjs/operators';

of(1, 2, 3, 4, 5, 6).pipe(
  tap(x  => console.log('Before map:', x)),  // side-effect, no change
  map(x  => x * 2),                          // 2,4,6,8,10,12
  filter(x => x > 10),                       // 12 only
  tap(x  => console.log('Final:', x))
).subscribe(console.log);  // 12`;

  searchCode = `// Search box — 3 operators chain panni API calls minimize!
private search$ = new Subject<string>();

ngOnInit() {
  this.search$.pipe(
    debounceTime(400),          // 400ms type panna wait, then emit
    distinctUntilChanged(),      // same value again → skip!
    tap(() => this.loading.set(true)),
    switchMap(q =>               // new value vantha → prev cancel, new start!
      q ? this.svc.search(q) : of([])
    ),
    tap(() => this.loading.set(false)),
    takeUntil(this.destroy$)
  ).subscribe(results => this.results.set(results));
}

onKeyUp(query: string) {
  this.search$.next(query);  // every keystroke emit
}`;

  flattenCode = `// Flattening = Observable<Observable<T>> → Observable<T>
// i.e., inner Observable-a outer-la project panrom

// switchMap — new request vantha, PREVIOUS CANCEL!
click$.pipe(switchMap(id => this.http.get('/api/' + id)))

// mergeMap — ALL requests run in parallel, order not guaranteed
click$.pipe(mergeMap(id => this.http.get('/api/' + id)))

// concatMap — QUEUE: one complete aana next start, order preserved
click$.pipe(concatMap(id => this.http.get('/api/' + id)))

// exhaustMap — ongoing request irundha NEW REQUEST IGNORE!
click$.pipe(exhaustMap(id => this.http.get('/api/' + id)))`;

  combineCode = `// combineLatest — ANY stream emit panna, combined value!
import { combineLatest } from 'rxjs';

const price$    = new BehaviorSubject(1000);
const qty$      = new BehaviorSubject(2);
const discount$ = new BehaviorSubject(10);

combineLatest([price$, qty$, discount$]).pipe(
  map(([price, qty, disc]) => ({
    subtotal: price * qty,
    total:    price * qty * (1 - disc / 100)
  }))
).subscribe(({ total }) => this.total.set(total));

// Angular Signals-la → computed() same behaviour!
total = computed(() => this.price() * this.qty() * (1 - this.discount()/100));`;

  forkJoinCode = `// forkJoin — ALL Observables parallel run, ALL complete aana emit!
// Like Promise.all() for Observables

forkJoin({
  user:     this.svc.fetchUser(1),      // 600ms
  posts:    this.svc.fetchPosts(1),     // 900ms
  settings: this.svc.fetchSettings(),   // 400ms
}).subscribe(({ user, posts, settings }) => {
  // Only here — all 3 complete aana! (~900ms total, not 1900ms)
  this.data.set({ user, posts, settings });
});

// ⚠️ forkJoin caveat: if ANY observable errors → whole forkJoin fails!
// Use catchError on each inner observable to handle individually.`;

  flattenRows = [
    { op: 'switchMap',  onNew: 'Cancel prev, start new', behaviour: 'Latest only',        use: 'Search, autocomplete, route navigation',    cls: 'row-switch'   },
    { op: 'mergeMap',   onNew: 'Run both parallel',       behaviour: 'All results (unordered)', use: 'Parallel independent requests',         cls: 'row-merge'    },
    { op: 'concatMap',  onNew: 'Queue — wait for prev',   behaviour: 'Ordered sequential', use: 'Upload queue, ordered operations',          cls: 'row-concat'   },
    { op: 'exhaustMap', onNew: 'Ignore new request',      behaviour: 'First wins',         use: 'Login button, prevent double-submit',       cls: 'row-exhaust'  },
  ];

  quickRef = [
    { cat: 'Transform',    op: 'map(fn)',                  desc: 'Each value transform pannuvom',                isCat: false },
    { cat: '',             op: 'filter(fn)',               desc: 'Condition pass aana values only',              isCat: false },
    { cat: '',             op: 'tap(fn)',                  desc: 'Side effect (log, loading) — stream unchanged', isCat: false },
    { cat: '',             op: 'pluck("key")',             desc: 'Object-la specific key extract',               isCat: false },
    { cat: 'Time',         op: 'debounceTime(ms)',         desc: 'Last emit + wait ms — then emit',              isCat: false },
    { cat: '',             op: 'distinctUntilChanged()',   desc: 'Same value repeat → skip',                     isCat: false },
    { cat: '',             op: 'throttleTime(ms)',         desc: 'Max 1 emit per ms window',                     isCat: false },
    { cat: 'Flatten',      op: 'switchMap(fn)',            desc: 'New value → cancel prev inner, new start',     isCat: false },
    { cat: '',             op: 'mergeMap(fn)',             desc: 'All inner observables concurrent',             isCat: false },
    { cat: '',             op: 'concatMap(fn)',            desc: 'Sequential, ordered queue',                    isCat: false },
    { cat: '',             op: 'exhaustMap(fn)',           desc: 'Busy → ignore new requests',                   isCat: false },
    { cat: 'Combine',      op: 'combineLatest([a$,b$])',  desc: 'Any stream emit → combined value',             isCat: false },
    { cat: '',             op: 'forkJoin({a$,b$})',       desc: 'All complete → one combined emit',             isCat: false },
    { cat: '',             op: 'zip([a$,b$])',            desc: 'Pair nth values from each stream',             isCat: false },
    { cat: 'Lifecycle',    op: 'take(n)',                  desc: 'First n values, then complete',                isCat: false },
    { cat: '',             op: 'takeUntil(signal$)',       desc: 'Complete when signal$ emits',                  isCat: false },
    { cat: '',             op: 'retry(n)',                 desc: 'Error → retry n times',                        isCat: false },
    { cat: '',             op: 'catchError(fn)',           desc: 'Error catch → fallback observable',            isCat: false },
  ];
}
