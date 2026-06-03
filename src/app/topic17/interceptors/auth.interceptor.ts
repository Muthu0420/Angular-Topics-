// ============================================================
// authInterceptor — Function-based HTTP interceptor (Angular 15+)
// Every outgoing HTTP request-la Bearer token attach pannuvom.
// ============================================================

import { inject }              from '@angular/core';
import { HttpInterceptorFn }   from '@angular/common/http';
import { AuthService }         from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).getToken();

  if (token) {
    // req is immutable — clone panni header add pannuvom
    const authReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
    return next(authReq);  // modified request forward pannuvom
  }

  return next(req);   // no token → request as-is
};
