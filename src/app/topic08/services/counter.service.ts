// ============================================================
// CounterService — Singleton vs Non-singleton demo
// ------------------------------------------------------------
// providedIn:'root' version = shared across all components.
// Component-level providers version = each component own instance.
// ============================================================

import { Injectable, signal, computed } from '@angular/core';
import { LoggerService } from './logger.service';
import { inject }        from '@angular/core';

@Injectable()   // NO providedIn — component decides where to provide!
export class CounterService {

  private logger = inject(LoggerService);

  // Signals use panrom — Topic 20 deep dive, ippo basics
  private _count = signal(0);

  // computed — _count change aana auto-recalculate
  count     = this._count.asReadonly();
  isPositive = computed(() => this._count() > 0);
  doubled    = computed(() => this._count() * 2);

  // Unique instance id — singleton-a illaya verify panna
  instanceId = Math.random().toString(36).slice(2, 6).toUpperCase();

  increment(source: string): void {
    this._count.update(n => n + 1);
    this.logger.log(`Count → ${this._count()}`, source, 'info');
  }

  decrement(source: string): void {
    this._count.update(n => n - 1);
    this.logger.log(`Count → ${this._count()}`, source, 'warn');
  }

  reset(source: string): void {
    this._count.set(0);
    this.logger.log('Counter reset!', source, 'success');
  }
}
