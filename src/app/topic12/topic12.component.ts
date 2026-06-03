// ============================================================
// TOPIC 12: HttpClient — GET, POST, PUT, DELETE + Error Handling
// ------------------------------------------------------------
// Angular-la HTTP calls = HttpClient service use panrom.
// inject(HttpClient) → service-la → subscribe → data kedaikum.
//
// Concepts:
//  1. provideHttpClient()   — app.config.ts-la register
//  2. inject(HttpClient)    — DI via inject()
//  3. GET + HttpParams      — query params, typed response
//  4. POST / PUT / DELETE   — mutating requests
//  5. catchError + handleError — centralized error handling
//  6. Loading/error state   — UI feedback
//  7. Environment config    — baseUrl pattern
// ============================================================

import {
  Component, inject, OnInit, OnDestroy, signal, computed
} from '@angular/core';
import { CommonModule }                          from '@angular/common';
import { FormsModule }                           from '@angular/forms';
import { Subject }                               from 'rxjs';
import { takeUntil }                             from 'rxjs/operators';
import { ApiService, Todo, ApiError }            from './services/api.service';

type LoadState = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector:   'app-topic12',
  standalone:  true,
  imports:    [CommonModule, FormsModule],
  template: `
    <div class="box">
      <h2>Topic 12: HttpClient — REST API Calls</h2>
      <p class="subtitle">
        <code>HttpClient</code> use panni GET / POST / PUT / DELETE — real API demo!
      </p>

      <!-- ═══════════════════════════════════════════════
           CONCEPT 1: Setup code
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>⚙️ Setup — app.config.ts + Service</h3>
        <pre class="code">{{ setupCode }}</pre>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 2: GET with HttpParams
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ GET — Fetch with HttpParams</h3>
        <pre class="code">{{ getCode }}</pre>

        <div class="demo-row">
          <label class="field-label">Limit:</label>
          <select [(ngModel)]="getLimit" class="select-sm">
            <option value="3">3</option>
            <option value="5">5</option>
            <option value="10">10</option>
          </select>
          <button class="btn blue" (click)="fetchTodos()"
                  [disabled]="getState() === 'loading'">
            {{ getState() === 'loading' ? 'Loading...' : 'GET /todos' }}
          </button>
          <button class="btn gray sm" (click)="fetchSingle()">
            GET /todos/3
          </button>
        </div>

        <!-- State display -->
        <ng-container [ngSwitch]="getState()">

          <div *ngSwitchCase="'loading'" class="state-box loading">
            <span class="spinner">⏳</span> Fetching from API...
          </div>

          <div *ngSwitchCase="'error'" class="state-box error">
            <strong>{{ getError()?.status }} Error</strong> — {{ getError()?.message }}
          </div>

          <div *ngSwitchCase="'success'" class="state-box success">
            <div class="result-header">
              ✅ {{ todos().length }} records fetched
              <span class="url-chip">GET {{ lastUrl() }}</span>
            </div>
            <table class="data-table">
              <tr><th>#</th><th>Title</th><th>Done</th></tr>
              <tr *ngFor="let t of todos()">
                <td>{{ t.id }}</td>
                <td>{{ t.title }}</td>
                <td class="center">{{ t.completed ? '✅' : '⬜' }}</td>
              </tr>
            </table>
          </div>

        </ng-container>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 3: POST
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ POST — Create new record</h3>
        <pre class="code">{{ postCode }}</pre>

        <div class="demo-row">
          <input [(ngModel)]="newTitle" placeholder="Todo title type pannunga..."
                 class="input-field" (keydown.enter)="createTodo()" />
          <button class="btn green" (click)="createTodo()"
                  [disabled]="!newTitle.trim() || postState() === 'loading'">
            {{ postState() === 'loading' ? 'Creating...' : 'POST /todos' }}
          </button>
        </div>

        <div *ngIf="postState() === 'loading'" class="state-box loading">⏳ Creating...</div>
        <div *ngIf="postState() === 'error'" class="state-box error">
          {{ postError()?.message }}
        </div>
        <div *ngIf="postState() === 'success' && createdTodo()" class="state-box success">
          <div class="result-header">✅ Created! Server returned:</div>
          <div class="json-view">
            id: <strong>{{ createdTodo()!.id }}</strong> (server-assigned) |
            title: "{{ createdTodo()!.title }}" |
            completed: {{ createdTodo()!.completed }}
          </div>
          <p class="note">
            JSONPlaceholder — fake API, id: 201 always return pannum (simulated).
          </p>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 4: PUT + DELETE
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ PUT & DELETE</h3>
        <pre class="code">{{ putDeleteCode }}</pre>

        <div class="demo-row">
          <label class="field-label">Todo ID:</label>
          <input [(ngModel)]="mutateId" type="number" min="1" max="200"
                 class="input-sm" />
          <button class="btn orange" (click)="updateTodo()"
                  [disabled]="mutateState() === 'loading'">
            PUT (mark done)
          </button>
          <button class="btn red" (click)="deleteTodo()"
                  [disabled]="mutateState() === 'loading'">
            DELETE
          </button>
        </div>

        <div *ngIf="mutateState() === 'loading'" class="state-box loading">⏳ Processing...</div>
        <div *ngIf="mutateState() === 'error'"   class="state-box error">{{ mutateError()?.message }}</div>
        <div *ngIf="mutateState() === 'success'" class="state-box success">
          ✅ {{ mutateMsg() }}
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 5: Error Handling
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ Error Handling — catchError + HttpErrorResponse</h3>
        <pre class="code">{{ errorCode }}</pre>

        <div class="demo-row">
          <button class="btn red" (click)="triggerError()">
            Force 404 Error
          </button>
          <button class="btn orange" (click)="triggerNetworkError()">
            Force Network Error
          </button>
        </div>

        <div *ngIf="errState() === 'loading'" class="state-box loading">⏳</div>
        <div *ngIf="errState() === 'error'" class="state-box error">
          <strong>Caught!</strong> Status: {{ errDetail()?.status }} |
          {{ errDetail()?.message }}
        </div>
        <div *ngIf="errState() === 'success'" class="state-box success">
          ✅ Request succeeded
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 6: Environment config pattern
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>5️⃣ Environment Config Pattern</h3>
        <pre class="code">{{ envCode }}</pre>
        <p class="note">
          Real app-la — <code>environment.ts</code> / <code>environment.prod.ts</code> create pannuvom.
          Build time-la correct env pick aagum automatically. Service-la hardcode panna kudathu!
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           Quick reference
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>📋 HttpClient Methods — Quick Reference</h3>
        <table class="ref-table">
          <tr><th>Method</th><th>Use</th><th>Body?</th><th>Returns</th></tr>
          <tr *ngFor="let r of httpMethods">
            <td><code>{{ r.method }}</code></td>
            <td>{{ r.use }}</td>
            <td class="center">{{ r.body }}</td>
            <td><code>{{ r.returns }}</code></td>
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
                  font-size:13px; color:white; white-space:nowrap; }
    .btn.blue   { background:#3f51b5; }
    .btn.green  { background:#2e7d32; }
    .btn.orange { background:#e65100; }
    .btn.red    { background:#c62828; }
    .btn.gray   { background:#757575; }
    .btn.sm     { font-size:12px; padding:5px 10px; }
    .btn:disabled { opacity:0.4; cursor:not-allowed; }

    .input-field { flex:1; min-width:200px; padding:7px 10px; border:1px solid #ccc;
                   border-radius:5px; font-size:13px; }
    .input-sm   { width:70px; padding:6px 8px; border:1px solid #ccc;
                  border-radius:5px; font-size:13px; }
    .select-sm  { padding:6px 8px; border:1px solid #ccc; border-radius:5px; font-size:13px; }
    .field-label{ font-size:13px; color:#555; white-space:nowrap; }

    /* State boxes */
    .state-box  { border-radius:6px; padding:12px; margin-top:8px; font-size:13px; }
    .state-box.loading { background:#e3f2fd; color:#1565c0; }
    .state-box.error   { background:#ffebee; color:#c62828; }
    .state-box.success { background:#e8f5e9; color:#1b5e20; }
    .spinner    { animation:spin 1s linear infinite; display:inline-block; }
    @keyframes spin { to { transform:rotate(360deg); } }

    .result-header { font-weight:bold; margin-bottom:8px; display:flex;
                     align-items:center; gap:10px; flex-wrap:wrap; }
    .url-chip   { background:#c8e6c9; color:#1b5e20; padding:2px 8px;
                  border-radius:10px; font-size:11px; font-family:monospace; }

    /* Data table */
    .data-table { width:100%; border-collapse:collapse; font-size:12px; }
    .data-table th { background:#2e7d32; color:white; padding:6px 10px; text-align:left; }
    .data-table td { padding:5px 10px; border-bottom:1px solid #c8e6c9; }
    .center     { text-align:center; }

    .json-view  { font-family:monospace; font-size:12px; background:#f1f8e9;
                  padding:8px; border-radius:4px; margin:6px 0; }

    /* Ref table */
    .ref-table  { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:7px 10px; border-bottom:1px solid #eee; }
  `]
})
export class Topic12Component implements OnInit, OnDestroy {

  private svc      = inject(ApiService);
  private destroy$ = new Subject<void>();

  // ── GET state ─────────────────────────────────────────────
  getState  = signal<LoadState>('idle');
  getError  = signal<ApiError | null>(null);
  todos     = signal<Todo[]>([]);
  lastUrl   = signal('');
  getLimit  = 5;

  // ── POST state ────────────────────────────────────────────
  postState   = signal<LoadState>('idle');
  postError   = signal<ApiError | null>(null);
  createdTodo = signal<Todo | null>(null);
  newTitle    = '';

  // ── PUT/DELETE state ──────────────────────────────────────
  mutateState = signal<LoadState>('idle');
  mutateError = signal<ApiError | null>(null);
  mutateMsg   = signal('');
  mutateId    = 1;

  // ── Error demo state ──────────────────────────────────────
  errState  = signal<LoadState>('idle');
  errDetail = signal<ApiError | null>(null);

  ngOnInit(): void {
    console.log('%c Topic12: HttpClient loaded!', 'color:#1b5e20;font-weight:bold');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── GET methods ───────────────────────────────────────────
  fetchTodos(): void {
    this.getState.set('loading');
    this.getError.set(null);
    this.lastUrl.set(`/todos?_limit=${this.getLimit}&userId=1`);

    this.svc.getTodos(this.getLimit).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next:  data  => { this.todos.set(data); this.getState.set('success'); },
      error: (err: ApiError) => { this.getError.set(err); this.getState.set('error'); }
    });
  }

  fetchSingle(): void {
    this.getState.set('loading');
    this.getError.set(null);
    this.lastUrl.set(`/todos/3`);

    this.svc.getTodoById(3).pipe(takeUntil(this.destroy$)).subscribe({
      next:  data  => { this.todos.set([data]); this.getState.set('success'); },
      error: (err: ApiError) => { this.getError.set(err); this.getState.set('error'); }
    });
  }

  // ── POST method ───────────────────────────────────────────
  createTodo(): void {
    if (!this.newTitle.trim()) return;
    this.postState.set('loading');
    this.postError.set(null);
    this.createdTodo.set(null);

    this.svc.createTodo(this.newTitle.trim()).pipe(takeUntil(this.destroy$)).subscribe({
      next:  data  => { this.createdTodo.set(data); this.postState.set('success'); this.newTitle = ''; },
      error: (err: ApiError) => { this.postError.set(err); this.postState.set('error'); }
    });
  }

  // ── PUT method ────────────────────────────────────────────
  updateTodo(): void {
    this.mutateState.set('loading');
    this.mutateError.set(null);

    this.svc.updateTodo(this.mutateId, { completed: true }).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next:  data  => { this.mutateMsg.set(`Todo #${data.id} marked as done ✅`); this.mutateState.set('success'); },
      error: (err: ApiError) => { this.mutateError.set(err); this.mutateState.set('error'); }
    });
  }

  // ── DELETE method ─────────────────────────────────────────
  deleteTodo(): void {
    this.mutateState.set('loading');
    this.mutateError.set(null);

    this.svc.deleteTodo(this.mutateId).pipe(takeUntil(this.destroy$)).subscribe({
      next:  ()    => { this.mutateMsg.set(`Todo #${this.mutateId} deleted 🗑️`); this.mutateState.set('success'); },
      error: (err: ApiError) => { this.mutateError.set(err); this.mutateState.set('error'); }
    });
  }

  // ── Error demo ────────────────────────────────────────────
  triggerError(): void {
    this.errState.set('loading');
    this.errDetail.set(null);

    this.svc.getInvalidResource().pipe(takeUntil(this.destroy$)).subscribe({
      next:  ()    => this.errState.set('success'),
      error: (err: ApiError) => { this.errDetail.set(err); this.errState.set('error'); }
    });
  }

  triggerNetworkError(): void {
    this.errState.set('loading');
    this.errDetail.set(null);
    // Simulate network-level error (status 0) without hitting a real bad URL
    setTimeout(() => {
      this.errDetail.set({ status: 0, message: 'Network error — server unreachable. Check internet/CORS.' });
      this.errState.set('error');
    }, 500);
  }

  // ── Code strings ─────────────────────────────────────────

  setupCode = `// app.config.ts
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),    // ← globally register HttpClient
  ]
};

// service.ts
import { HttpClient } from '@angular/common/http';
import { inject }     from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);  // ← DI via inject()
}`;

  getCode = `// GET with HttpParams — query strings auto-encode pannuvoam
getTodos(limit = 5): Observable<Todo[]> {
  const params = new HttpParams()
    .set('_limit', limit)      // ?_limit=5
    .set('userId', 1);         // &userId=1

  return this.http
    .get<Todo[]>('/todos', { params })  // <Todo[]> — type safety!
    .pipe(catchError(this.handleError));
}

// Component-la subscribe
this.svc.getTodos(5).pipe(takeUntil(this.destroy$))
  .subscribe({
    next:  data => this.todos.set(data),
    error: err  => this.error.set(err),
  });`;

  postCode = `// POST — body object pass panrom
createTodo(title: string): Observable<Todo> {
  const body = { title, userId: 1, completed: false };
  return this.http
    .post<Todo>('/todos', body)   // body auto JSON serialize
    .pipe(catchError(this.handleError));
}`;

  putDeleteCode = `// PUT — full replace
this.http.put<Todo>('/todos/1', { ...todo, completed: true })

// PATCH — partial update (only changed fields)
this.http.patch<Todo>('/todos/1', { completed: true })

// DELETE — no body
this.http.delete<void>('/todos/1')`;

  errorCode = `// Service-la centralized error handler
private handleError(err: HttpErrorResponse): Observable<never> {
  let message: string;

  if (err.status === 0)        message = 'Network error!';     // offline/CORS
  else if (err.status === 404) message = '404 Not Found';
  else if (err.status >= 500)  message = 'Server Error!';
  else                         message = \`Error \${err.status}\`;

  return throwError(() => ({ status: err.status, message }));
}

// Component — error type safe
this.svc.getTodos().subscribe({
  next:  data => { ... },
  error: (err: ApiError) => this.error.set(err)  // typed!
});`;

  envCode = `// src/environments/environment.ts (development)
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};

// src/environments/environment.prod.ts (production)
export const environment = {
  production: true,
  apiUrl: 'https://api.myapp.com/api'
};

// service.ts — import panni use panrom
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = environment.apiUrl;  // build time switch!
}`;

  httpMethods = [
    { method: 'http.get<T>(url, { params })',    use: 'Read data',      body: '❌', returns: 'Observable<T>' },
    { method: 'http.post<T>(url, body)',          use: 'Create data',    body: '✅', returns: 'Observable<T>' },
    { method: 'http.put<T>(url, body)',           use: 'Full replace',   body: '✅', returns: 'Observable<T>' },
    { method: 'http.patch<T>(url, partial)',      use: 'Partial update', body: '✅', returns: 'Observable<T>' },
    { method: 'http.delete<void>(url)',           use: 'Delete',         body: '❌', returns: 'Observable<void>' },
  ];
}
