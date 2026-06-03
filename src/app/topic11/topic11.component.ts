// ============================================================
// TOPIC 11: Observables — Subject types, Hot/Cold, Patterns
// ------------------------------------------------------------
// Topic 10 la Promise vs Observable paarthom — basics.
// Topic 07 la BehaviorSubject briefly use panninom.
// Ippo OBSERVABLE deep dive!
//
// Concepts:
//  1. Subject types        — Subject, BehaviorSubject, ReplaySubject, AsyncSubject
//  2. Hot vs Cold          — execution sharing
//  3. takeUntil pattern    — clean unsubscription
//  4. share / shareReplay  — multicasting
//  5. Real patterns        — event bus, state management
// ============================================================

import {
  Component, inject, OnInit, OnDestroy,
  signal, computed
} from '@angular/core';
import { CommonModule, SlicePipe } from '@angular/common';
import { FormsModule }     from '@angular/forms';
import {
  Subject, Subscription, Observable
} from 'rxjs';
import { takeUntil }       from 'rxjs/operators';
import {
  SubjectDemoService, Notification
} from './services/subject-demo.service';

@Component({
  selector:   'app-topic11',
  standalone:  true,
  imports:    [CommonModule, FormsModule, SlicePipe],
  template: `
    <div class="box">
      <h2>Topic 11: Observables Deep Dive</h2>

      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1A: Subject — Event Bus
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ Subject — Event Bus (no initial value, no history)</h3>

        <pre class="code">{{ subjectCode }}</pre>

        <div class="demo-row">
          <button class="btn blue"   (click)="emitEvent('Task added!', 'info')">Emit Info</button>
          <button class="btn orange" (click)="emitEvent('Low battery!', 'warn')">Emit Warn</button>
          <button class="btn red"    (click)="emitEvent('Server error!', 'error')">Emit Error</button>
          <button class="btn gray"   (click)="eventLog.set([])">Clear</button>
        </div>

        <div class="event-terminal">
          <div *ngFor="let e of eventLog() | slice:0:8"
               class="event-row" [class]="'ev-' + e.type">
            <span class="ev-time">{{ e.time }}</span>
            <span class="ev-type">{{ e.type.toUpperCase() }}</span>
            <span class="ev-msg">{{ e.message }}</span>
          </div>
          <p *ngIf="eventLog().length === 0" class="ev-empty">
            Subject emit agala — no history! Subscribe pannina mattum future events kedaikum.
          </p>
        </div>

        <div class="late-demo">
          <button class="btn gray sm" (click)="addLateSubscriber()">
            Add Late Subscriber ({{ lateSubCount() }} active)
          </button>
          <p class="note">
            Late subscriber — avan subscribe panna munn emit aana values kedaikadu!
            Subject = no memory.
          </p>
          <div *ngFor="let s of lateSubLogs()" class="late-log">{{ s }}</div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1B: BehaviorSubject — State with current value
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ BehaviorSubject — Always has current value</h3>

        <pre class="code">{{ behaviorCode }}</pre>

        <div class="counter-section">
          <div class="counter-display">
            <div class="count-big">{{ count() }}</div>
            <div class="count-computed">
              Double: {{ doubled() }} | Positive: {{ isPositive() ? '✅' : '❌' }}
            </div>
          </div>
          <div class="counter-btns">
            <button class="btn red"   (click)="svc.decrementCount()">−</button>
            <button class="btn gray"  (click)="svc.resetCount()">0</button>
            <button class="btn blue"  (click)="svc.incrementCount()">+</button>
          </div>
          <div class="sync-read">
            <code>.value</code> sync read:
            <strong>{{ svc.currentCount }}</strong>
            (no subscribe needed!)
          </div>
        </div>

        <!-- Late subscriber BehaviorSubject — GETS current value -->
        <div class="late-demo">
          <button class="btn gray sm" (click)="addBehaviorLateSubscriber()">
            Add Late BehaviorSubject Subscriber
          </button>
          <p class="note">
            BehaviorSubject late subscriber → immediately current value kedaikum!
            Subject-la agadu. ✨
          </p>
          <div *ngFor="let s of behaviorLateLogs()" class="late-log">{{ s }}</div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1C: ReplaySubject — N values history
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ ReplaySubject — Buffers last N values</h3>

        <pre class="code">{{ replayCode }}</pre>

        <div class="demo-row">
          <button class="btn blue" (click)="addLog('User logged in')">Log: Login</button>
          <button class="btn blue" (click)="addLog('Task created')">Log: Task</button>
          <button class="btn blue" (click)="addLog('File uploaded')">Log: Upload</button>
          <button class="btn gray sm" (click)="addReplayLateSubscriber()">
            Subscribe Late (gets last 5!)
          </button>
        </div>

        <div class="replay-logs">
          <div class="replay-title">Current log$ stream:</div>
          <div *ngFor="let l of replayLogs()" class="replay-row">{{ l }}</div>
          <p *ngIf="replayLogs().length === 0" class="ev-empty">Click Log buttons to add entries</p>
        </div>

        <div *ngIf="replayLateLogs().length > 0" class="late-demo">
          <strong>Late subscriber received (buffered history):</strong>
          <div *ngFor="let l of replayLateLogs()" class="late-log">{{ l }}</div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1D: AsyncSubject
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ AsyncSubject — Only last value, only on complete()</h3>

        <pre class="code">{{ asyncSubjectCode }}</pre>

        <button class="btn blue" (click)="runAsyncTask()" [disabled]="asyncRunning()">
          {{ asyncRunning() ? 'Running... (1.5s)' : 'Run AsyncSubject Task' }}
        </button>

        <div class="async-result" *ngIf="asyncResult()">
          Result: <strong>{{ asyncResult() }}</strong>
        </div>
        <p class="note">
          Multiple .next() calls — only LAST one emitted, only AFTER .complete()!
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 2: takeUntil — Clean Unsubscription Pattern
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>5️⃣ takeUntil — The Cleanest Unsubscription Pattern</h3>

        <div class="compare-row">
          <div class="compare-box">
            <div class="box-title bad">❌ Manual sub tracking (messy)</div>
            <pre class="code-sm">{{ manualUnsubCode }}</pre>
          </div>
          <div class="compare-box">
            <div class="box-title good">✅ takeUntil pattern (clean)</div>
            <pre class="code-sm">{{ takeUntilCode }}</pre>
          </div>
        </div>

        <!-- Live demo -->
        <div class="demo-row">
          <button class="btn blue"
                  (click)="startTakeUntilDemo()"
                  [disabled]="takeUntilActive()">
            Start Counter
          </button>
          <button class="btn red"
                  (click)="stopTakeUntilDemo()"
                  [disabled]="!takeUntilActive()">
            Destroy (emit destroy$)
          </button>
        </div>

        <div class="counter-display" *ngIf="takeUntilValue() >= 0">
          takeUntil counter: <strong>{{ takeUntilValue() }}</strong>
          <span *ngIf="!takeUntilActive()" class="stopped-badge">STOPPED ✅</span>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 3: Subject type comparison
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>6️⃣ Subject Types — Quick Reference</h3>
        <table class="ref-table">
          <tr>
            <th>Type</th><th>Initial Value</th>
            <th>Late Subscriber Gets</th><th>Use Case</th>
          </tr>
          <tr *ngFor="let r of subjectRows" [class.highlight-row]="r.highlight">
            <td><code>{{ r.type }}</code></td>
            <td class="center">{{ r.initial }}</td>
            <td>{{ r.lateGets }}</td>
            <td class="use">{{ r.use }}</td>
          </tr>
        </table>
      </section>

    </div>
  `,
  styles: [`
    .box          { font-family:Arial,sans-serif; padding:20px; max-width:800px; margin:auto; }
    h2            { color:#3f51b5; margin-bottom:16px; }
    h3            { color:#e65100; margin-bottom:10px; font-size:15px; }
    .card         { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                    padding:16px; margin-bottom:16px; }
    pre.code      { background:#263238; color:#cfd8dc; padding:12px; border-radius:6px;
                    font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:0 0 12px; }
    pre.code-sm   { background:#263238; color:#cfd8dc; padding:8px; border-radius:5px;
                    font-size:10px; white-space:pre-wrap; margin:0; }
    code          { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .demo-row     { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px; }
    .btn          { padding:7px 14px; border:none; border-radius:5px; cursor:pointer;
                    font-size:13px; color:white; white-space:nowrap; }
    .btn.blue     { background:#3f51b5; }
    .btn.orange   { background:#fb8c00; }
    .btn.red      { background:#e53935; }
    .btn.gray     { background:#757575; }
    .btn.sm       { font-size:12px; padding:5px 10px; }
    .btn:disabled { opacity:0.4; cursor:not-allowed; }
    .note         { font-size:12px; color:#757575; margin:6px 0; }

    /* Event terminal */
    .event-terminal { background:#1e272e; border-radius:6px; padding:10px;
                      min-height:60px; max-height:180px; overflow-y:auto; margin-bottom:8px; }
    .event-row    { display:flex; gap:10px; padding:3px 0; font-size:12px; font-family:monospace;
                    border-bottom:1px solid #2d3436; }
    .ev-time      { color:#636e72; min-width:72px; }
    .ev-type      { min-width:55px; font-weight:bold; }
    .ev-info .ev-type   { color:#74b9ff; }
    .ev-warn .ev-type   { color:#fdcb6e; }
    .ev-error .ev-type  { color:#ff7675; }
    .ev-msg       { color:#dfe6e9; flex:1; }
    .ev-empty     { color:#546e7a; font-size:12px; font-style:italic; margin:8px 0; }

    /* Late subscriber */
    .late-demo    { margin-top:8px; padding:10px; background:#f5f5f5; border-radius:5px; }
    .late-log     { font-size:11px; color:#1565c0; font-family:monospace;
                    padding:2px 0; border-bottom:1px solid #e8eaf6; }

    /* Counter */
    .counter-section { display:flex; align-items:center; gap:16px; flex-wrap:wrap; margin-bottom:10px; }
    .counter-display { background:white; border:2px solid #3f51b5; border-radius:8px;
                       padding:12px 20px; text-align:center; min-width:140px; }
    .count-big    { font-size:48px; font-weight:bold; color:#3f51b5; line-height:1; }
    .count-computed{ font-size:12px; color:#757575; margin-top:4px; }
    .counter-btns { display:flex; gap:8px; }
    .sync-read    { background:#e8f5e9; padding:8px 12px; border-radius:5px;
                    font-size:13px; border:1px solid #a5d6a7; }

    /* Replay logs */
    .replay-logs  { background:#263238; border-radius:5px; padding:10px; margin:8px 0; }
    .replay-title { color:#90a4ae; font-size:11px; margin-bottom:6px; }
    .replay-row   { color:#80cbc4; font-size:11px; font-family:monospace;
                    padding:2px 0; border-bottom:1px solid #37474f; }

    /* AsyncSubject */
    .async-result { background:#e8f5e9; padding:10px 12px; border-radius:5px;
                    margin-top:8px; font-size:13px; color:#1b5e20; }

    /* Compare boxes */
    .compare-row  { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px; }
    .compare-box  { border-radius:6px; overflow:hidden; border:1px solid #e0e0e0; }
    .box-title    { padding:6px 10px; font-size:11px; font-weight:bold; background:#37474f; color:white; }
    .box-title.bad  { background:#c62828; }
    .box-title.good { background:#2e7d32; }

    /* takeUntil counter */
    .stopped-badge { background:#c8e6c9; color:#2e7d32; padding:2px 8px;
                     border-radius:10px; font-size:11px; margin-left:8px; }

    /* Ref table */
    .ref-table    { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:7px 10px; border-bottom:1px solid #eee; }
    .highlight-row td { background:#e8f5e9; }
    .center       { text-align:center; }
    .use          { color:#555; font-style:italic; }
  `]
})
export class Topic11Component implements OnInit, OnDestroy {

  svc = inject(SubjectDemoService);

  // ── Subject state ─────────────────────────────────────────
  eventLog        = signal<Notification[]>([]);
  lateSubCount    = signal(0);
  lateSubLogs     = signal<string[]>([]);
  private lateSubs: Subscription[] = [];

  // ── BehaviorSubject state ──────────────────────────────────
  count       = signal(0);
  doubled     = computed(() => this.count() * 2);
  isPositive  = computed(() => this.count() > 0);
  behaviorLateLogs = signal<string[]>([]);

  // ── ReplaySubject state ────────────────────────────────────
  replayLogs      = signal<string[]>([]);
  replayLateLogs  = signal<string[]>([]);

  // ── AsyncSubject state ─────────────────────────────────────
  asyncResult     = signal('');
  asyncRunning    = signal(false);

  // ── takeUntil pattern ──────────────────────────────────────
  // destroy$ — component destroy panna emit pannuvoam
  private destroy$ = new Subject<void>();
  takeUntilValue  = signal(-1);
  takeUntilActive = signal(false);
  private takeUntilSub: Subscription | null = null;

  // ── Main subscriptions ─────────────────────────────────────
  private subs: Subscription[] = [];

  ngOnInit(): void {
    // Subject events subscribe
    this.subs.push(
      this.svc.events$.subscribe(e => {
        this.eventLog.update(logs => [e, ...logs].slice(0, 20));
      })
    );

    // BehaviorSubject count subscribe
    this.subs.push(
      this.svc.count$.subscribe(n => this.count.set(n))
    );

    // ReplaySubject log subscribe
    this.subs.push(
      this.svc.log$.subscribe(l => {
        this.replayLogs.update(logs => [...logs.slice(-4), l]);
      })
    );

    console.log('%c Topic11: Observables loaded!', 'color:#1b5e20;font-weight:bold');
  }

  ngOnDestroy(): void {
    // Pattern 1: Manual array cleanup
    this.subs.forEach(s => s.unsubscribe());
    this.lateSubs.forEach(s => s.unsubscribe());

    // Pattern 2: takeUntil — destroy$ emit pannuvoam
    this.destroy$.next();
    this.destroy$.complete();

    this.takeUntilSub?.unsubscribe();
  }

  // ── Subject methods ───────────────────────────────────────
  emitEvent(msg: string, type: Notification['type']): void {
    this.svc.emitEvent(msg, type);
    this.svc.addLog(msg); // ReplaySubject-lum add
  }

  addLateSubscriber(): void {
    const subNum = this.lateSubCount() + 1;
    this.lateSubCount.set(subNum);

    // Late subscribe — past events kedaikadu!
    const sub = this.svc.events$.subscribe(e => {
      this.lateSubLogs.update(logs => [
        `Sub#${subNum} received: "${e.message}" at ${e.time}`,
        ...logs
      ].slice(0, 6));
    });
    this.lateSubs.push(sub);
  }

  // ── BehaviorSubject methods ───────────────────────────────
  addBehaviorLateSubscriber(): void {
    // BehaviorSubject — subscribe panna immediately current value!
    const now = new Date().toLocaleTimeString('en-IN', { hour12: false });
    const sub = this.svc.count$.subscribe(val => {
      this.behaviorLateLogs.update(logs => [
        `[${now}] Late subscriber got: ${val}`,
        ...logs
      ].slice(0, 4));
    });
    // Auto cleanup after 5s
    setTimeout(() => sub.unsubscribe(), 5000);
  }

  // ── ReplaySubject methods ──────────────────────────────────
  addLog(msg: string): void { this.svc.addLog(msg); }

  addReplayLateSubscriber(): void {
    const logs: string[] = [];
    // Late subscribe — last 5 buffered values IMMEDIATELY kedaikum!
    const sub = this.svc.log$.subscribe(l => logs.push(l));
    sub.unsubscribe(); // just read buffer, then done
    this.replayLateLogs.set(logs);
  }

  // ── AsyncSubject methods ──────────────────────────────────
  runAsyncTask(): void {
    this.asyncResult.set('');
    this.asyncRunning.set(true);
    this.svc.runAsyncTask();
    const sub = this.svc.asyncResult$.subscribe({
      next:     val => this.asyncResult.set(val),
      complete: ()  => this.asyncRunning.set(false),
    });
    this.subs.push(sub);
  }

  // ── takeUntil demo ────────────────────────────────────────
  startTakeUntilDemo(): void {
    this.takeUntilValue.set(0);
    this.takeUntilActive.set(true);

    // takeUntil(destroy$) — destroy$ emit aana auto-unsubscribe!
    this.takeUntilSub = this.svc.getColdObservable().pipe(
      takeUntil(this.destroy$)
    ).subscribe(n => this.takeUntilValue.set(n));
  }

  stopTakeUntilDemo(): void {
    // destroy$ emit panna → takeUntil trigger → auto unsubscribe!
    this.destroy$.next();
    this.takeUntilActive.set(false);
    // Reset for re-use
    // Note: Subject-la complete() call agala so re-use possible
  }

  // ── Code strings ──────────────────────────────────────────

  subjectCode = `// Subject — no initial value, no history
const events$ = new Subject<string>();

// Emit
events$.next('Task added!');

// Subscribe — future values only!
events$.subscribe(val => console.log(val));
// Late subscriber — past values kedaikadu!

// Expose as read-only
readonly stream$ = events$.asObservable();`;

  behaviorCode = `// BehaviorSubject — needs initial value
const count$ = new BehaviorSubject<number>(0);

// .value — sync read, no subscribe needed!
console.log(count$.value);  // 0

// Update
count$.next(count$.value + 1);

// Subscribe — IMMEDIATELY gets current value!
count$.subscribe(v => console.log(v));  // logs: 0 immediately`;

  replayCode = `// ReplaySubject — last N values buffer
const log$ = new ReplaySubject<string>(5);  // 5 values buffer

log$.next('Event 1');
log$.next('Event 2');
log$.next('Event 3');

// Late subscriber — last 5 immediately!
log$.subscribe(v => console.log(v));
// Logs: Event 1, Event 2, Event 3 — all 3!`;

  asyncSubjectCode = `// AsyncSubject — only LAST value, only on complete()!
const result$ = new AsyncSubject<string>();

result$.next('First');   // ← ignored
result$.next('Second');  // ← ignored
result$.next('Final');   // ← THIS will emit

result$.complete();      // ← only NOW 'Final' emits to subscribers!

result$.subscribe(v => console.log(v)); // 'Final'`;

  manualUnsubCode = `// Messy — track each sub manually
private sub1!: Subscription;
private sub2!: Subscription;
private sub3!: Subscription;

ngOnInit() {
  this.sub1 = obs1$.subscribe(...);
  this.sub2 = obs2$.subscribe(...);
  this.sub3 = obs3$.subscribe(...);
}

ngOnDestroy() {
  this.sub1.unsubscribe();
  this.sub2.unsubscribe();
  this.sub3.unsubscribe(); // forget panna leak!
}`;

  takeUntilCode = `// Clean — ONE destroy$ signal, all subs stop!
private destroy$ = new Subject<void>();

ngOnInit() {
  obs1$.pipe(takeUntil(this.destroy$))
    .subscribe(...);
  obs2$.pipe(takeUntil(this.destroy$))
    .subscribe(...);
  obs3$.pipe(takeUntil(this.destroy$))
    .subscribe(...);
}

ngOnDestroy() {
  this.destroy$.next();    // all stop!
  this.destroy$.complete();
}`;

  subjectRows = [
    { type: 'Subject',          initial: '❌',  lateGets: 'Nothing (no memory)',    use: 'Event bus, user actions',     highlight: false },
    { type: 'BehaviorSubject',  initial: '✅',  lateGets: 'Current value (1)',       use: 'UI state, form state',         highlight: true  },
    { type: 'ReplaySubject(N)', initial: '❌',  lateGets: 'Last N values',           use: 'Activity log, undo history',   highlight: false },
    { type: 'AsyncSubject',     initial: '❌',  lateGets: 'Last value (on complete)','use': 'HTTP-like — one final result', highlight: false },
  ];
}
