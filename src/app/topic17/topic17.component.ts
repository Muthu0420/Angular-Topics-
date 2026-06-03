// ============================================================
// TOPIC 17: JWT Authentication
// ------------------------------------------------------------
// Login → JWT token receive → localStorage store →
// Every HTTP request-la token attach → Protected routes guard.
//
// Concepts:
//  1. JWT structure           — header.payload.signature
//  2. AuthService             — login, logout, token, signals
//  3. HTTP Interceptor        — auto Bearer token attach
//  4. Route Guard             — canActivate, adminGuard
//  5. Role-based UI           — isAdmin(), isLoggedIn()
// ============================================================

import {
  Component, inject, signal, computed, OnInit
} from '@angular/core';
import { CommonModule }         from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService }          from './services/auth.service';

@Component({
  selector:   'app-topic17',
  standalone:  true,
  imports:    [CommonModule, ReactiveFormsModule],
  template: `
    <div class="box">
      <h2>Topic 17: JWT Authentication</h2>
      <p class="subtitle">
        Login → JWT token → localStorage → HTTP header → Route guard!
      </p>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 1: JWT Structure
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>🔐 JWT Structure — header.payload.signature</h3>
        <pre class="code">{{ jwtStructureCode }}</pre>

        <div class="jwt-visual">
          <span class="jwt-part header-part">eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9</span>
          <span class="jwt-dot">.</span>
          <span class="jwt-part payload-part">eyJzdWIiOiIxIiwibmFtZSI6Ikthci4uLiJ9</span>
          <span class="jwt-dot">.</span>
          <span class="jwt-part sig-part">SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQ</span>
        </div>
        <div class="jwt-legend">
          <span class="leg header-part">Header (alg, typ)</span>
          <span class="leg payload-part">Payload (user data, exp)</span>
          <span class="leg sig-part">Signature (server-only verify)</span>
        </div>
        <p class="note">
          Header + Payload = base64 encoded (decode pannalam — secret illai!).
          Signature = server secret-a use panni sign pannidu — tamper-proof.
          <strong>Sensitive data payload-la vaikka kudathu!</strong>
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 2: Login Demo
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ Login Demo — AuthService</h3>

        <!-- NOT logged in → show login form -->
        <div *ngIf="!auth.isLoggedIn()">
          <div class="credentials-hint">
            <strong>Demo credentials:</strong>
            <span class="cred-chip admin">admin&#64;test.com / admin123</span>
            <span class="cred-chip user">user&#64;test.com / user123</span>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
            <div class="field-wrap">
              <label>Email</label>
              <input formControlName="email" type="email" class="field"
                     [class.invalid]="isInvalid('email')"
                     placeholder="admin@test.com" />
              <div class="errors" *ngIf="isInvalid('email')">
                <span *ngIf="loginForm.get('email')!.hasError('required')">⚠️ Required!</span>
                <span *ngIf="loginForm.get('email')!.hasError('email')">⚠️ Invalid email!</span>
              </div>
            </div>

            <div class="field-wrap">
              <label>Password</label>
              <input formControlName="password" type="password" class="field"
                     [class.invalid]="isInvalid('password')"
                     placeholder="password" />
              <div class="errors" *ngIf="isInvalid('password')">
                <span *ngIf="loginForm.get('password')!.hasError('required')">⚠️ Required!</span>
              </div>
            </div>

            <div *ngIf="loginError()" class="error-banner">
              ❌ {{ loginError() }}
            </div>

            <button type="submit" class="btn blue"
                    [disabled]="loginForm.invalid || loggingIn()">
              {{ loggingIn() ? 'Logging in...' : 'Login' }}
            </button>
          </form>
        </div>

        <!-- Logged in → show user info -->
        <div *ngIf="auth.isLoggedIn()" class="logged-in-panel">
          <div class="user-card">
            <div class="user-avatar">{{ auth.user()!.name[0] }}</div>
            <div class="user-info">
              <div class="user-name">{{ auth.user()!.name }}</div>
              <div class="user-email">{{ auth.user()!.email }}</div>
              <div class="role-badge" [class.admin-badge]="auth.isAdmin()">
                {{ auth.user()!.role.toUpperCase() }}
              </div>
            </div>
          </div>
          <div class="token-expiry">
            Token expires: {{ expiryDisplay() }}
          </div>
          <button class="btn red sm" (click)="onLogout()">Logout</button>
        </div>

        <pre class="code">{{ authServiceCode }}</pre>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 3: Token display (when logged in)
           ═══════════════════════════════════════════════ -->
      <section class="card" *ngIf="auth.isLoggedIn()">
        <h3>🔍 JWT Token — Decoded</h3>

        <div class="token-raw">
          <div class="token-label">Raw token (localStorage):</div>
          <div class="token-text">{{ rawToken() }}</div>
        </div>

        <div class="decoded-parts">
          <div class="decoded-part">
            <div class="part-title header-part">Header</div>
            <pre class="json-box">{{ decodedHeader() }}</pre>
          </div>
          <div class="decoded-part">
            <div class="part-title payload-part">Payload</div>
            <pre class="json-box">{{ decodedPayload() }}</pre>
          </div>
          <div class="decoded-part">
            <div class="part-title sig-part">Signature</div>
            <div class="sig-note">Server-side verify pannuvoam. Client decode panna kudathu!</div>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 4: Role-based protected area
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ Role-based UI — isLoggedIn() + isAdmin()</h3>

        <div class="protected-areas">
          <!-- Public -->
          <div class="area public-area">
            <div class="area-label">🌐 Public (everyone)</div>
            <p>Home page, About, Login — anyone access pannalam.</p>
          </div>

          <!-- Protected — any logged in user -->
          <div class="area" [class.auth-area]="auth.isLoggedIn()"
                            [class.locked-area]="!auth.isLoggedIn()">
            <div class="area-label">
              {{ auth.isLoggedIn() ? '✅ Authenticated' : '🔒 Requires Login' }}
            </div>
            <div *ngIf="auth.isLoggedIn()">
              Welcome, <strong>{{ auth.user()!.name }}</strong>!
              Dashboard, Profile, Settings — access possible.
            </div>
            <div *ngIf="!auth.isLoggedIn()" class="locked-msg">
              Login pannaa idha kaanalam. authGuard redirect pannudu!
            </div>
          </div>

          <!-- Admin only -->
          <div class="area" [class.admin-area]="auth.isAdmin()"
                            [class.locked-area]="!auth.isAdmin()">
            <div class="area-label">
              {{ auth.isAdmin() ? '👑 Admin Panel' : '🚫 Admin Only' }}
            </div>
            <div *ngIf="auth.isAdmin()">
              User management, Analytics, Settings — admin mattum!
            </div>
            <div *ngIf="!auth.isAdmin()" class="locked-msg">
              Admin login (admin&#64;test.com) pannaa idha kaanalam.
            </div>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 5: HTTP Interceptor
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ HTTP Interceptor — Auto Bearer Token</h3>
        <pre class="code">{{ interceptorCode }}</pre>

        <div *ngIf="auth.isLoggedIn()" class="interceptor-demo">
          <div class="req-display">
            <div class="req-row">
              <span class="req-label">Request URL:</span>
              <code>https://api.myapp.com/todos</code>
            </div>
            <div class="req-row">
              <span class="req-label">Auto-added header:</span>
              <code>Authorization: Bearer {{ rawToken()?.slice(0, 40) }}...</code>
            </div>
          </div>
          <p class="note">
            Every HTTP call-la interceptor automatically token attach pannudu —
            manually add panna thevai illai!
          </p>
        </div>
        <p class="note" *ngIf="!auth.isLoggedIn()">
          Login pannaa interceptor demo kaanalam.
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 6: Route Guard
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ Route Guard — canActivate</h3>
        <pre class="code">{{ guardCode }}</pre>

        <div class="flow-diagram">
          <div class="flow-step">User navigates to /dashboard</div>
          <div class="flow-arrow">↓</div>
          <div class="flow-step">authGuard fires → auth.isLoggedIn() check</div>
          <div class="flow-arrow">↓</div>
          <div class="flow-branch">
            <div class="branch-yes">✅ true → route allow</div>
            <div class="branch-no">❌ false → /login redirect (returnUrl preserve)</div>
          </div>
          <div class="flow-arrow">↓</div>
          <div class="flow-step">After login → returnUrl-ku navigate pannum</div>
        </div>
      </section>

    </div>
  `,
  styles: [`
    .box        { font-family:Arial,sans-serif; padding:20px; max-width:760px; margin:auto; }
    h2          { color:#3f51b5; margin-bottom:4px; }
    h3          { color:#e65100; margin-bottom:10px; font-size:15px; }
    .subtitle   { color:#757575; font-size:13px; margin-bottom:16px; }
    .card       { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                  padding:16px; margin-bottom:16px; }
    pre.code    { background:#263238; color:#cfd8dc; padding:12px; border-radius:6px;
                  font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:8px 0 0; }
    code        { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note       { font-size:12px; color:#757575; margin:6px 0; }

    /* JWT visual */
    .jwt-visual { display:flex; align-items:center; flex-wrap:wrap; gap:2px;
                  background:#263238; padding:10px; border-radius:6px;
                  font-family:monospace; font-size:11px; margin-bottom:6px; word-break:break-all; }
    .jwt-part   { padding:2px 4px; border-radius:3px; }
    .header-part{ background:#e53935; color:white; }
    .payload-part{ background:#1565c0; color:white; }
    .sig-part   { background:#2e7d32; color:white; }
    .jwt-dot    { color:#90a4ae; font-weight:bold; }
    .jwt-legend { display:flex; gap:10px; flex-wrap:wrap; margin-top:6px; }
    .leg        { font-size:11px; padding:3px 8px; border-radius:3px; }

    /* Login form */
    .credentials-hint { background:#e8eaf6; padding:8px 12px; border-radius:6px;
                        font-size:12px; margin-bottom:10px; display:flex;
                        align-items:center; gap:8px; flex-wrap:wrap; }
    .cred-chip  { padding:3px 10px; border-radius:12px; font-size:11px;
                  font-family:monospace; }
    .cred-chip.admin{ background:#3f51b5; color:white; }
    .cred-chip.user { background:#2e7d32; color:white; }
    .field-wrap { margin-bottom:10px; }
    label       { display:block; font-size:13px; font-weight:bold; color:#333; margin-bottom:4px; }
    .field      { width:100%; padding:9px 12px; border:2px solid #b0bec5; border-radius:6px;
                  font-size:14px; outline:none; box-sizing:border-box; }
    .field:focus{ border-color:#3f51b5; }
    .field.invalid{ border-color:#e53935; background:#fff8f8; }
    .errors span{ display:block; color:#c62828; font-size:11px; }
    .error-banner{ background:#ffebee; color:#c62828; padding:8px 12px; border-radius:5px;
                   font-size:13px; margin-bottom:8px; }

    .btn        { padding:8px 18px; border:none; border-radius:6px; cursor:pointer;
                  font-size:13px; color:white; }
    .btn.blue   { background:#3f51b5; }
    .btn.red    { background:#c62828; }
    .btn.sm     { font-size:12px; padding:5px 12px; }
    .btn:disabled{ opacity:0.4; cursor:not-allowed; }

    /* User panel */
    .logged-in-panel { background:#e8f5e9; border-radius:8px; padding:12px;
                       border:1px solid #a5d6a7; }
    .user-card  { display:flex; gap:12px; align-items:center; margin-bottom:8px; }
    .user-avatar{ width:48px; height:48px; border-radius:50%; background:#3f51b5;
                  color:white; display:flex; align-items:center; justify-content:center;
                  font-size:20px; font-weight:bold; flex-shrink:0; }
    .user-name  { font-weight:bold; font-size:15px; color:#1b5e20; }
    .user-email { font-size:12px; color:#555; }
    .role-badge { display:inline-block; padding:2px 8px; border-radius:10px;
                  font-size:11px; background:#b0bec5; color:#263238; margin-top:4px; }
    .admin-badge{ background:#3f51b5; color:white; }
    .token-expiry{ font-size:12px; color:#555; margin-bottom:8px; }

    /* Token display */
    .token-raw  { background:#263238; border-radius:6px; padding:10px; margin-bottom:10px; }
    .token-label{ color:#90a4ae; font-size:11px; margin-bottom:4px; }
    .token-text { color:#80cbc4; font-family:monospace; font-size:10px; word-break:break-all; }
    .decoded-parts{ display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; }
    .decoded-part { }
    .part-title { padding:4px 8px; font-size:11px; font-weight:bold; color:white;
                  border-radius:4px 4px 0 0; }
    .json-box   { background:#263238; color:#cfd8dc; padding:8px; font-size:10px;
                  font-family:monospace; white-space:pre-wrap; margin:0;
                  border-radius:0 0 4px 4px; }
    .sig-note   { background:#f5f5f5; padding:8px; font-size:11px; color:#757575;
                  border-radius:0 0 4px 4px; font-style:italic; }

    /* Protected areas */
    .protected-areas{ display:flex; flex-direction:column; gap:8px; }
    .area       { padding:10px 14px; border-radius:6px; border:1px solid #e0e0e0; font-size:13px; }
    .public-area{ background:#f5f5f5; }
    .auth-area  { background:#e8f5e9; border-color:#a5d6a7; }
    .admin-area { background:#e3f2fd; border-color:#90caf9; }
    .locked-area{ background:#ffebee; border-color:#ef9a9a; }
    .area-label { font-weight:bold; margin-bottom:4px; }
    .locked-msg { color:#c62828; font-size:12px; }

    /* Interceptor demo */
    .interceptor-demo{ background:#e8f5e9; border-radius:6px; padding:10px; margin-top:8px; }
    .req-display{ font-size:12px; }
    .req-row    { display:flex; gap:8px; align-items:baseline; margin-bottom:4px; flex-wrap:wrap; }
    .req-label  { color:#555; white-space:nowrap; }

    /* Flow diagram */
    .flow-diagram{ background:#eceff1; border-radius:6px; padding:12px; }
    .flow-step  { background:white; border:1px solid #b0bec5; border-radius:5px;
                  padding:6px 12px; font-size:12px; text-align:center; }
    .flow-arrow { text-align:center; color:#90a4ae; font-size:16px; padding:2px 0; }
    .flow-branch{ display:flex; gap:8px; }
    .branch-yes { flex:1; background:#c8e6c9; padding:6px; border-radius:5px;
                  font-size:11px; color:#1b5e20; }
    .branch-no  { flex:1; background:#ffcdd2; padding:6px; border-radius:5px;
                  font-size:11px; color:#c62828; }
  `]
})
export class Topic17Component implements OnInit {

  auth      = inject(AuthService);
  private fb = inject(FormBuilder);

  loginForm = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  loginError = signal('');
  loggingIn  = signal(false);

  rawToken     = signal<string | null>(null);
  decodedHeader  = signal('');
  decodedPayload = signal('');
  expiryDisplay  = signal('');

  ngOnInit(): void {
    this.refreshTokenDisplay();
    console.log('%c Topic17: JWT Auth loaded!', 'color:#1b5e20;font-weight:bold');
  }

  isInvalid(field: string): boolean {
    const ctrl = this.loginForm.get(field)!;
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  onLogin(): void {
    if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
    this.loggingIn.set(true);
    this.loginError.set('');

    // Simulate network delay
    setTimeout(() => {
      const { email, password } = this.loginForm.value;
      const result = this.auth.login(email!, password!);
      if (result.success) {
        this.loginForm.reset();
        this.refreshTokenDisplay();
      } else {
        this.loginError.set(result.message);
      }
      this.loggingIn.set(false);
    }, 600);
  }

  onLogout(): void {
    this.auth.logout();
    this.rawToken.set(null);
    this.decodedHeader.set('');
    this.decodedPayload.set('');
  }

  private refreshTokenDisplay(): void {
    const token = this.auth.getRawToken();
    if (!token) return;
    this.rawToken.set(token);

    const [h, p] = token.split('.');
    const dec = (s: string) => {
      const pad = s + '='.repeat((4 - s.length % 4) % 4);
      return JSON.stringify(JSON.parse(atob(pad)), null, 2);
    };
    this.decodedHeader.set(dec(h));
    this.decodedPayload.set(dec(p));

    const user = this.auth.user();
    if (user) {
      const d = new Date(user.exp * 1000);
      this.expiryDisplay.set(d.toLocaleTimeString('en-IN', { hour12: false }));
    }
  }

  // ── Code strings ─────────────────────────────────────────

  jwtStructureCode = `// JWT = 3 parts, base64 encoded, dot separated
// header.payload.signature

// Header — algorithm + type
{ "alg": "HS256", "typ": "JWT" }

// Payload — user data + claims
{
  "sub":   "42",              // subject (user id)
  "name":  "Karthik",
  "email": "user@test.com",
  "role":  "admin",
  "iat":   1700000000,        // issued at
  "exp":   1700003600         // expiry (1 hour later)
}

// Signature — server secret use panni HMAC sign
// Client decode panna kudathu — server-only verify!
HMACSHA256(base64(header) + "." + base64(payload), SECRET_KEY)`;

  authServiceCode = `@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<JwtPayload | null>(null);
  user       = this._user.asReadonly();      // read-only!
  isLoggedIn = computed(() => !!this._user());
  isAdmin    = computed(() => this._user()?.role === 'admin');

  login(email: string, password: string): LoginResult {
    // 1. API call → token receive
    const token = apiResponse.token;
    // 2. localStorage-la store
    localStorage.setItem('jwt', token);
    // 3. Decode → signal update
    this._user.set(this.decodeToken(token));
    return { success: true };
  }

  logout(): void {
    localStorage.removeItem('jwt');
    this._user.set(null);   // → all isLoggedIn() consumers auto-update!
  }

  getToken(): string | null { return localStorage.getItem('jwt'); }
}

// Component-la
auth = inject(AuthService);
// Template-la
*ngIf="auth.isLoggedIn()"   → logged in user-ku mattum
*ngIf="auth.isAdmin()"      → admin-ku mattum`;

  interceptorCode = `// auth.interceptor.ts — Function-based (Angular 15+)
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).getToken();

  if (token) {
    const authReq = req.clone({           // req is IMMUTABLE — clone!
      setHeaders: { Authorization: \`Bearer \${token}\` }
    });
    return next(authReq);
  }
  return next(req);
};

// app.config.ts-la register
import { provideHttpClient, withInterceptors } from '@angular/common/http';

providers: [
  provideHttpClient(
    withInterceptors([authInterceptor])   // ← register here!
  )
]
// Now EVERY http.get/post/put/delete → automatically token attach!`;

  guardCode = `// auth.guard.ts — Function-based guard (Angular 15+)
export const authGuard: CanActivateFn = (_route, state) => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) return true;         // ✅ allow

  // ❌ not logged in → login page-ku redirect
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }     // return URL preserve
  });
};

// Admin only guard
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  return auth.isAdmin() ? true : router.createUrlTree(['/forbidden']);
};

// Routes-la apply panrom
const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent,
    canActivate: [authGuard] },              // any logged-in user

  { path: 'admin',     component: AdminComponent,
    canActivate: [authGuard, adminGuard] },  // admin only!

  { path: 'login',     component: LoginComponent },
];`;
}
