// ============================================================
// TOPIC 03: Structural Directives
// ------------------------------------------------------------
// Topic 02 la data binding paarthom — {{ }}, [], (), [()]
// Ippo adha use panni DOM structure-a change panrom!
//
// Structural Directives = DOM-la elements ADD / REMOVE pannum.
// * prefix irukum — *ngIf, *ngFor, *ngSwitch
//
// 4 Concepts:
//  1. *ngIf          — condition true-na show, false-na remove
//  2. *ngFor         — array loop panni repeat
//  3. <ng-template>  — reusable template block
//  4. *ngSwitch      — switch-case style rendering
// ============================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { FormsModule }       from '@angular/forms';

// Task interface — Topic 03 la use panrom
interface Task {
  id:       number;
  name:     string;
  priority: 'low' | 'medium' | 'high';
  status:   'pending' | 'inprogress' | 'done';
}

@Component({
  selector:   'app-topic03',
  standalone:  true,
  imports:    [CommonModule, FormsModule],
  template: `
    <div class="box">
      <h2>Topic 03: Structural Directives</h2>

      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1: *ngIf
           Condition true → DOM la add pannum
           Condition false → DOM la irundhu REMOVE pannum
                             (hide agadu, REMOVE!)
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ *ngIf — Conditional Rendering</h3>

        <div class="controls">
          <button class="btn" (click)="toggleLogin()">
            {{ isLoggedIn ? 'Logout' : 'Login' }}
          </button>
          <button class="btn warn" (click)="tasks = []">Clear Tasks</button>
          <button class="btn"      (click)="resetTasks()">Reset Tasks</button>
        </div>

        <!-- Simple *ngIf -->
        <div *ngIf="isLoggedIn" class="alert success">
          ✅ Welcome back, {{ userName }}! You are logged in.
        </div>

        <!-- *ngIf with else — ng-template reference use panrom -->
        <div *ngIf="isLoggedIn; else loggedOutBlock" class="info-row">
          🔓 Logged in as: <strong>{{ userName }}</strong>
        </div>

        <!-- #loggedOutBlock → ng-template ku reference name -->
        <ng-template #loggedOutBlock>
          <div class="alert warn">🔒 Please login to see your tasks.</div>
        </ng-template>

        <!-- *ngIf with then + else (both template refs) -->
        <ng-container *ngIf="tasks.length > 0; then hasTasksTpl; else noTasksTpl">
        </ng-container>

        <ng-template #hasTasksTpl>
          <p class="info-row">📋 You have <strong>{{ tasks.length }}</strong> tasks.</p>
        </ng-template>
        <ng-template #noTasksTpl>
          <p class="info-row">📭 No tasks yet! Add some below.</p>
        </ng-template>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 2: *ngFor
           Array-a loop panni each item render pannum.
           Built-in variables: index, first, last, even, odd
           trackBy: performance optimization
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ *ngFor — List Rendering</h3>

        <!-- Add task form — Topic 02 two-way binding use panrom -->
        <div class="add-row">
          <input [(ngModel)]="newTaskName"
                 (keyup.enter)="addTask()"
                 placeholder="Task name..."
                 class="input" />
          <select [(ngModel)]="newPriority" class="input" style="width:auto">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button class="btn" (click)="addTask()">Add</button>
        </div>

        <!-- *ngFor with all local variables -->
        <div *ngFor="let task of tasks;
                     let i     = index;
                     let first = first;
                     let last  = last;
                     let even  = even;
                     trackBy: trackByTaskId"
             class="task-row"
             [class.even-row]="even"
             [class.first-row]="first">

          <!-- index: 0-based position -->
          <span class="idx">{{ i + 1 }}</span>

          <!-- task data -->
          <span class="task-name">{{ task.name }}</span>

          <!-- first / last badges -->
          <span *ngIf="first" class="badge blue">FIRST</span>
          <span *ngIf="last"  class="badge gray">LAST</span>

          <!-- Priority badge — color via [ngClass] (Topic 04 deep dive) -->
          <span class="badge"
                [class.high]="task.priority === 'high'"
                [class.med]="task.priority === 'medium'"
                [class.low]="task.priority === 'low'">
            {{ task.priority }}
          </span>

          <button class="btn-sm danger" (click)="removeTask(task.id)">✕</button>
        </div>

        <!-- *ngFor on ng-container — no extra DOM element! -->
        <ng-container *ngFor="let task of tasks">
          <p *ngIf="task.priority === 'high'" class="urgent-note">
            🚨 "{{ task.name }}" is HIGH priority!
          </p>
        </ng-container>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 3: ng-template + ng-container
           ng-template  → DOM la render agadu, just a blueprint
           ng-container → Wrapper la extra div illama group pannum
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ ng-template &amp; ng-container</h3>

        <!-- ng-container: structural directive poda wrapper div thevai illa -->
        <table class="task-table">
          <tr><th>#</th><th>Task</th><th>Priority</th></tr>
          <ng-container *ngFor="let task of tasks; let i = index">
            <!-- ng-container DOM la render agadu — clean HTML! -->
            <tr [class.highlight]="task.priority === 'high'">
              <td>{{ i + 1 }}</td>
              <td>{{ task.name }}</td>
              <td>{{ task.priority }}</td>
            </tr>
          </ng-container>
        </table>

        <p class="note">
          👆 ng-container use panrom → table la extra &lt;div&gt; render agadu.
          Inspect element panni paaru!
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 4: *ngSwitch
           Variable value based-a different content show pannum.
           switch-case maadiri.
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ *ngSwitch — Switch-Case Rendering</h3>

        <div class="controls">
          <button *ngFor="let s of statusOptions"
                  class="btn"
                  [class.active]="selectedStatus === s"
                  (click)="selectedStatus = s">
            {{ s }}
          </button>
        </div>

        <!-- [ngSwitch] → switch expression bind panrom -->
        <div [ngSwitch]="selectedStatus" class="switch-result">

          <!-- *ngSwitchCase → exact match check pannum -->
          <div *ngSwitchCase="'pending'" class="status-box warn">
            ⏳ <strong>Pending</strong> — Task start agala!
            <br/>Pending count: {{ getCountByStatus('pending') }}
          </div>

          <div *ngSwitchCase="'inprogress'" class="status-box blue">
            🔄 <strong>In Progress</strong> — Task nadakudhu!
            <br/>In Progress count: {{ getCountByStatus('inprogress') }}
          </div>

          <div *ngSwitchCase="'done'" class="status-box success">
            ✅ <strong>Done</strong> — Task complete!
            <br/>Done count: {{ getCountByStatus('done') }}
          </div>

          <!-- *ngSwitchDefault → no case match aana fallback -->
          <div *ngSwitchDefault class="status-box gray">
            ❓ Unknown status selected.
          </div>
        </div>

        <!-- Update task status — *ngFor + *ngSwitch combo -->
        <div *ngFor="let task of tasks" class="task-status-row">
          <span>{{ task.name }}</span>
          <select [(ngModel)]="task.status" class="input" style="width:auto; margin:0">
            <option *ngFor="let s of statusOptions" [value]="s">{{ s }}</option>
          </select>
          <!-- *ngSwitch inline for icon -->
          <span [ngSwitch]="task.status">
            <span *ngSwitchCase="'pending'"    >⏳</span>
            <span *ngSwitchCase="'inprogress'" >🔄</span>
            <span *ngSwitchCase="'done'"       >✅</span>
          </span>
        </div>
      </section>

    </div>
  `,
  styles: [`
    .box          { font-family: Arial, sans-serif; padding: 20px; max-width: 750px; margin: auto; }
    h2            { color: #3f51b5; margin-bottom: 16px; }
    h3            { color: #e65100; margin-bottom: 12px; font-size: 15px; }
    .card         { background: #f9f9f9; border: 1px solid #e0e0e0; border-radius: 8px;
                    padding: 16px; margin-bottom: 16px; }
    .controls     { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
    .btn          { padding: 7px 14px; background: #3f51b5; color: white; border: none;
                    border-radius: 5px; cursor: pointer; font-size: 13px; }
    .btn.warn     { background: #fb8c00; }
    .btn.active   { background: #1a237e; outline: 2px solid #9fa8da; }
    .btn-sm       { padding: 3px 8px; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; }
    .btn-sm.danger{ background: #e53935; color: white; }
    .alert        { padding: 10px 14px; border-radius: 5px; margin: 6px 0; font-size: 14px; }
    .alert.success{ background: #e8f5e9; color: #2e7d32; border: 1px solid #a5d6a7; }
    .alert.warn   { background: #fff3e0; color: #e65100; border: 1px solid #ffcc80; }
    .info-row     { padding: 8px 0; font-size: 14px; }
    .add-row      { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
    .input        { padding: 7px 10px; border: 1px solid #bbb; border-radius: 5px;
                    font-size: 13px; flex: 1; }
    .task-row     { display: flex; align-items: center; gap: 8px; padding: 8px 10px;
                    background: white; border: 1px solid #eee; border-radius: 5px;
                    margin-bottom: 5px; }
    .even-row     { background: #f3f4fb; }
    .first-row    { border-left: 3px solid #3f51b5; }
    .idx          { font-weight: bold; color: #9e9e9e; font-size: 13px; min-width: 20px; }
    .task-name    { flex: 1; font-size: 14px; }
    .badge        { padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: bold; }
    .badge.blue   { background: #bbdefb; color: #1565c0; }
    .badge.gray   { background: #e0e0e0; color: #424242; }
    .badge.high   { background: #ffcdd2; color: #b71c1c; }
    .badge.med    { background: #fff9c4; color: #f57f17; }
    .badge.low    { background: #c8e6c9; color: #1b5e20; }
    .urgent-note  { color: #b71c1c; font-size: 13px; margin: 3px 0; padding-left: 8px; }
    .task-table   { width: 100%; border-collapse: collapse; font-size: 13px; }
    .task-table th, .task-table td { border: 1px solid #ddd; padding: 7px 10px; text-align: left; }
    .task-table th { background: #3f51b5; color: white; }
    .task-table tr.highlight { background: #fff3e0; }
    .note         { font-size: 12px; color: #757575; margin-top: 8px; }
    .switch-result{ margin: 12px 0; }
    .status-box   { padding: 14px; border-radius: 6px; font-size: 14px; }
    .status-box.warn   { background: #fff3e0; border: 1px solid #ffcc80; }
    .status-box.blue   { background: #e3f2fd; border: 1px solid #90caf9; }
    .status-box.success{ background: #e8f5e9; border: 1px solid #a5d6a7; }
    .status-box.gray   { background: #f5f5f5; border: 1px solid #ddd; }
    .task-status-row   { display: flex; align-items: center; gap: 10px; padding: 6px 0;
                         border-bottom: 1px solid #eee; font-size: 14px; }
    .task-status-row span:first-child { flex: 1; }
  `]
})
export class Topic03Component implements OnInit {

  // ── *ngIf properties ───────────────────────────────────────
  isLoggedIn = true;
  userName   = 'Karthik';

  // ── *ngFor / *ngSwitch shared data ────────────────────────
  tasks: Task[] = [];

  newTaskName  = '';
  newPriority: Task['priority'] = 'medium';

  selectedStatus: Task['status'] = 'pending';
  statusOptions: Task['status'][] = ['pending', 'inprogress', 'done'];

  ngOnInit(): void {
    this.resetTasks();
    console.log('%c Topic03: Structural Directives loaded!', 'color:#e65100;font-weight:bold');
  }

  // ── *ngIf helpers ──────────────────────────────────────────
  toggleLogin(): void {
    this.isLoggedIn = !this.isLoggedIn;
  }

  // ── *ngFor helpers ─────────────────────────────────────────
  addTask(): void {
    const name = this.newTaskName.trim();
    if (!name) return;                      // empty-a irundha add agadu
    this.tasks.push({
      id:       Date.now(),                 // unique id for trackBy
      name,
      priority: this.newPriority,
      status:   'pending',
    });
    this.newTaskName = '';                  // input clear panrom
  }

  removeTask(id: number): void {
    // filter — id match agaadha tasks mattum vaikkom
    this.tasks = this.tasks.filter(t => t.id !== id);
  }

  // trackBy — *ngFor performance optimization
  // Angular-ku "id use panni each item identify pannu" nu solludu
  // Array change aana full DOM re-render agadu — only changed items update
  trackByTaskId(_index: number, task: Task): number {
    return task.id;
  }

  resetTasks(): void {
    this.tasks = [
      { id: 1, name: 'Learn Angular',  priority: 'high',   status: 'inprogress' },
      { id: 2, name: 'Build Project',  priority: 'high',   status: 'pending'    },
      { id: 3, name: 'Write Tests',    priority: 'medium', status: 'pending'    },
      { id: 4, name: 'Deploy App',     priority: 'low',    status: 'done'       },
    ];
  }

  // ── *ngSwitch helper ───────────────────────────────────────
  getCountByStatus(status: Task['status']): number {
    return this.tasks.filter(t => t.status === status).length;
  }
}
