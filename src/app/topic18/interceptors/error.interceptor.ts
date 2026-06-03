// ============================================================
// errorInterceptor — Global HTTP error handling
// 401 → auto logout + redirect
// 0   → network error toast
// 500 → server error toast
// ============================================================

import { inject }                from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError }            from 'rxjs/operators';
import { throwError }            from 'rxjs';
import { AuthService }           from '../../topic17/services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {

      if (err.status === 401) {
        // Token expired or invalid → auto logout
        auth.logout();
        console.warn('[ErrorInterceptor] 401 — auto logout triggered');
        // Real app-la: router.navigate(['/login']) call pannuvom
      }

      if (err.status === 0) {
        console.error('[ErrorInterceptor] Network error — server unreachable');
        // Real app-la: toast service use panni notify pannuvom
      }

      if (err.status >= 500) {
        console.error(`[ErrorInterceptor] Server error ${err.status}`);
        // Real app-la: error reporting service (Sentry etc.) call pannuvom
      }

      return throwError(() => err);   // downstream-ku error propagate
    })
  );
};
