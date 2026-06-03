// ============================================================
// TOPIC 05: Pipes
// ------------------------------------------------------------
// Topic 04 la [ngClass], [ngStyle], custom directive paarthom.
// Ippo PIPES paakuvoam — template la data TRANSFORM panrom.
// {{ value | pipeName:arg1:arg2 }}
//
// Pipe = data formatting / transformation shortcut.
// Component class-la logic ezhudha thevai illai!
//
// 3 Sections:
//  1. Built-in Pipes   — date, currency, number, string pipes
//  2. async Pipe       — Observable / Promise auto-subscribe
//  3. Custom Pipes     — priorityLabel, truncate
// ============================================================

import { Component, OnInit }   from '@angular/core';
import { CommonModule,
         DatePipe,
         CurrencyPipe,
         DecimalPipe,
         PercentPipe,
         SlicePipe,
         JsonPipe,
         UpperCasePipe,
         LowerCasePipe,
         TitleCasePipe }       from '@angular/common';
import { FormsModule }         from '@angular/forms';
import { Observable, interval,
         map, take }           from 'rxjs';
import { PriorityLabelPipe }   from './pipes/priority-label.pipe';
import { TruncatePipe }        from './pipes/truncate.pipe';

interface Task {
  id:          number;
  name:        string;
  priority:    'low' | 'medium' | 'high';
  status:      'pending' | 'inprogress' | 'done';
  score:       number;
  budget:      number;
  createdAt:   Date;
  description: string;
}

@Component({
  selector:   'app-topic05',
  standalone:  true,
  imports: [
    CommonModule,
    FormsModule,
    // Built-in pipes — standalone la individually import venum
    DatePipe, CurrencyPipe, DecimalPipe, PercentPipe,
    SlicePipe, JsonPipe, UpperCasePipe, LowerCasePipe, TitleCasePipe,
    // Custom pipes
    PriorityLabelPipe,
    TruncatePipe,
  ],
  template: `
    <div class="box">
      <h2>Topic 05: Pipes</h2>
      <p class="subtitle"><code>{{ syntax }}</code> — data transform panrom, original change agadu!</p>

      <!-- ═══════════════════════════════════════════════════
           SECTION 1: BUILT-IN PIPES
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ Built-in Pipes</h3>

        <!-- STRING PIPES -->
        <div class="pipe-group">
          <h4>String Pipes</h4>
          <div class="pipe-row">
            <code>uppercase</code>
            <span>{{ sampleName | uppercase }}</span>
          </div>
          <div class="pipe-row">
            <code>lowercase</code>
            <span>{{ sampleName | lowercase }}</span>
          </div>
          <div class="pipe-row">
            <code>titlecase</code>
            <span>{{ 'angular pipes are awesome' | titlecase }}</span>
          </div>
          <div class="pipe-row">
            <code>slice:0:5</code>
            <span>"{{ sampleName | slice:0:5 }}"</span>
          </div>
        </div>

        <!-- NUMBER PIPES -->
        <div class="pipe-group">
          <h4>Number Pipes</h4>
          <div class="pipe-row">
            <code>number:'1.0-0'</code>
            <span>{{ 12345.678 | number:'1.0-0' }}</span>
          </div>
          <div class="pipe-row">
            <code>number:'1.2-3'</code>
            <span>{{ 12345.678 | number:'1.2-3' }}</span>
          </div>
          <div class="pipe-row">
            <code>percent:'1.1-1'</code>
            <span>{{ 0.856 | percent:'1.1-1' }}</span>
          </div>
          <div class="pipe-row">
            <code>currency:'INR'</code>
            <span>{{ 49999 | currency:'INR':'symbol':'1.0-0' }}</span>
          </div>
          <div class="pipe-row">
            <code>currency:'USD'</code>
            <span>{{ 49999 | currency:'USD':'symbol':'1.2-2' }}</span>
          </div>
        </div>

        <!-- DATE PIPE — most feature-rich -->
        <div class="pipe-group">
          <h4>Date Pipe — <code>{{ today | date:'short' }}</code></h4>
          <div class="pipe-row">
            <code>date:'short'</code>
            <span>{{ today | date:'short' }}</span>
          </div>
          <div class="pipe-row">
            <code>date:'mediumDate'</code>
            <span>{{ today | date:'mediumDate' }}</span>
          </div>
          <div class="pipe-row">
            <code>date:'fullDate'</code>
            <span>{{ today | date:'fullDate' }}</span>
          </div>
          <div class="pipe-row">
            <code>date:'dd/MM/yyyy'</code>
            <span>{{ today | date:'dd/MM/yyyy' }}</span>
          </div>
          <div class="pipe-row">
            <code>date:'hh:mm a'</code>
            <span>{{ today | date:'hh:mm a' }}</span>
          </div>
          <div class="pipe-row">
            <code>date:'dd MMM yyyy, h:mm a'</code>
            <span>{{ today | date:'dd MMM yyyy, h:mm a' }}</span>
          </div>
        </div>

        <!-- JSON + SLICE on arrays -->
        <div class="pipe-group">
          <h4>json &amp; slice</h4>
          <div class="pipe-row" style="align-items:flex-start">
            <code>json</code>
            <pre class="json-box">{{ sampleObj | json }}</pre>
          </div>
          <div class="pipe-row">
            <code>slice:0:2</code>
            <span>{{ tags | slice:0:2 }}</span>
            <em style="font-size:11px">(only first 2 of {{ tags.length }} tags)</em>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           SECTION 2: PIPE CHAINING + TASK TABLE
           Multiple pipes | pipe1 | pipe2 — left to right apply
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ Pipe Chaining — Task List</h3>
        <p class="note">Multiple pipes chain pannalam — left to right apply aagum</p>

        <table class="task-table">
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Priority</th>
            <th>Budget</th>
            <th>Score</th>
            <th>Created</th>
          </tr>
          <tr *ngFor="let task of tasks; let i = index">
            <td>{{ i + 1 }}</td>
            <!-- truncate | titlecase — chained! -->
            <td>{{ task.name | truncate:14 | titlecase }}</td>
            <!-- custom pipe with arg -->
            <td>{{ task.priority | priorityLabel:'emoji' }}</td>
            <!-- currency pipe -->
            <td>{{ task.budget | currency:'INR':'symbol':'1.0-0' }}</td>
            <!-- percent — score/100 -->
            <td>{{ task.score / 100 | percent }}</td>
            <!-- date pipe -->
            <td>{{ task.createdAt | date:'dd MMM' }}</td>
          </tr>
        </table>

        <!-- Search + slice combo -->
        <div class="controls" style="margin-top:12px">
          <label>Show first N tasks:</label>
          <input type="range" [(ngModel)]="showCount" min="1" [max]="tasks.length" />
          <strong>{{ showCount }}</strong>
        </div>

        <div *ngFor="let task of tasks | slice:0:showCount"
             class="task-pill">
          <span>{{ task.name | uppercase }}</span>
          <span class="budget">{{ task.budget | currency:'INR':'symbol':'1.0-0' }}</span>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           SECTION 3: async PIPE
           Observable / Promise auto subscribe + unsubscribe.
           Memory leak worry illai!
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ async Pipe — Observable &amp; Promise</h3>

        <!-- Observable — interval every second tick -->
        <div class="async-box">
          <h4>Observable (interval — every 1s):</h4>
          <div class="counter-display">
            <!-- async pipe auto-subscribe pannudu -->
            <!-- component destroy aana auto-unsubscribe! -->
            {{ counter$ | async }}
          </div>
          <p class="note">No subscribe() / unsubscribe() code needed!</p>
        </div>

        <!-- Promise — one-time value -->
        <div class="async-box">
          <h4>Promise (resolves after 2s):</h4>
          <div *ngIf="promiseData$ | async as data; else loading">
            ✅ Resolved: <strong>{{ data }}</strong>
          </div>
          <ng-template #loading>
            <div class="loading">⏳ Waiting for promise...</div>
          </ng-template>
        </div>

        <!-- async pipe with object -->
        <div class="async-box">
          <h4>Observable with Object:</h4>
          <div *ngIf="taskStream$ | async as task">
            Latest task: <strong>{{ task.name }}</strong> —
            {{ task.budget | currency:'INR':'symbol':'1.0-0' }}
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           SECTION 4: CUSTOM PIPES
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ Custom Pipes — priorityLabel &amp; truncate</h3>

        <div *ngFor="let task of tasks" class="task-row">
          <!-- truncate — limit:15, trail:'...' -->
          <span class="t-name">{{ task.description | truncate:25 }}</span>

          <!-- priorityLabel — 3 style args -->
          <span class="badge text-badge">
            {{ task.priority | priorityLabel:'text' }}
          </span>
          <span class="badge emoji-badge">
            {{ task.priority | priorityLabel:'emoji' }}
          </span>
          <span class="badge both-badge">
            {{ task.priority | priorityLabel:'both' }}
          </span>
        </div>

        <!-- Interactive demo -->
        <div class="controls" style="margin-top:12px">
          <input [(ngModel)]="customText"
                 placeholder="Type long text here..."
                 class="inp" />
          <input type="number" [(ngModel)]="truncateLimit"
                 min="5" max="100" class="inp" style="width:70px" />
        </div>
        <div class="demo-row">
          <span>Original  : {{ customText }}</span>
          <span>Truncated : <strong>{{ customText | truncate:truncateLimit }}</strong></span>
          <span>UPPER+truncate: <strong>{{ customText | uppercase | truncate:truncateLimit }}</strong></span>
        </div>
      </section>

    </div>
  `,
  styles: [`
    .box          { font-family: Arial, sans-serif; padding: 20px; max-width: 760px; margin: auto; }
    h2            { color: #3f51b5; margin-bottom: 4px; }
    .subtitle     { color: #757575; font-size: 13px; margin-bottom: 16px; }
    h3            { color: #e65100; margin-bottom: 10px; font-size: 15px; }
    h4            { color: #555; font-size: 13px; margin: 10px 0 6px; font-weight: 600; }
    .card         { background: #f9f9f9; border: 1px solid #e0e0e0; border-radius: 8px;
                    padding: 16px; margin-bottom: 16px; }
    .pipe-group   { background: white; border: 1px solid #e8eaf6; border-radius: 6px;
                    padding: 10px 14px; margin-bottom: 10px; }
    .pipe-row     { display: flex; align-items: center; gap: 14px; padding: 5px 0;
                    border-bottom: 1px solid #f0f0f0; font-size: 13px; }
    .pipe-row:last-child { border-bottom: none; }
    code          { background: #e8eaf6; padding: 2px 7px; border-radius: 3px;
                    font-size: 12px; min-width: 180px; display: inline-block; }
    .json-box     { background: #263238; color: #80cbc4; padding: 8px; border-radius: 4px;
                    font-size: 11px; margin: 0; flex: 1; }
    .task-table   { width: 100%; border-collapse: collapse; font-size: 13px; }
    .task-table th{ background: #3f51b5; color: white; padding: 8px; text-align: left; }
    .task-table td{ padding: 7px 8px; border-bottom: 1px solid #eee; }
    .task-table tr:hover td { background: #f3f4fb; }
    .controls     { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 13px; }
    .task-pill    { display: flex; justify-content: space-between; align-items: center;
                    background: white; border: 1px solid #e0e0e0; border-radius: 20px;
                    padding: 5px 14px; margin: 4px 0; font-size: 13px; }
    .budget       { color: #2e7d32; font-weight: bold; font-size: 12px; }
    .async-box    { background: white; border: 1px solid #e8eaf6; border-radius: 6px;
                    padding: 12px 14px; margin-bottom: 10px; }
    .counter-display { font-size: 48px; font-weight: bold; color: #3f51b5;
                       text-align: center; padding: 8px; }
    .loading      { color: #fb8c00; font-style: italic; }
    .task-row     { display: flex; align-items: center; gap: 8px; padding: 8px 10px;
                    background: white; border: 1px solid #eee; border-radius: 5px;
                    margin-bottom: 5px; font-size: 13px; }
    .t-name       { flex: 1; }
    .badge        { padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: bold; }
    .text-badge   { background: #e8eaf6; color: #3f51b5; }
    .emoji-badge  { background: #f3f4fb; color: #333; }
    .both-badge   { background: #e0f2f1; color: #00695c; }
    .demo-row     { display: flex; flex-direction: column; gap: 4px; font-size: 13px;
                    background: white; border: 1px solid #e0e0e0; border-radius: 5px;
                    padding: 10px; margin-top: 8px; }
    .inp          { padding: 6px 10px; border: 1px solid #bbb; border-radius: 5px;
                    font-size: 13px; flex: 1; }
    .note         { font-size: 12px; color: #757575; margin: 4px 0; }
  `]
})
export class Topic05Component implements OnInit {

  // pipe syntax label — template la show panna
  syntax = '{{ value | pipeName:arg }}';

  // ── Section 1 data ─────────────────────────────────────────
  sampleName = 'KARTHIK rajesh';
  today      = new Date();
  sampleObj  = { name: 'Karthik', score: 85, passed: true };
  tags       = ['Angular', 'TypeScript', 'RxJS', 'Signals', 'Pipes'];

  // ── Section 2 data ─────────────────────────────────────────
  showCount = 3;

  tasks: Task[] = [
    { id: 1, name: 'Learn Angular Pipes',  priority: 'high',   status: 'inprogress',
      score: 85, budget: 49999, createdAt: new Date('2024-01-15'),
      description: 'Study all built-in and custom Angular pipes in detail' },
    { id: 2, name: 'Build Task Manager',   priority: 'high',   status: 'pending',
      score: 42, budget: 25000, createdAt: new Date('2024-02-20'),
      description: 'Create a full task management application' },
    { id: 3, name: 'Write Unit Tests',     priority: 'medium', status: 'pending',
      score: 60, budget: 10000, createdAt: new Date('2024-03-01'),
      description: 'Write comprehensive unit tests for all components' },
    { id: 4, name: 'Deploy to Production', priority: 'low',    status: 'done',
      score: 95, budget: 5000,  createdAt: new Date('2024-03-10'),
      description: 'Deploy the finished app to production server' },
  ];

  // ── Section 3: async pipe ─────────────────────────────────

  // Observable — interval every 1 second, 0 from count up
  counter$: Observable<number> = interval(1000).pipe(
    map(n => n + 1)   // 0-based → 1-based
  );

  // Promise — 2 seconds la resolve aagum
  promiseData$: Promise<string> = new Promise(resolve => {
    setTimeout(() => resolve('Hello from Promise! 🎉'), 2000);
  });

  // Observable — tasks cycle through every 2 seconds
  taskStream$!: Observable<Task>;

  // ── Section 4 data ─────────────────────────────────────────
  customText    = 'Angular pipes transform data beautifully!';
  truncateLimit = 20;

  ngOnInit(): void {
    // Tasks cycle panni emit panrom
    this.taskStream$ = interval(2000).pipe(
      map(i => this.tasks[i % this.tasks.length])  // cycle through tasks
    );
    console.log('%c Topic05: Pipes loaded!', 'color:#9c27b0;font-weight:bold');
  }
}
