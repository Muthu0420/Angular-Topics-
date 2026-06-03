// ============================================================
// SubjectDemoService — All 4 Subject types demonstrate
// ------------------------------------------------------------
// Subject types:
//  Subject        — no initial value, no history
//  BehaviorSubject — initial value, latest value remember
//  ReplaySubject   — N past values remember, late subscribers get them
//  AsyncSubject    — only LAST value, complete aana emit
// ============================================================

import { Injectable } from '@angular/core';
import {
  Subject, BehaviorSubject, ReplaySubject, AsyncSubject,
  Observable, interval
} from 'rxjs';
import { map, takeUntil, share, shareReplay } from 'rxjs/operators';

export interface Notification {
  id:      number;
  message: string;
  type:    'info' | 'warn' | 'error';
  time:    string;
}

@Injectable({ providedIn: 'root' })
export class SubjectDemoService {

  // ── Subject — no initial, no history ─────────────────────
  // Event bus maadiri — emit pannuvom, subscribers receive pannuvom
  private _events$ = new Subject<Notification>();
  events$ = this._events$.asObservable();   // read-only expose

  emitEvent(message: string, type: Notification['type'] = 'info'): void {
    this._events$.next({
      id:      Date.now(),
      message, type,
      time:    new Date().toLocaleTimeString('en-IN', { hour12: false })
    });
  }

  // ── BehaviorSubject — initial value, always has current ──
  // UI state maadiri — current value always access pannalam
  private _count$ = new BehaviorSubject<number>(0);
  count$          = this._count$.asObservable();

  get currentCount(): number { return this._count$.value; } // .value sync read!

  incrementCount(): void { this._count$.next(this._count$.value + 1); }
  decrementCount(): void { this._count$.next(this._count$.value - 1); }
  resetCount():    void  { this._count$.next(0); }

  // ── ReplaySubject — last N values buffer ─────────────────
  // Late subscribers also get buffered history
  private _log$ = new ReplaySubject<string>(5);  // last 5 values buffer
  log$          = this._log$.asObservable();

  addLog(msg: string): void {
    const time = new Date().toLocaleTimeString('en-IN', { hour12: false });
    this._log$.next(`[${time}] ${msg}`);
  }

  // ── AsyncSubject — only last value on complete ────────────
  private _asyncResult$ = new AsyncSubject<string>();
  asyncResult$          = this._asyncResult$.asObservable();

  runAsyncTask(): void {
    // Multiple next() — only last one emit aagum, on complete!
    this._asyncResult$.next('Result 1 (will be ignored)');
    this._asyncResult$.next('Result 2 (will be ignored)');
    setTimeout(() => {
      this._asyncResult$.next('Final Result! ✅ (only this emits)');
      this._asyncResult$.complete();  // ← inga mattum emit aagum!
    }, 1500);
  }

  // ── Hot vs Cold demo ──────────────────────────────────────

  // COLD — each subscribe panna new execution
  getColdObservable(): Observable<number> {
    return new Observable(observer => {
      console.log('Cold: New execution started!');
      let i = 0;
      const timer = setInterval(() => observer.next(i++), 500);
      return () => clearInterval(timer);  // cleanup on unsubscribe
    });
  }

  // HOT — share() use panna single execution, multiple subscribers
  private _hot$ = interval(500).pipe(
    map(i => i),
    share()         // ← single source, shared to all subscribers
  );
  getHotObservable(): Observable<number> { return this._hot$; }

  // shareReplay — hot + N values replay for late subscribers
  private _sharedReplay$ = interval(500).pipe(
    map(i => i),
    shareReplay(3)  // ← last 3 values replay to late subscribers
  );
  getSharedReplay$(): Observable<number> { return this._sharedReplay$; }
}
