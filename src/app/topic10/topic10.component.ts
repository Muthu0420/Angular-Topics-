// ============================================================
// TOPIC 10: Async Programming
// ------------------------------------------------------------
// Topic 09 la Router paarthom — ActivatedRoute observables use panninom.
// Topic 05 la async pipe paarthom — briefly.
// Ippo ASYNC deep dive — Promise, Observable, async/await!
//
// Concepts:
//  1. Promise            — create, resolve, reject, chain
//  2. async / await      — cleaner Promise syntax in Angular
//  3. Promise combinators — Promise.all, Promise.race, Promise.allSettled
//  4. Observable basics  — create, subscribe, vs Promise
//  5. Key differences    — Promise vs Observable (critical!)
//  6. Error handling      — try/catch vs catchError
// ============================================================

import {
  Component, inject, OnInit, OnDestroy, signal, computed
} from '@angular/core';
import { CommonModule, JsonPipe, SlicePipe } from '@angular/common';
import { FormsModule }         from '@angular/forms';
import { Observable, Subscription } from 'rxjs';
import { AsyncDemoService, ApiTask } from './services/async-demo.service';

// Helper type — each demo section has a state
interface DemoState {
  status:  'idle' | 'loading' | 'success' | 'error';
  data:    unknown;
  error:   string;
  timeTaken: number;
}

function emptyState(): DemoState {
  return { status: 'idle', data: null, error: '', timeTaken: 0 };
}

@Component({
  selector:   'app-topic10',
  standalone:  true,
  imports:    [CommonModule, FormsModule, JsonPipe, SlicePipe],
  template: `
    <div class="box">
      <h2>Topic 10: Async Programming</h2>

      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1: Promise basics
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ Promise — create, resolve, reject</h3>

        <pre class="code">{{ promiseBasicsCode }}</pre>

        <div class="demo-row">
          <button class="btn"      (click)="runPromise(false)">
            Run Promise ✅
          </button>
          <button class="btn danger" (click)="runPromise(true)">
            Run Promise ❌ (fail)
          </button>
          <button class="btn gray"   (click)="promiseState.set(emptyState())">
            Reset
          </button>
        </div>

        <ng-container *ngTemplateOutlet="stateTpl; context:{ $implicit: promiseState(), lbl:'Promise result' }">
        </ng-container>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 2: async / await
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ async / await — Cleaner Promise syntax</h3>

        <pre class="code">{{ asyncAwaitCode }}</pre>

        <div class="demo-row">
          <button class="btn"        (click)="runAsyncAwait(false)">Run async/await ✅</button>
          <button class="btn danger" (click)="runAsyncAwait(true)">Run async/await ❌ (fail)</button>
        </div>

        <ng-container *ngTemplateOutlet="stateTpl; context:{ $implicit: asyncState(), lbl:'async/await result' }">
        </ng-container>

        <!-- Sequential vs Parallel -->
        <div class="sub-section">
          <h4>Sequential vs Parallel await:</h4>
          <div class="compare-row">
            <div class="compare-box">
              <div class="box-title bad">❌ Sequential (slow)</div>
              <pre class="code-sm">{{ sequentialCode }}</pre>
            </div>
            <div class="compare-box">
              <div class="box-title good">✅ Parallel (fast)</div>
              <pre class="code-sm">{{ parallelCode }}</pre>
            </div>
          </div>
          <button class="btn" (click)="runParallel()">Run Promise.all ⚡</button>
          <ng-container *ngTemplateOutlet="stateTpl; context:{ $implicit: parallelState(), lbl:'Promise.all result' }">
          </ng-container>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 3: Promise combinators
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ Promise Combinators</h3>

        <div class="combinator-grid">
          <div *ngFor="let c of combinators" class="combinator-card">
            <code>{{ c.name }}</code>
            <p>{{ c.desc }}</p>
            <p class="example">{{ c.use }}</p>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 4: Observable basics
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ Observable — Subscribe, Unsubscribe, Stream</h3>

        <pre class="code">{{ observableCode }}</pre>

        <div class="demo-row">
          <button class="btn"       (click)="runObservable(false)">
            Subscribe ✅
          </button>
          <button class="btn danger"  (click)="runObservable(true)">
            Subscribe ❌ (fail)
          </button>
          <button class="btn warn"    (click)="unsubscribeObs()">
            Unsubscribe 🛑
          </button>
        </div>

        <ng-container *ngTemplateOutlet="stateTpl; context:{ $implicit: obsState(), lbl:'Observable result' }">
        </ng-container>

        <!-- Streaming demo -->
        <div class="sub-section">
          <h4>Streaming Observable — one item at a time:</h4>
          <button class="btn" (click)="startStream()"
                  [disabled]="isStreaming()">
            {{ isStreaming() ? 'Streaming...' : 'Start Stream' }}
          </button>
          <div class="stream-display">
            <div *ngFor="let item of streamedItems()"
                 class="stream-item"
                 [class.stream-new]="streamedItems().indexOf(item) === streamedItems().length - 1">
              📦 {{ item.name }}
            </div>
            <span *ngIf="streamedItems().length === 0" class="stream-empty">
              Click Start Stream to see items arrive one-by-one!
            </span>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 5: Promise vs Observable
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>5️⃣ Promise vs Observable — Key Differences</h3>

        <table class="diff-table">
          <tr>
            <th>Feature</th>
            <th>Promise</th>
            <th>Observable</th>
          </tr>
          <tr *ngFor="let row of diffRows" [class.highlight]="row.highlight">
            <td class="feature-col">{{ row.feature }}</td>
            <td class="promise-col">{{ row.promise }}</td>
            <td class="obs-col">{{ row.obs }}</td>
          </tr>
        </table>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 6: Error handling
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>6️⃣ Error Handling Patterns</h3>

        <div class="compare-row">
          <div class="compare-box">
            <div class="box-title">Promise — try/catch</div>
            <pre class="code-sm">{{ promiseErrorCode }}</pre>
          </div>
          <div class="compare-box">
            <div class="box-title">Observable — catchError</div>
            <pre class="code-sm">{{ obsErrorCode }}</pre>
          </div>
        </div>
      </section>

      <!-- Reusable state display template — ng-template + ngTemplateOutlet -->
      <ng-template #stateTpl let-state let-lbl="lbl">
        <div class="state-box"
             [class.state-idle]="state.status==='idle'"
             [class.state-loading]="state.status==='loading'"
             [class.state-success]="state.status==='success'"
             [class.state-error]="state.status==='error'">
          <ng-container [ngSwitch]="state.status">
            <span *ngSwitchCase="'idle'"    >💤 {{ lbl }}: waiting...</span>
            <span *ngSwitchCase="'loading'" >⏳ Loading...</span>
            <span *ngSwitchCase="'success'" >
              ✅ {{ lbl }} ({{ state.timeTaken }}ms):
              <strong>{{ state.data | json | slice:0:120 }}</strong>
            </span>
            <span *ngSwitchCase="'error'"   >
              ❌ Error: <strong>{{ state.error }}</strong>
            </span>
          </ng-container>
        </div>
      </ng-template>

    </div>
  `,
  styles: [`
    .box          { font-family:Arial,sans-serif; padding:20px; max-width:800px; margin:auto; }
    h2            { color:#3f51b5; margin-bottom:16px; }
    h3            { color:#e65100; margin-bottom:10px; font-size:15px; }
    h4            { color:#546e7a; font-size:13px; margin:10px 0 6px; }
    .card         { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                    padding:16px; margin-bottom:16px; }
    .sub-section  { margin-top:14px; padding-top:14px; border-top:1px dashed #e0e0e0; }
    pre.code      { background:#263238; color:#cfd8dc; padding:12px; border-radius:6px;
                    font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:0 0 12px; }
    pre.code-sm   { background:#263238; color:#cfd8dc; padding:8px; border-radius:5px;
                    font-size:10px; overflow-x:auto; white-space:pre-wrap; margin:0; }
    code          { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .demo-row     { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
    .btn          { padding:7px 14px; background:#3f51b5; color:white; border:none;
                    border-radius:5px; cursor:pointer; font-size:13px; }
    .btn.danger   { background:#e53935; }
    .btn.warn     { background:#fb8c00; }
    .btn.gray     { background:#757575; }
    .btn:disabled { opacity:0.45; cursor:not-allowed; }

    /* Compare boxes */
    .compare-row  { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px; }
    .compare-box  { border-radius:6px; overflow:hidden; border:1px solid #e0e0e0; }
    .box-title    { padding:6px 10px; font-size:11px; font-weight:bold; background:#37474f; color:white; }
    .box-title.bad  { background:#c62828; }
    .box-title.good { background:#2e7d32; }

    /* Combinator grid */
    .combinator-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .combinator-card { background:white; border:1px solid #e0e0e0; border-radius:6px; padding:10px; }
    .combinator-card code { display:block; margin-bottom:5px; font-size:12px; }
    .combinator-card p { font-size:12px; color:#555; margin:3px 0; }
    .combinator-card .example { color:#3f51b5; font-size:11px; font-style:italic; }

    /* Stream display */
    .stream-display { background:#1e272e; border-radius:6px; padding:10px; margin-top:8px;
                      min-height:50px; display:flex; flex-direction:column; gap:5px; }
    .stream-item    { background:#263238; color:#80cbc4; padding:5px 10px; border-radius:4px;
                      font-size:12px; font-family:monospace; animation:fadeIn 0.3s; }
    .stream-new     { background:#1b5e20; color:#a5d6a7; }
    .stream-empty   { color:#546e7a; font-size:12px; font-style:italic; }
    @keyframes fadeIn { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }

    /* Diff table */
    .diff-table   { width:100%; border-collapse:collapse; font-size:12px; }
    .diff-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .diff-table td { padding:7px 10px; border-bottom:1px solid #eee; }
    .diff-table tr.highlight td { background:#fff9c4; font-weight:bold; }
    .state-box     { padding:8px 12px; border-radius:5px; font-size:12px; margin-top:8px; }
    .state-idle    { background:#f5f5f5; color:#9e9e9e; }
    .state-loading { background:#e3f2fd; color:#1565c0; animation:pulse 1s infinite; }
    .state-success { background:#e8f5e9; color:#1b5e20; }
    .state-error   { background:#ffebee; color:#b71c1c; }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
    .feature-col  { font-weight:bold; color:#37474f; width:30%; }
    .promise-col  { color:#1565c0; width:35%; }
    .obs-col      { color:#2e7d32; width:35%; }
  `]
})
export class Topic10Component implements OnInit, OnDestroy {

  private svc     = inject(AsyncDemoService);
  private obsSub: Subscription | null = null;
  private streamSub: Subscription | null = null;

  // Signal-based state for each demo section
  promiseState  = signal<DemoState>(emptyState());
  asyncState    = signal<DemoState>(emptyState());
  parallelState = signal<DemoState>(emptyState());
  obsState      = signal<DemoState>(emptyState());

  isStreaming   = signal(false);
  streamedItems = signal<ApiTask[]>([]);

  emptyState = emptyState; // template access ku

  ngOnInit(): void {
    console.log('%c Topic10: Async Programming loaded!', 'color:#00695c;font-weight:bold');
  }

  ngOnDestroy(): void {
    // Memory leak avoid — all subscriptions cleanup
    this.obsSub?.unsubscribe();
    this.streamSub?.unsubscribe();
  }

  // ── DEMO 1: Promise ────────────────────────────────────────
  runPromise(fail: boolean): void {
    this.promiseState.set({ status: 'loading', data: null, error: '', timeTaken: 0 });
    const start = Date.now();

    this.svc.fetchTasksPromise(fail)
      .then(tasks => {
        this.promiseState.set({
          status: 'success', data: tasks,
          error: '', timeTaken: Date.now() - start
        });
      })
      .catch((err: Error) => {
        this.promiseState.set({
          status: 'error', data: null,
          error: err.message, timeTaken: Date.now() - start
        });
      });
  }

  // ── DEMO 2: async/await ────────────────────────────────────
  async runAsyncAwait(fail: boolean): Promise<void> {
    this.asyncState.set({ status: 'loading', data: null, error: '', timeTaken: 0 });
    const start = Date.now();

    try {
      // await — promise resolve aagura varaikkum wait panrom
      const tasks = await this.svc.fetchTasksPromise(fail);
      this.asyncState.set({
        status: 'success', data: tasks,
        error: '', timeTaken: Date.now() - start
      });
    } catch (err) {
      // try/catch — reject aana catch block run aagum
      this.asyncState.set({
        status: 'error', data: null,
        error: (err as Error).message, timeTaken: Date.now() - start
      });
    }
    // finally { always runs } — cleanup logic inga
  }

  // ── DEMO 3: Promise.all ────────────────────────────────────
  async runParallel(): Promise<void> {
    this.parallelState.set({ status: 'loading', data: null, error: '', timeTaken: 0 });
    const start = Date.now();

    try {
      // Promise.all — both parallel-a run aagum! Total = max(t1, t2)
      const [tasks, user] = await this.svc.fetchMultiplePromise();
      this.parallelState.set({
        status: 'success',
        data: { tasks: tasks.length + ' tasks', user },
        error: '', timeTaken: Date.now() - start
      });
    } catch (err) {
      this.parallelState.set({
        status: 'error', data: null,
        error: (err as Error).message, timeTaken: Date.now() - start
      });
    }
  }

  // ── DEMO 4: Observable ────────────────────────────────────
  runObservable(fail: boolean): void {
    // Previous subscription cancel pannuvoam
    this.obsSub?.unsubscribe();
    this.obsState.set({ status: 'loading', data: null, error: '', timeTaken: 0 });
    const start = Date.now();

    this.obsSub = this.svc.fetchTasksObservable(fail).subscribe({
      next:     (tasks) => {
        this.obsState.set({
          status: 'success', data: tasks,
          error: '', timeTaken: Date.now() - start
        });
      },
      error:    (err: Error) => {
        this.obsState.set({
          status: 'error', data: null,
          error: err.message, timeTaken: Date.now() - start
        });
      },
      complete: () => console.log('Observable complete!'),
    });
  }

  unsubscribeObs(): void {
    this.obsSub?.unsubscribe();
    this.obsState.set({ status: 'idle', data: null, error: 'Unsubscribed!', timeTaken: 0 });
  }

  // ── DEMO 5: Streaming ──────────────────────────────────────
  startStream(): void {
    this.streamSub?.unsubscribe();
    this.streamedItems.set([]);
    this.isStreaming.set(true);

    this.streamSub = this.svc.streamTasks$().subscribe({
      next:     (task) => {
        this.streamedItems.update(items => [...items, task]);
      },
      complete: () => this.isStreaming.set(false),
    });
  }

  // ── Code display strings ───────────────────────────────────

  promiseBasicsCode = `// Promise create pannuvoam
const myPromise = new Promise<string>((resolve, reject) => {
  setTimeout(() => {
    if (success) resolve('Data loaded!');   // success
    else         reject(new Error('Failed!')); // failure
  }, 1500);
});

// Consume pannuvoam — .then / .catch / .finally
myPromise
  .then(data  => console.log('✅', data))
  .catch(err  => console.error('❌', err.message))
  .finally(()  => console.log('Always runs'));`;

  asyncAwaitCode = `// async function — Promise return pannudu automatically
async ngOnInit(): Promise<void> {
  try {
    const tasks = await fetchTasksPromise(); // wait here!
    this.tasks = tasks;  // next line: only after resolve
  } catch (err) {
    this.error = err.message;  // reject aana inga varum
  } finally {
    this.loading = false;  // always runs
  }
}`;

  sequentialCode = `// SLOW — one by one!
// Total time = 1.5s + 1s = 2.5s
const tasks = await fetchTasks();  // 1.5s wait
const user  = await fetchUser();   // 1s wait`;

  parallelCode = `// FAST — parallel!
// Total time = max(1.5s, 1s) = 1.5s
const [tasks, user] = await Promise.all([
  fetchTasks(),  // starts together
  fetchUser(),   // starts together
]);`;

  observableCode = `// Observable create
const obs$ = this.svc.fetchTasksObservable();

// Subscribe — observer object
const sub = obs$.subscribe({
  next:     (data)  => this.tasks = data,   // value varum
  error:    (err)   => this.error = err,    // error varum
  complete: ()      => console.log('done'), // stream ends
});

// MUST unsubscribe — memory leak avoid!
ngOnDestroy() { sub.unsubscribe(); }`;

  promiseErrorCode = `async loadData() {
  try {
    const data = await apiCall();
    this.data = data;
  } catch (err: unknown) {
    // Promise reject → here
    this.error = (err as Error).message;
  } finally {
    this.loading = false; // always
  }
}`;

  obsErrorCode = `import { catchError, of } from 'rxjs';

obs$.pipe(
  catchError(err => {
    this.error = err.message;
    return of([]); // fallback value return
  })
).subscribe(data => this.data = data);`;

  diffRows = [
    { feature: 'Values emitted',  promise: 'One (resolve once)',       obs: 'Many (stream)',               highlight: true  },
    { feature: 'Lazy?',           promise: 'No — starts immediately',  obs: 'Yes — subscribe aana start',  highlight: false },
    { feature: 'Cancellable?',    promise: 'No',                       obs: 'Yes — unsubscribe()',          highlight: true  },
    { feature: 'Operators',       promise: 'Limited (.then chain)',     obs: 'RxJS — map, filter, switchMap...', highlight: false },
    { feature: 'async pipe',      promise: '✅ Works',                 obs: '✅ Works (preferred)',         highlight: false },
    { feature: 'Angular HTTP',    promise: 'Needs .toPromise()',        obs: 'Native — returns Observable', highlight: true  },
    { feature: 'Error handling',  promise: '.catch() / try-catch',     obs: 'catchError operator',         highlight: false },
    { feature: 'Use when',        promise: 'One-time API call',        obs: 'Streams, events, real-time',  highlight: false },
  ];

  combinators = [
    { name: 'Promise.all([p1,p2])',
      desc: 'All resolve aana result. Oru-na reject aana → all fail.',
      use:  'Parallel API calls — all success vennum' },
    { name: 'Promise.race([p1,p2])',
      desc: 'First resolve/reject aana − that one wins.',
      use:  'Timeout implementation, fastest wins' },
    { name: 'Promise.allSettled([p1,p2])',
      desc: 'All complete aana result (success + failure both).',
      use:  'Partial failure OK-a irundha' },
    { name: 'Promise.any([p1,p2])',
      desc: 'First SUCCESS aana one wins. All fail aana → error.',
      use:  'Multiple servers — any one success-na OK' },
  ];
}
