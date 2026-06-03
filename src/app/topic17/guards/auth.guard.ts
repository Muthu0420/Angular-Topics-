// ============================================================
// authGuard + adminGuard — Function-based route guards (Angular 15+)
// ============================================================

import { inject }           from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService }      from '../services/auth.service';

// Any logged-in user can access
export const authGuard: CanActivateFn = (_route, state) => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) return true;

  // Not logged in → redirect to login, return URL preserve pannuvom
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};

// Only admin role can access
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn() && auth.isAdmin()) return true;

  return auth.isLoggedIn()
    ? router.createUrlTree(['/forbidden'])   // logged in but not admin
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
