// ============================================================
// LoadingService — global HTTP loading state
// Interceptor idha use pannum — increment/decrement pannum.
// Any component-la inject panni isLoading() show pannalam.
// ============================================================

import { Injectable, signal, computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private _count    = signal(0);
  isLoading         = computed(() => this._count() > 0);
  activeRequests    = this._count.asReadonly();

  increment(): void { this._count.update(n => n + 1); }
  decrement(): void { this._count.update(n => Math.max(0, n - 1)); }
}
