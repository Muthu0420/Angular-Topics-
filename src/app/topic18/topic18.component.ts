// ============================================================
// TOPIC 18: Guards & Interceptors — Deep Dive
// ------------------------------------------------------------
// Topic 17-la authGuard paarthom — idho deeper coverage.
//
// Concepts:
//  1. canDeactivate      — unsaved changes warn
//  2. resolve            — data pre-load before route show
//  3. canMatch           — lazy load condition (feature flags)
//  4. loadingInterceptor — global HTTP spinner
//  5. errorInterceptor   — 401 auto-logout, 500 toast
//  6. Interceptor chain  — order matters!
// ============================================================

import {
  Component, inject, signal, OnInit, OnDestroy
} from '@angular/core';
import { CommonModule }      from '@angular/common';
import { FormsModule }       from '@angular/forms';
import { HttpClient }        from '@angular/common/http';
import { Subject }           from 'rxjs';
import { takeUntil }         from 'rxjs/operators';
import { LoadingService }    from './services/loading.service';

@Component({
  selector:   'app-topic18',
  standalone:  true,
  imports:    [CommonModule, FormsModule],
  template: `
    <div class="box">
      <h2>Topic 18: Guards & Interceptors — Deep Dive</h2>
      <p class="subtitle">
        Route guards all types + Interceptor chain — production patterns!
      </p>


      <!-- ═══════════════════════════════════════════════
           Guards overview
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>⚔️ All Route Guard Types</h3>
        <table class="ref-table">
          <tr><th>Guard</th><th>When fires</th><th>Use case</th><th>Topic 17?</th></tr>
          <tr *ngFor="let g of guardTypes">
            <td><code>{{ g.guard }}</code></td>
            <td>{{ g.when }}</td>
            <td>{{ g.use }}</td>
            <td class="center">{{ g.covered }}</td>
          </tr>
        </table>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 1: canDeactivate — live demo
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ canDeactivate — "Unsaved Changes?" Warn</h3>
        <pre class="code">{{ canDeactivateCode }}</pre>

        <!-- Simulated "page editor" -->
        <div class="editor-wrap">
          <div class="editor-header">
            📄 Edit Article
            <span class="dirty-badge" *ngIf="isDirty()">● Unsaved changes</span>
            <span class="clean-badge" *ngIf="!isDirty()">✓ Saved</span>
          </div>
          <textarea
            [(ngModel)]="editorContent"
            (ngModelChange)="onEditorChange()"
            class="editor-area"
            placeholder="Type something to mark as 'dirty'..."
            rows="4">
          </textarea>
          <div class="editor-actions">
            <button class="btn green sm" (click)="saveContent()"
                    [disabled]="!isDirty()">💾 Save</button>
            <button class="btn red sm"   (click)="simulateLeave()">
              🚪 Leave Page (simulate route change)
            </button>
          </div>
        </div>

        <!-- Confirm dialog simulation -->
        <div class="confirm-dialog" *ngIf="showConfirm()">
          <div class="dialog-box">
            <div class="dialog-icon">⚠️</div>
            <div class="dialog-title">Unsaved changes!</div>
            <div class="dialog-msg">
              Page vitta pona changes lose aagum. Sure-a?
            </div>
            <div class="dialog-btns">
              <button class="btn gray sm" (click)="stayOnPage()">Stay</button>
              <button class="btn red sm"  (click)="leavePage()">Leave anyway</button>
            </div>
          </div>
        </div>

        <div *ngIf="deactivateLog()" class="log-line">{{ deactivateLog() }}</div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 2: resolve — pre-load data
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ resolve — Pre-load Data Before Route Activates</h3>
        <pre class="code">{{ resolveCode }}</pre>

        <div class="resolve-compare">
          <div class="compare-col">
            <div class="col-label bad">❌ Without resolve</div>
            <div class="flow-steps">
              <div class="f-step">Route activate</div>
              <div class="f-arrow">↓</div>
              <div class="f-step">Component render</div>
              <div class="f-arrow">↓</div>
              <div class="f-step warn-step">Loading spinner show (blank screen)</div>
              <div class="f-arrow">↓</div>
              <div class="f-step">ngOnInit → API call</div>
              <div class="f-arrow">↓</div>
              <div class="f-step">Data show</div>
            </div>
          </div>
          <div class="compare-col">
            <div class="col-label good">✅ With resolve</div>
            <div class="flow-steps">
              <div class="f-step">User click link</div>
              <div class="f-arrow">↓</div>
              <div class="f-step good-step">Resolver fires → API call</div>
              <div class="f-arrow">↓</div>
              <div class="f-step good-step">Data ready (nav bar shows loading)</div>
              <div class="f-arrow">↓</div>
              <div class="f-step good-step">Route activate → data inject</div>
              <div class="f-arrow">↓</div>
              <div class="f-step good-step">Component render WITH data</div>
            </div>
          </div>
        </div>
        <p class="note">
          resolve — component render aana munn data ready irukum.
          Blank screen / skeleton loader thevai illai. UX romba better!
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 3: canMatch
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ canMatch — Lazy Load Condition</h3>
        <pre class="code">{{ canMatchCode }}</pre>
        <p class="note">
          <code>canMatch</code> vs <code>canActivate</code> difference:
          canActivate — module already loaded, then block.
          canMatch — match-agalai-na Angular <strong>next matching route try pannum</strong>!
          A/B testing, feature flags, role-based module loading — perfect.
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 4: Loading interceptor — live demo
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ Loading Interceptor — Global Spinner (Live Demo!)</h3>
        <pre class="code">{{ loadingInterceptorCode }}</pre>

        <!-- Global loading indicator -->
        <div class="global-loader" [class.active]="loader.isLoading()">
          <div class="loader-bar" *ngIf="loader.isLoading()"></div>
          <span class="loader-label" *ngIf="loader.isLoading()">
            ⏳ {{ loader.activeRequests() }} request{{ loader.activeRequests() > 1 ? 's' : '' }} in flight...
          </span>
          <span class="loader-idle" *ngIf="!loader.isLoading()">
            ✅ No active requests
          </span>
        </div>

        <div class="btn-row">
          <button class="btn blue sm" (click)="makeSingleRequest()">
            Single Request (1s)
          </button>
          <button class="btn blue sm" (click)="makeParallelRequests()">
            3 Parallel Requests
          </button>
        </div>

        <div class="request-log">
          <div *ngFor="let l of requestLog()" class="log-row" [class]="l.cls">
            {{ l.msg }}
          </div>
        </div>

        <p class="note">
          loadingInterceptor — app-la ANY HTTP call panna automatically spinner show.
          Component-la manually loading state manage panna thevai illai!
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 5: Error interceptor
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>5️⃣ Error Interceptor — Centralized Error Handling</h3>
        <pre class="code">{{ errorInterceptorCode }}</pre>

        <div class="error-flow">
          <div class="ef-row">
            <span class="ef-status s401">401</span>
            <span class="ef-arrow">→</span>
            <span class="ef-action">AuthService.logout() + router.navigate('/login')</span>
          </div>
          <div class="ef-row">
            <span class="ef-status s0">0</span>
            <span class="ef-arrow">→</span>
            <span class="ef-action">Toast: "Network error — check internet connection"</span>
          </div>
          <div class="ef-row">
            <span class="ef-status s500">5xx</span>
            <span class="ef-arrow">→</span>
            <span class="ef-action">Toast: "Server error" + Sentry.captureException(err)</span>
          </div>
          <div class="ef-row">
            <span class="ef-status s404">404</span>
            <span class="ef-arrow">→</span>
            <span class="ef-action">router.navigate('/not-found') OR pass through to component</span>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 6: Interceptor chain order
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>6️⃣ Interceptor Chain — Order Matters!</h3>
        <pre class="code">{{ chainCode }}</pre>

        <div class="chain-viz">
          <div class="chain-title">Request flow (top → bottom → API → bottom → top):</div>
          <div class="chain-row">
            <div class="chain-box req">loadingInterceptor (increment)</div>
          </div>
          <div class="chain-arrow">↓ req</div>
          <div class="chain-row">
            <div class="chain-box req">authInterceptor (add Bearer token)</div>
          </div>
          <div class="chain-arrow">↓ req</div>
          <div class="chain-row">
            <div class="chain-box req">errorInterceptor (pass through)</div>
          </div>
          <div class="chain-arrow">↓ req → 🌐 API</div>
          <div class="chain-arrow">↑ res</div>
          <div class="chain-row">
            <div class="chain-box res">errorInterceptor (catchError — 401/500)</div>
          </div>
          <div class="chain-arrow">↑ res</div>
          <div class="chain-row">
            <div class="chain-box res">authInterceptor (pass through)</div>
          </div>
          <div class="chain-arrow">↑ res</div>
          <div class="chain-row">
            <div class="chain-box res">loadingInterceptor (finalize → decrement)</div>
          </div>
          <div class="chain-arrow">↑ res → Component</div>
        </div>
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
                  font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:0 0 10px; }
    code        { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note       { font-size:12px; color:#757575; margin:8px 0; }
    .btn-row    { display:flex; gap:8px; flex-wrap:wrap; margin:8px 0; }
    .btn        { padding:7px 14px; border:none; border-radius:5px; cursor:pointer;
                  font-size:13px; color:white; }
    .btn.blue   { background:#3f51b5; }
    .btn.green  { background:#2e7d32; }
    .btn.gray   { background:#757575; }
    .btn.red    { background:#c62828; }
    .btn.sm     { font-size:12px; padding:5px 12px; }
    .btn:disabled{ opacity:0.4; cursor:not-allowed; }
    .center     { text-align:center; }

    /* Ref table */
    .ref-table  { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:7px 10px; border-bottom:1px solid #eee; }

    /* Editor */
    .editor-wrap { border:1px solid #b0bec5; border-radius:8px; overflow:hidden;
                   margin-bottom:10px; }
    .editor-header { background:#37474f; color:white; padding:8px 12px; font-size:13px;
                     display:flex; align-items:center; gap:10px; }
    .dirty-badge{ background:#fb8c00; color:white; padding:2px 8px;
                  border-radius:10px; font-size:11px; }
    .clean-badge{ background:#43a047; color:white; padding:2px 8px;
                  border-radius:10px; font-size:11px; }
    .editor-area{ width:100%; padding:10px; border:none; outline:none; resize:none;
                  font-size:13px; box-sizing:border-box; font-family:inherit; }
    .editor-actions { padding:8px; background:#f5f5f5; display:flex; gap:8px; }

    /* Confirm dialog */
    .confirm-dialog { position:fixed; inset:0; background:rgba(0,0,0,0.5);
                      display:flex; align-items:center; justify-content:center; z-index:1000; }
    .dialog-box { background:white; border-radius:10px; padding:24px 28px;
                  max-width:360px; text-align:center; box-shadow:0 8px 32px rgba(0,0,0,0.2); }
    .dialog-icon{ font-size:36px; margin-bottom:8px; }
    .dialog-title{ font-size:18px; font-weight:bold; color:#333; margin-bottom:6px; }
    .dialog-msg { font-size:13px; color:#757575; margin-bottom:16px; }
    .dialog-btns{ display:flex; gap:10px; justify-content:center; }
    .log-line   { font-size:12px; color:#555; margin-top:8px; padding:6px 10px;
                  background:#f5f5f5; border-radius:4px; font-family:monospace; }

    /* Resolve compare */
    .resolve-compare { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:10px 0; }
    .compare-col { }
    .col-label  { font-size:12px; font-weight:bold; padding:5px 10px;
                  border-radius:5px 5px 0 0; color:white; }
    .col-label.bad  { background:#c62828; }
    .col-label.good { background:#2e7d32; }
    .flow-steps { border:1px solid #e0e0e0; border-radius:0 0 5px 5px;
                  padding:8px; background:white; }
    .f-step     { background:#eceff1; padding:5px 8px; border-radius:4px;
                  font-size:11px; text-align:center; }
    .f-arrow    { text-align:center; color:#90a4ae; font-size:12px; padding:1px 0; }
    .warn-step  { background:#fff3e0; color:#e65100; }
    .good-step  { background:#e8f5e9; color:#1b5e20; }

    /* Loading */
    .global-loader { border:2px solid #e0e0e0; border-radius:8px; padding:10px 14px;
                     margin-bottom:10px; min-height:46px; transition:border-color 0.3s; }
    .global-loader.active { border-color:#3f51b5; }
    .loader-bar { height:4px; background:linear-gradient(90deg, #3f51b5, #7986cb, #3f51b5);
                  background-size:200% 100%; animation:slide 1.5s linear infinite;
                  border-radius:2px; margin-bottom:6px; }
    @keyframes slide { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
    .loader-label { font-size:13px; color:#3f51b5; }
    .loader-idle  { font-size:13px; color:#43a047; }
    .request-log  { margin-top:8px; max-height:140px; overflow-y:auto; }
    .log-row      { font-size:11px; font-family:monospace; padding:3px 8px;
                    border-bottom:1px solid #f0f0f0; color:#546e7a; }
    .log-row.start{ color:#1565c0; }
    .log-row.done { color:#2e7d32; }
    .log-row.err  { color:#c62828; }

    /* Error flow */
    .error-flow { display:flex; flex-direction:column; gap:6px; margin:8px 0; }
    .ef-row     { display:flex; align-items:center; gap:10px; font-size:13px; flex-wrap:wrap; }
    .ef-status  { padding:3px 10px; border-radius:4px; font-weight:bold;
                  font-family:monospace; font-size:13px; min-width:40px; text-align:center; }
    .s401       { background:#c62828; color:white; }
    .s0         { background:#37474f; color:white; }
    .s500       { background:#e65100; color:white; }
    .s404       { background:#fb8c00; color:white; }
    .ef-arrow   { color:#90a4ae; font-size:18px; }
    .ef-action  { font-size:12px; color:#333; }

    /* Chain viz */
    .chain-viz  { background:#eceff1; border-radius:8px; padding:12px; }
    .chain-title{ font-size:12px; color:#546e7a; margin-bottom:8px; }
    .chain-row  { display:flex; justify-content:center; }
    .chain-box  { padding:7px 16px; border-radius:6px; font-size:12px;
                  min-width:260px; text-align:center; }
    .chain-box.req { background:#e3f2fd; color:#1565c0; border:1px solid #90caf9; }
    .chain-box.res { background:#e8f5e9; color:#1b5e20; border:1px solid #a5d6a7; }
    .chain-arrow{ text-align:center; color:#90a4ae; font-size:12px; padding:2px 0; }
  `]
})
export class Topic18Component implements OnInit, OnDestroy {

  loader    = inject(LoadingService);
  private http    = inject(HttpClient);
  private destroy$ = new Subject<void>();

  // ── canDeactivate demo ────────────────────────────────────
  editorContent = '';
  isDirty       = signal(false);
  showConfirm   = signal(false);
  deactivateLog = signal('');

  onEditorChange(): void { this.isDirty.set(true); }

  saveContent(): void {
    this.isDirty.set(false);
    this.deactivateLog.set(`[${now()}] Content saved ✅`);
  }

  simulateLeave(): void {
    if (this.isDirty()) {
      this.showConfirm.set(true);
      this.deactivateLog.set(`[${now()}] canDeactivate() called → isDirty=true → confirm dialog show`);
    } else {
      this.deactivateLog.set(`[${now()}] canDeactivate() → isDirty=false → allowed to leave ✅`);
    }
  }

  stayOnPage():  void { this.showConfirm.set(false); this.deactivateLog.set(`[${now()}] User chose STAY → navigation cancelled ❌`); }
  leavePage():   void { this.showConfirm.set(false); this.editorContent = ''; this.isDirty.set(false); this.deactivateLog.set(`[${now()}] User chose LEAVE → navigation allowed ✅`); }

  // ── Loading interceptor demo ──────────────────────────────
  requestLog = signal<{ msg: string; cls: string }[]>([]);

  makeSingleRequest(): void {
    this.addLog('▶ GET /todos/1 started', 'start');
    this.http.get('https://jsonplaceholder.typicode.com/todos/1').pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: () => this.addLog('✅ GET /todos/1 complete', 'done'),
      error: () => this.addLog('❌ Error', 'err'),
    });
  }

  makeParallelRequests(): void {
    [1, 2, 3].forEach(id => {
      this.addLog(`▶ GET /todos/${id} started`, 'start');
      this.http.get(`https://jsonplaceholder.typicode.com/todos/${id}`).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => this.addLog(`✅ GET /todos/${id} done`, 'done'),
        error: () => this.addLog(`❌ /todos/${id} error`, 'err'),
      });
    });
  }

  private addLog(msg: string, cls: string): void {
    const entry = { msg: `[${now()}] ${msg}`, cls };
    this.requestLog.update(l => [entry, ...l].slice(0, 12));
  }

  ngOnInit(): void {
    console.log('%c Topic18: Guards & Interceptors loaded!', 'color:#1b5e20;font-weight:bold');
  }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  // ── Code strings ─────────────────────────────────────────

  canDeactivateCode = `// 1. Interface define pannuvom
export interface CanDeactivateComponent {
  canDeactivate(): boolean | Observable<boolean>;
}

// 2. Guard function
export const unsavedChangesGuard: CanDeactivateFn<CanDeactivateComponent> =
  (component) => component.canDeactivate();

// 3. Component-la implement pannuvom
export class EditComponent implements CanDeactivateComponent {
  isDirty = signal(false);

  canDeactivate(): boolean {
    if (!this.isDirty()) return true;  // no changes → allow
    return confirm('Unsaved changes! Leave anyway?');
    // Or: return this.dialog.open(ConfirmDialog).afterClosed()
  }
}

// 4. Route-la apply
{ path: 'edit/:id', component: EditComponent,
  canDeactivate: [unsavedChangesGuard] }`;

  resolveCode = `// resolve — route activate-ku MUNN data load pannuvom!
// Function-based resolver (Angular 15+)
export const userResolver: ResolveFn<User> = (route) => {
  const id = route.paramMap.get('id')!;
  return inject(UserService).getUser(id);
  // Observable/Promise return pannalam — complete aana route activate!
};

// Route-la apply
{ path: 'user/:id', component: UserDetailComponent,
  resolve: { user: userResolver } }  // ← 'user' key-la data inject

// Component-la access
export class UserDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);

  ngOnInit() {
    // Already loaded! No spinner needed
    const user = this.route.snapshot.data['user'] as User;
    // OR observable version:
    this.route.data.subscribe(({ user }) => this.user.set(user));
  }
}`;

  canMatchCode = `// canMatch — route match panna MUNN check pannuvom
// canActivate vs canMatch difference:
//   canActivate → module load aagum, then block
//   canMatch    → match agalai-na NEXT route try pannum!

const routes: Routes = [
  {
    path: 'dashboard',
    canMatch: [() => inject(FeatureFlagService).isEnabled('new-dashboard')],
    loadComponent: () => import('./new-dashboard.component')
  },
  {
    path: 'dashboard',       // same path! canMatch fail-na idhu match
    loadComponent: () => import('./old-dashboard.component')
  }
];

// A/B testing, gradual rollout, role-based module loading — perfect!
// canMatch fails → Angular tries next route with same path`;

  loadingInterceptorCode = `// loading.interceptor.ts
export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loader = inject(LoadingService);
  loader.increment();         // request start → activeRequests++

  return next(req).pipe(
    finalize(() => loader.decrement())  // success OR error → count--
    // finalize = try/finally — ALWAYS runs!
  );
};

// LoadingService
private _count = signal(0);
isLoading      = computed(() => this._count() > 0);
activeRequests = this._count.asReadonly();

// Template-la ANYWHERE use pannalam
<div class="spinner" *ngIf="loader.isLoading()">Loading...</div>
<div class="progress-bar" *ngIf="loader.isLoading()">
  {{ loader.activeRequests() }} requests in flight
</div>`;

  errorInterceptorCode = `// error.interceptor.ts
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  const toast  = inject(ToastService);  // your notification service

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      switch (err.status) {
        case 401:
          auth.logout();                    // token expired
          router.navigate(['/login']);
          break;
        case 403:
          router.navigate(['/forbidden']);
          break;
        case 0:
          toast.error('Network error! Check internet.');
          break;
        case 500:
        case 503:
          toast.error('Server error. Try again later.');
          Sentry.captureException(err);     // error tracking!
          break;
      }
      return throwError(() => err);  // component-ku propagate
    })
  );
};`;

  chainCode = `// app.config.ts — ORDER MATTERS!
provideHttpClient(
  withInterceptors([
    loadingInterceptor,   // 1st — spinner start (request)
    authInterceptor,      // 2nd — add Bearer token
    errorInterceptor,     // 3rd — error handle (response)
  ])
)

// Request path:  loadingInterceptor → authInterceptor → errorInterceptor → API
// Response path: errorInterceptor → authInterceptor → loadingInterceptor → Component
// (Reverse order on response! Like middleware stack)

// ⚠️ Common mistake: errorInterceptor FIRST vaicha →
//    loading spinner finalize() call agadu on error!
//    loadingInterceptor ALWAYS first vaikanum.`;

  guardTypes = [
    { guard: 'canActivate',   when: 'Route navigate panna munn',       use: 'Login check, auth',               covered: '✅ Topic 17' },
    { guard: 'canDeactivate', when: 'Route vitta pona munn',           use: 'Unsaved changes warn',            covered: '⬅️ This topic' },
    { guard: 'resolve',       when: 'Route activate-ku munn',          use: 'Pre-load API data',               covered: '⬅️ This topic' },
    { guard: 'canMatch',      when: 'Route match panna munn',          use: 'Feature flags, A/B, lazy load',   covered: '⬅️ This topic' },
    { guard: 'canLoad',       when: 'Lazy module load munn (deprecated)', use: 'canMatch use pannum now',      covered: '⚠️ Old' },
  ];
}

function now(): string {
  return new Date().toLocaleTimeString('en-IN', { hour12: false });
}
