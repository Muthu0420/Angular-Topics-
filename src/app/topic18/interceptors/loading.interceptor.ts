// ============================================================
// loadingInterceptor — Every HTTP req panna spinner show,
// response/error vantha spinner hide. finalize() use pannuvom.
// ============================================================

import { inject }              from '@angular/core';
import { HttpInterceptorFn }   from '@angular/common/http';
import { finalize }            from 'rxjs/operators';
import { LoadingService }      from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loader = inject(LoadingService);
  loader.increment();                        // request start → count++

  return next(req).pipe(
    finalize(() => loader.decrement())       // success OR error → count--
    // finalize = try/finally maadiri — always run!
  );
};
