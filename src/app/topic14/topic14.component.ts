// ============================================================
// TOPIC 14: Lifecycle Hooks — Complete Guide
// ------------------------------------------------------------
// Every Angular component has a lifecycle — create → update → destroy.
// Angular specific moments-la callback pannum — idhu thaan lifecycle hooks.
//
// Concepts:
//  1. Hook execution order    — timing diagram
//  2. constructor vs ngOnInit — difference + common mistake
//  3. ngOnChanges             — @Input change detect, SimpleChanges
//  4. ngAfterViewInit         — @ViewChild ready
//  5. ngOnDestroy             — cleanup pattern
//  6. ngDoCheck               — custom CD (use sparingly)
// ============================================================

import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ViewChild, ElementRef, signal, inject
} from '@angular/core';
import { CommonModule }   from '@angular/common';
import { FormsModule }    from '@angular/forms';
import {
  LifecycleChildComponent
} from './lifecycle-child.component';
import { interval, Subject } from 'rxjs';
import { takeUntil }         from 'rxjs/operators';

@Component({
  selector:   'app-topic14',
  standalone:  true,
  imports:    [CommonModule, FormsModule, LifecycleChildComponent],
  template: `
    <div class="box">
      <h2>Topic 14: Lifecycle Hooks</h2>
      <p class="subtitle">
        Component create → update → destroy — oru hook miss pannaa bugs varum!
      </p>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 1: Lifecycle order
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>⏱️ Lifecycle Hook Execution Order</h3>

        <div class="order-flow">
          <div *ngFor="let h of hookOrder; let i = index" class="flow-item">
            <div class="flow-box" [class]="h.phase">
              <div class="flow-num">{{ i + 1 }}</div>
              <div class="flow-name">{{ h.name }}</div>
              <div class="flow-when">{{ h.when }}</div>
            </div>
            <div class="flow-arrow" *ngIf="i < hookOrder.length - 1">↓</div>
          </div>
        </div>

        <div class="phase-legend">
          <span class="legend-dot create"></span> Create (once)
          <span class="legend-dot update"></span> Update (on changes)
          <span class="legend-dot destroy"></span> Destroy (once)
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 2: constructor vs ngOnInit
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ constructor vs ngOnInit — Common Mistake!</h3>
        <pre class="code">{{ constructorCode }}</pre>
        <div class="compare-row">
          <div class="compare-box bad">
            <div class="box-label">❌ constructor-la API call</div>
            <pre class="code-sm">{{ constructorBadCode }}</pre>
          </div>
          <div class="compare-box good">
            <div class="box-label">✅ ngOnInit-la API call</div>
            <pre class="code-sm">{{ constructorGoodCode }}</pre>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 3: ngOnChanges — live demo
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ ngOnChanges — &#64;Input change detect panna</h3>
        <pre class="code">{{ onChangesCode }}</pre>

        <p class="note">
          Child component-ku &#64;Input pass panrom — change panna ngOnChanges fire aagum. Hook log kaanum:
        </p>

        <div class="controls-row">
          <div class="control-group">
            <label>Value: <strong>{{ childValue() }}</strong></label>
            <div class="btn-row">
              <button class="btn gray sm" (click)="childValue.set(childValue() - 1)">−</button>
              <button class="btn gray sm" (click)="childValue.set(childValue() + 1)">+</button>
            </div>
          </div>
          <div class="control-group">
            <label>Label:</label>
            <input [(ngModel)]="childLabel" class="input-sm"
                   placeholder="type to change..." />
          </div>
          <div class="control-group">
            <button class="btn red sm" (click)="toggleChild()">
              {{ showChild() ? '🗑️ Destroy Child' : '✨ Create Child' }}
            </button>
          </div>
        </div>

        <app-lifecycle-child
          *ngIf="showChild()"
          [value]="childValue()"
          [label]="childLabel"
          (hookFired)="onHookFired($event)">
        </app-lifecycle-child>

        <div class="hook-summary" *ngIf="lastHook()">
          Last fired: <strong class="hook-badge">{{ lastHook() }}</strong>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 4: ngAfterViewInit — ViewChild
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ ngAfterViewInit — &#64;ViewChild ready aagum</h3>
        <pre class="code">{{ viewInitCode }}</pre>

        <div class="view-demo">
          <input #demoInput placeholder="ngAfterViewInit-la focus set aagum!" class="view-input" />
          <button class="btn blue sm" (click)="focusInput()">Focus via &#64;ViewChild</button>
          <button class="btn blue sm" (click)="animateBox()">Animate Box</button>
        </div>

        <div #animBox class="anim-box" [class.animated]="isAnimated()">
          {{ isAnimated() ? '🎉 ElementRef direct DOM access!' : 'Click Animate Box' }}
        </div>

        <p class="note">
          <strong>ngAfterViewInit-ku munn</strong> &#64;ViewChild = undefined.
          Constructor-la access panna → crash!
          Always ngAfterViewInit (or template lazy access) use pannum.
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 5: ngOnDestroy — cleanup
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ ngOnDestroy — Memory Leak Prevent Panrom</h3>
        <pre class="code">{{ destroyCode }}</pre>

        <div class="timer-demo">
          <div class="timer-display">
            <div class="timer-value">{{ timerValue() }}</div>
            <div class="timer-label">Timer (interval 500ms)</div>
          </div>
          <div class="btn-row">
            <button class="btn blue sm" (click)="startTimer()" [disabled]="timerRunning()">Start</button>
            <button class="btn red sm"  (click)="stopTimer()"  [disabled]="!timerRunning()">Stop (simulate destroy)</button>
          </div>
        </div>

        <div class="leak-compare">
          <div class="leak-box bad">
            <div class="leak-label">❌ Memory Leak</div>
            <code>interval(500).subscribe(...)</code>
            <p>Component destroy aana, timer continues in background!</p>
          </div>
          <div class="leak-box good">
            <div class="leak-label">✅ Clean</div>
            <code>pipe(takeUntil(destroy$))</code>
            <p>destroy$ emit panna → auto unsubscribe. No leak!</p>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 6: ngDoCheck
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>5️⃣ ngDoCheck — Custom Change Detection (⚠️ Use Sparingly)</h3>
        <pre class="code">{{ doCheckCode }}</pre>
        <div class="warning-box">
          ⚠️ <strong>Performance Warning:</strong> ngDoCheck — EVERY change detection cycle-la fire aagum.
          Mouse move, keypress, timer — everything trigger pannum.
          Custom object deep comparison thevai enna neram mattum use pannum.
          <strong>99% of cases-la ngOnChanges + Signals போதும்!</strong>
        </div>
      </section>


      <!-- Quick ref -->
      <section class="card">
        <h3>📋 Hook Quick Reference</h3>
        <table class="ref-table">
          <tr><th>Hook</th><th>When</th><th>Main Use</th><th>Freq</th></tr>
          <tr *ngFor="let r of hookRef">
            <td><code>{{ r.hook }}</code></td>
            <td>{{ r.when }}</td>
            <td>{{ r.use }}</td>
            <td class="center" [class.red-txt]="r.freq === 'Every CD'">{{ r.freq }}</td>
          </tr>
        </table>
      </section>

    </div>
  `,
  styles: [`
    .box        { font-family:Arial,sans-serif; padding:20px; max-width:820px; margin:auto; }
    h2          { color:#3f51b5; margin-bottom:4px; }
    h3          { color:#e65100; margin-bottom:10px; font-size:15px; }
    .subtitle   { color:#757575; font-size:13px; margin-bottom:16px; }
    .card       { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                  padding:16px; margin-bottom:16px; }
    pre.code    { background:#263238; color:#cfd8dc; padding:12px; border-radius:6px;
                  font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:0 0 12px; }
    pre.code-sm { background:#263238; color:#cfd8dc; padding:8px; border-radius:5px;
                  font-size:10px; white-space:pre-wrap; margin:0; }
    code        { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note       { font-size:12px; color:#757575; margin:8px 0; }

    .btn        { padding:7px 14px; border:none; border-radius:5px; cursor:pointer;
                  font-size:13px; color:white; }
    .btn.blue   { background:#3f51b5; }
    .btn.gray   { background:#757575; }
    .btn.red    { background:#c62828; }
    .btn.sm     { font-size:12px; padding:5px 10px; }
    .btn:disabled { opacity:0.4; cursor:not-allowed; }
    .btn-row    { display:flex; gap:6px; }
    .input-sm   { padding:6px 10px; border:1px solid #ccc; border-radius:5px; font-size:13px; width:160px; }

    /* Lifecycle order flow */
    .order-flow { display:flex; flex-direction:column; align-items:flex-start; gap:0;
                  margin-bottom:10px; }
    .flow-item  { display:flex; flex-direction:column; align-items:flex-start; }
    .flow-box   { display:flex; align-items:center; gap:10px; padding:6px 14px;
                  border-radius:6px; min-width:300px; }
    .flow-box.create  { background:#e8f5e9; border:1px solid #a5d6a7; }
    .flow-box.update  { background:#e3f2fd; border:1px solid #90caf9; }
    .flow-box.destroy { background:#ffebee; border:1px solid #ef9a9a; }
    .flow-num   { background:#37474f; color:white; width:20px; height:20px;
                  border-radius:50%; display:flex; align-items:center; justify-content:center;
                  font-size:11px; flex-shrink:0; }
    .flow-name  { font-family:monospace; font-size:13px; font-weight:bold;
                  color:#263238; min-width:180px; }
    .flow-when  { font-size:11px; color:#546e7a; }
    .flow-arrow { padding:1px 0 1px 24px; color:#90a4ae; font-size:14px; }
    .phase-legend { display:flex; gap:16px; font-size:12px; color:#555; margin-top:6px; flex-wrap:wrap; }
    .legend-dot { display:inline-block; width:10px; height:10px; border-radius:50%; margin-right:4px; }
    .legend-dot.create  { background:#66bb6a; }
    .legend-dot.update  { background:#42a5f5; }
    .legend-dot.destroy { background:#ef5350; }

    /* Compare */
    .compare-row { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:8px; }
    .compare-box { border-radius:6px; overflow:hidden; border:1px solid #e0e0e0; }
    .box-label   { padding:6px 10px; font-size:11px; font-weight:bold; color:white; }
    .compare-box.bad .box-label  { background:#c62828; }
    .compare-box.good .box-label { background:#2e7d32; }

    /* ngOnChanges demo */
    .controls-row  { display:flex; gap:16px; flex-wrap:wrap; margin-bottom:10px; align-items:flex-end; }
    .control-group { display:flex; flex-direction:column; gap:6px; }
    .control-group label { font-size:12px; color:#555; }
    .hook-summary  { margin-top:8px; font-size:12px; color:#555; }
    .hook-badge    { background:#e8eaf6; color:#3f51b5; padding:2px 8px;
                     border-radius:10px; font-size:12px; }

    /* ViewInit demo */
    .view-demo  { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:10px; }
    .view-input { padding:8px 12px; border:2px solid #3f51b5; border-radius:5px;
                  font-size:13px; flex:1; min-width:180px; }
    .anim-box   { padding:16px; background:#e8eaf6; border-radius:8px; text-align:center;
                  font-size:14px; color:#3f51b5; transition:all 0.4s;
                  border:2px solid #c5cae9; margin-top:8px; }
    .anim-box.animated { background:#3f51b5; color:white; transform:scale(1.04); }

    /* Timer demo */
    .timer-demo   { display:flex; gap:16px; align-items:center; margin-bottom:10px; flex-wrap:wrap; }
    .timer-display{ background:#263238; color:#80cbc4; border-radius:8px;
                    padding:12px 20px; text-align:center; }
    .timer-value  { font-size:36px; font-weight:bold; font-family:monospace; line-height:1; }
    .timer-label  { font-size:10px; color:#546e7a; margin-top:4px; }
    .leak-compare { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
    .leak-box     { border-radius:6px; padding:10px; font-size:12px; }
    .leak-box.bad { background:#ffebee; border:1px solid #ef9a9a; }
    .leak-box.good{ background:#e8f5e9; border:1px solid #a5d6a7; }
    .leak-label   { font-weight:bold; margin-bottom:4px; font-size:12px; }
    .leak-box p   { color:#555; margin-top:4px; }

    /* Warning */
    .warning-box  { background:#fff3e0; border:1px solid #ffcc02; border-radius:6px;
                    padding:12px; font-size:12px; color:#e65100; line-height:1.6; }

    /* Ref table */
    .ref-table    { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:7px 10px; border-bottom:1px solid #eee; }
    .center       { text-align:center; }
    .red-txt      { color:#c62828; font-weight:bold; }
  `]
})
export class Topic14Component implements OnInit, AfterViewInit, OnDestroy {

  // ── @ViewChild refs ───────────────────────────────────────
  @ViewChild('demoInput') demoInputRef!: ElementRef<HTMLInputElement>;
  @ViewChild('animBox')   animBoxRef!: ElementRef<HTMLDivElement>;

  // ── Child control ──────────────────────────────────────────
  showChild  = signal(true);
  childValue = signal(1);
  childLabel = 'Hello';
  lastHook   = signal('');

  // ── Timer demo ────────────────────────────────────────────
  private destroy$ = new Subject<void>();
  timerValue   = signal(0);
  timerRunning = signal(false);
  isAnimated   = signal(false);

  ngOnInit(): void {
    console.log('%c Topic14: Lifecycle Hooks loaded!', 'color:#1b5e20;font-weight:bold');
  }

  ngAfterViewInit(): void {
    // @ViewChild idha mattum available — constructor-la undefined!
    if (this.demoInputRef) {
      this.demoInputRef.nativeElement.focus();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Methods ───────────────────────────────────────────────
  toggleChild(): void { this.showChild.update(v => !v); }

  onHookFired(hook: string): void { this.lastHook.set(hook); }

  focusInput(): void {
    this.demoInputRef.nativeElement.focus();
    this.demoInputRef.nativeElement.select();
  }

  animateBox(): void {
    this.isAnimated.set(true);
    setTimeout(() => this.isAnimated.set(false), 1200);
  }

  startTimer(): void {
    this.timerRunning.set(true);
    this.timerValue.set(0);
    interval(500).pipe(
      takeUntil(this.destroy$)
    ).subscribe(n => this.timerValue.set(n));
  }

  stopTimer(): void {
    this.destroy$.next();  // triggers takeUntil → unsubscribe
    this.timerRunning.set(false);
    // Re-create destroy$ so next startTimer works
    // (Subject after .next() still usable — not completed)
  }

  // ── Code strings ─────────────────────────────────────────

  constructorCode = `// Lifecycle order — remember this!
// constructor → ngOnChanges → ngOnInit → ngDoCheck
// → ngAfterContentInit → ngAfterContentChecked
// → ngAfterViewInit → ngAfterViewChecked
// (on changes: ngOnChanges → ngDoCheck → ngAfterContentChecked → ngAfterViewChecked)
// → ngOnDestroy (on component remove)`;

  constructorBadCode = `constructor(private svc: MyService) {
  // ❌ @Input values not yet set!
  // ❌ DI possible but side effects panna kudathu
  this.svc.loadData(this.userId);  // userId = undefined!
}`;

  constructorGoodCode = `// constructor — ONLY DI
constructor() {}  // or use inject()

// ngOnInit — initialization here!
ngOnInit(): void {
  // ✅ @Input values ready
  // ✅ Safe to call services
  this.svc.loadData(this.userId);  // userId available!
}`;

  onChangesCode = `// ngOnChanges — @Input change panna fire aagum
// SimpleChanges — previous + current value, firstChange flag
ngOnChanges(changes: SimpleChanges): void {
  if (changes['userId']) {
    const { previousValue, currentValue, firstChange } = changes['userId'];
    console.log(\`userId: \${previousValue} → \${currentValue}\`);

    if (!firstChange) {   // initial load skip, only real changes
      this.loadUser(currentValue);
    }
  }
}

// ⚠️ Primitive @Input → ngOnChanges trigger aagum.
// Object @Input → reference change panna mattum trigger!
// (Object property change → NOT triggered — use ngDoCheck or Signals)`;

  viewInitCode = `@ViewChild('demoInput') inputRef!: ElementRef<HTMLInputElement>;
@ViewChild(MyChildComponent) childComp!: MyChildComponent;

ngAfterViewInit(): void {
  // ✅ ViewChild available NOW — this hook-ku apparam mattum!
  this.inputRef.nativeElement.focus();
  this.inputRef.nativeElement.value = 'Ready!';

  // Child component methods call possible
  this.childComp.doSomething();
}

constructor() {
  // ❌ this.inputRef = undefined here!
}`;

  destroyCode = `private destroy$ = new Subject<void>();

ngOnInit(): void {
  // takeUntil pattern — destroy$ emit panna auto stop
  interval(1000).pipe(
    takeUntil(this.destroy$)
  ).subscribe(n => this.counter.set(n));

  // Multiple subs — same destroy$ signal
  this.svc.events$.pipe(takeUntil(this.destroy$)).subscribe(...);
  this.route.params.pipe(takeUntil(this.destroy$)).subscribe(...);
}

ngOnDestroy(): void {
  this.destroy$.next();     // ← all takeUntil subs stop!
  this.destroy$.complete(); // ← Subject cleanup

  // Also cleanup:
  clearInterval(this.timerId);          // setInterval
  document.removeEventListener(...);    // DOM events
  this.renderer.destroy();              // Renderer2
}`;

  doCheckCode = `// ngDoCheck — Every CD cycle fire aagum!
// Object property changes detect panna use panrom (rare)
private prevName = '';

ngDoCheck(): void {
  // Manual deep comparison
  if (this.user.name !== this.prevName) {
    this.prevName = this.user.name;
    this.onNameChanged();
  }
}

// ✅ Better alternative: Signals use pannum!
// signal() + effect() → automatic, efficient, no ngDoCheck needed`;

  hookOrder = [
    { name: 'constructor()',            when: 'Component instance create',            phase: 'create'  },
    { name: 'ngOnChanges()',            when: '@Input values set/changed',             phase: 'create'  },
    { name: 'ngOnInit()',               when: '@Input ready, ONE TIME init',           phase: 'create'  },
    { name: 'ngDoCheck()',              when: 'Every change detection cycle',          phase: 'update'  },
    { name: 'ngAfterContentInit()',     when: 'ng-content projected, once',            phase: 'create'  },
    { name: 'ngAfterContentChecked()', when: 'Content checked, every CD',             phase: 'update'  },
    { name: 'ngAfterViewInit()',        when: 'View + child views rendered, once',     phase: 'create'  },
    { name: 'ngAfterViewChecked()',     when: 'View checked, every CD',               phase: 'update'  },
    { name: 'ngOnDestroy()',            when: 'Component removed — cleanup!',          phase: 'destroy' },
  ];

  hookRef = [
    { hook: 'ngOnChanges',            when: '@Input change',    use: 'React to input changes, prev vs current', freq: 'Per change' },
    { hook: 'ngOnInit',               when: 'After 1st changes', use: 'API calls, subscriptions, init logic',   freq: 'Once'       },
    { hook: 'ngDoCheck',              when: 'Every CD cycle',   use: 'Custom deep object comparison (rare)',     freq: 'Every CD'   },
    { hook: 'ngAfterContentInit',     when: 'Content projected', use: '@ContentChild access',                    freq: 'Once'       },
    { hook: 'ngAfterContentChecked',  when: 'Content checked',  use: 'Rarely needed',                           freq: 'Every CD'   },
    { hook: 'ngAfterViewInit',        when: 'View rendered',    use: '@ViewChild, DOM focus, 3rd party libs',   freq: 'Once'       },
    { hook: 'ngAfterViewChecked',     when: 'View checked',     use: 'Rarely needed',                           freq: 'Every CD'   },
    { hook: 'ngOnDestroy',            when: 'Component removed', use: 'Unsubscribe, clearInterval, cleanup',     freq: 'Once'       },
  ];
}
