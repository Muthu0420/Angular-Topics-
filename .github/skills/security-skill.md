# Skill: Security

## Purpose
Provides secure coding patterns and standards for this Angular enterprise application.

---

## XSS Prevention

### Angular's Built-In Protection
Angular auto-escapes template interpolation — `{{ userInput }}` is safe by default.

```typescript
// ✅ Safe — Angular escapes this
template: `<p>{{ comment }}</p>`

// ❌ UNSAFE — bypasses Angular's sanitization
template: `<p [innerHTML]="comment"></p>`

// ✅ Safe HTML rendering when genuinely needed
@Component({ ... })
export class RichTextComponent {
  private readonly sanitizer = inject(DomSanitizer);
  readonly content = input.required<string>();
  readonly safeContent = computed(() =>
    this.sanitizer.sanitize(SecurityContext.HTML, this.content()) ?? ''
  );
}
// template: <div [innerHTML]="safeContent()"></div>
```

### Dangerous APIs to Avoid
```typescript
// ❌ Never use these without explicit Security team review
this.sanitizer.bypassSecurityTrustHtml(html);
this.sanitizer.bypassSecurityTrustUrl(url);
this.sanitizer.bypassSecurityTrustResourceUrl(url);
this.sanitizer.bypassSecurityTrustScript(script);
this.sanitizer.bypassSecurityTrustStyle(css);

// ❌ Never inject user content into style attributes
element.style.cssText = userInput;
```

---

## CSRF Protection

```typescript
// Angular's HttpClient automatically reads the XSRF-TOKEN cookie
// and sends it as X-XSRF-TOKEN header on all non-GET requests
// when using withXsrfConfiguration():

provideHttpClient(
  withXsrfConfiguration({
    cookieName: 'XSRF-TOKEN',     // must match server config
    headerName: 'X-XSRF-TOKEN'
  })
)
```

---

## JWT & Authentication

```typescript
// ✅ Store tokens in httpOnly cookies — server sets them on login
// Never handle token strings in TypeScript code

// ❌ WRONG — token in localStorage
localStorage.setItem('access_token', jwt);

// ❌ WRONG — token in memory (lost on refresh)
private token = jwt;

// ✅ The server sets the cookie — the browser sends it automatically
// Angular code only needs to know: "is the user authenticated?"

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly _isAuthenticated = signal(false);
  readonly isAuthenticated = this._isAuthenticated.asReadonly();

  login(credentials: LoginCredentials): Observable<void> {
    return this.http.post<void>('/api/auth/login', credentials, {
      withCredentials: true // sends/receives cookies
    }).pipe(tap(() => this._isAuthenticated.set(true)));
  }

  logout(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}, {
      withCredentials: true
    }).pipe(tap(() => this._isAuthenticated.set(false)));
  }

  refreshToken(): Observable<void> {
    return this.http.post<void>('/api/auth/refresh', {}, {
      withCredentials: true
    });
  }
}
```

---

## Auth Interceptor (Token Refresh)

```typescript
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private isRefreshing = false;
  private readonly refreshSubject = new BehaviorSubject<boolean>(false);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && !req.url.includes('/auth/')) {
          return this.handle401(req, next);
        }
        return throwError(() => error);
      })
    );
  }

  private handle401(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (this.isRefreshing) {
      return this.refreshSubject.pipe(
        filter(Boolean),
        take(1),
        switchMap(() => next.handle(req))
      );
    }

    this.isRefreshing = true;
    this.refreshSubject.next(false);

    return this.authService.refreshToken().pipe(
      switchMap(() => {
        this.isRefreshing = false;
        this.refreshSubject.next(true);
        return next.handle(req);
      }),
      catchError(err => {
        this.isRefreshing = false;
        this.router.navigate(['/login']);
        return throwError(() => err);
      })
    );
  }
}
```

---

## OAuth 2.0 / OIDC with PKCE

```typescript
// Use angular-oauth2-oidc library for OAuth/OIDC flows
// Never implement PKCE manually

import { provideOAuthClient, OAuthService } from 'angular-oauth2-oidc';

// app.config.ts
provideOAuthClient({
  resourceServer: {
    allowedUrls: [environment.apiUrl],
    sendAccessToken: true
  }
})

// auth.service.ts
@Injectable({ providedIn: 'root' })
export class OidcAuthService {
  private readonly oauthService = inject(OAuthService);

  configure(): void {
    this.oauthService.configure({
      issuer: environment.oidcIssuer,
      clientId: environment.clientId,
      redirectUri: window.location.origin + '/callback',
      scope: 'openid profile email',
      responseType: 'code',
      useSilentRefresh: true,
      silentRefreshTimeout: 5000,
      clearHashAfterLogin: true,
      // PKCE is enabled by default in angular-oauth2-oidc v12+
    });
  }
}
```

---

## Input Validation

```typescript
// Validate at the form level AND the service level
// Never trust client-side validation alone — the server must validate too

// Reactive form validators
readonly form = new FormGroup({
  email: new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email, Validators.maxLength(254)]
  }),
  amount: new FormControl<number | null>(null, {
    validators: [Validators.required, Validators.min(0.01), Validators.max(999999)]
  }),
  comment: new FormControl('', {
    validators: [Validators.maxLength(500), noScriptTagsValidator]
  })
});

// Custom validator — blocks script injection attempts
export function noScriptTagsValidator(control: AbstractControl): ValidationErrors | null {
  const scriptPattern = /<script[\s\S]*?>[\s\S]*?<\/script>/gi;
  return scriptPattern.test(control.value ?? '')
    ? { scriptTag: true }
    : null;
}
```

---

## Sensitive Data Rules

```typescript
// ❌ Never log sensitive data
console.log('Login response:', response); // may contain tokens
console.log('User:', user);               // may contain PII

// ✅ Log only non-sensitive identifiers
console.log(`User ${user.id} logged in at ${new Date().toISOString()}`);

// ❌ Never put sensitive data in URL query parameters (visible in logs, history, Referer header)
router.navigate(['/dashboard'], { queryParams: { token: jwt } });

// ✅ Use Angular Router state (not visible in URL)
router.navigate(['/dashboard'], { state: { returnUrl: '/profile' } });

// ❌ Never store PII in localStorage (accessible by any JS on the page)
localStorage.setItem('user_ssn', ssn);
localStorage.setItem('user_dob', dob);
```

---

## Content Security Policy (CSP)

Configure in `index.html` or server headers:
```html
<!-- Development CSP -->
<meta http-equiv="Content-Security-Policy"
  content="
    default-src 'self';
    script-src 'self';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https:;
    connect-src 'self' https://api.example.com;
    font-src 'self' https://fonts.gstatic.com;
    frame-ancestors 'none';
    base-uri 'self';
    form-action 'self';
  ">
```

Code that violates CSP (and must be avoided):
```typescript
// ❌ eval() — violates script-src
eval(userCode);

// ❌ new Function() — violates script-src
new Function('return ' + expression)();

// ❌ Inline styles set via JS — violates style-src without 'unsafe-inline'
element.setAttribute('style', dynamicStyles);

// ✅ Use Angular's Renderer2 for style manipulation
renderer.setStyle(element, 'color', value);
```
