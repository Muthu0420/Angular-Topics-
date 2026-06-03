// ============================================================
// TOPIC 04: Attribute Directives
// ------------------------------------------------------------
// Topic 03 la *ngIf, *ngFor, *ngSwitch paarthom — DOM structure change.
// Ippo ATTRIBUTE DIRECTIVES paakuvoam — DOM structure SAME,
// ஆனா appearance / behavior change panrom!
//
// 3 Concepts:
//  1. [ngClass]  — CSS classes conditionally add/remove
//  2. [ngStyle]  — Inline styles dynamically set
//  3. Custom Directive — @Directive use panni own attribute create
// ============================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { FormsModule }       from '@angular/forms';
import { HighlightDirective } from './directives/highlight.directive';
import { BadgeDirective }     from './directives/badge.directive';

interface Task {
  id:        number;
  name:      string;
  priority:  'low' | 'medium' | 'high';
  status:    'pending' | 'inprogress' | 'done';
  score:     number;
}

@Component({
  selector:   'app-topic04',
  standalone:  true,
  imports:    [
    CommonModule,
    FormsModule,
    HighlightDirective,   // custom directive import
    BadgeDirective,
  ],
  template: `
    <div class="box">
      <h2>Topic 04: Attribute Directives</h2>

      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1: [ngClass]
           Object / Array / String form — 3 ways use pannalam.
           Topic 03 *ngFor build-panna task list use panrom.
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ [ngClass] — Dynamic CSS Classes</h3>

        <div class="controls">
          <label>Score: <strong>{{ score }}</strong></label>
          <input type="range" [(ngModel)]="score" min="0" max="100" />
          <select [(ngModel)]="selectedStatus" class="sel">
            <option value="pending">Pending</option>
            <option value="inprogress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <!-- FORM 1: Object — { 'class-name': boolean } -->
        <div class="demo-box"
             [ngClass]="{
               'status-done':       selectedStatus === 'done',
               'status-inprogress': selectedStatus === 'inprogress',
               'status-pending':    selectedStatus === 'pending',
               'score-high':        score >= 80,
               'score-low':         score < 50
             }">
          Object form: status={{ selectedStatus }}, score={{ score }}
        </div>

        <!-- FORM 2: Array — multiple class names list -->
        <div class="demo-box"
             [ngClass]="['base-card', getPriorityClass(), getScoreClass()]">
          Array form: classes applied = base-card + {{ getPriorityClass() }} + {{ getScoreClass() }}
        </div>

        <!-- FORM 3: String — single class name -->
        <div class="demo-box" [ngClass]="getPriorityClass()">
          String form: single class = {{ getPriorityClass() }}
        </div>

        <!-- Task list with ngClass — Topic 03 connection! -->
        <h4>Task List with [ngClass]:</h4>
        <div *ngFor="let task of tasks; trackBy: trackById"
             class="task-row"
             [ngClass]="{
               'task-done':    task.status === 'done',
               'task-high':    task.priority === 'high',
               'task-low-score': task.score < 50
             }">
          <span class="task-name">{{ task.name }}</span>
          <span class="score-chip"
                [ngClass]="task.score >= 80 ? 'chip-green' :
                            task.score >= 50 ? 'chip-orange' : 'chip-red'">
            {{ task.score }}%
          </span>
          <input type="range" [(ngModel)]="task.score" min="0" max="100"
                 style="width:80px" />
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 2: [ngStyle]
           Inline styles dynamically set panrom.
           Object la CSS property → value pairs kudukurom.
           camelCase or 'kebab-case' both work.
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ [ngStyle] — Dynamic Inline Styles</h3>

        <div class="controls">
          <label>Font Size: {{ fontSize }}px</label>
          <input type="range" [(ngModel)]="fontSize" min="10" max="36" />
          <label>Color:</label>
          <input type="color"  [(ngModel)]="textColor" />
          <label>BG:</label>
          <input type="color"  [(ngModel)]="bgColor" />
        </div>

        <!-- [ngStyle] with dynamic object -->
        <div [ngStyle]="{
               'font-size':        fontSize + 'px',
               'color':            textColor,
               'background-color': bgColor,
               'padding':          '12px 16px',
               'border-radius':    '6px',
               'font-weight':      fontSize > 24 ? 'bold' : 'normal'
             }">
          Live style preview! Font: {{ fontSize }}px, Color: {{ textColor }}
        </div>

        <!-- Score progress bar using [ngStyle] -->
        <h4 style="margin-top:14px">Score Progress Bar:</h4>
        <div *ngFor="let task of tasks" class="progress-wrap">
          <span class="prog-label">{{ task.name }}</span>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill"
                 [ngStyle]="{
                   'width':            task.score + '%',
                   'background-color': task.score >= 80 ? '#43a047' :
                                       task.score >= 50 ? '#fb8c00' : '#e53935'
                 }">
              {{ task.score }}%
            </div>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 3: Custom Attribute Directive
           @Directive decorator use panni own attribute create panrom.
           [appHighlight] — mouse hover na background change.
           [appBadge]     — click count tooltip.
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ Custom Directive — [appHighlight] &amp; [appBadge]</h3>

        <p class="note">👇 Hover over the cards to see [appHighlight] in action!</p>

        <!-- appHighlight — default yellow -->
        <div class="task-row"
             appHighlight
             appBadge="Task card">
          Hover me! Default highlight (yellow)
        </div>

        <!-- appHighlight with custom color via @Input -->
        <div class="task-row"
             [appHighlight]="'#c8e6c9'"
             [defaultColor]="'#f1f8e9'"
             appBadge="Green card">
          Hover me! Custom green highlight
        </div>

        <!-- appHighlight on task items -->
        <div *ngFor="let task of tasks"
             class="task-row"
             [appHighlight]="getHighlightColor(task.priority)"
             [defaultColor]="'white'"
             [appBadge]="task.name">
          <strong>{{ task.name }}</strong>
          <span class="score-chip"
                [ngClass]="task.score >= 80 ? 'chip-green' :
                            task.score >= 50 ? 'chip-orange' : 'chip-red'">
            {{ task.score }}%
          </span>
          <code>[appHighlight]="{{ getHighlightColor(task.priority) }}"</code>
        </div>

        <p class="note" style="margin-top:10px">
          💡 Hover over each row → color changes!
          Click any row → tooltip updates with click count.
          (Inspect element → title attribute changes!)
        </p>
      </section>

    </div>
  `,
  styles: [`
    .box          { font-family: Arial, sans-serif; padding: 20px; max-width: 750px; margin: auto; }
    h2            { color: #3f51b5; margin-bottom: 16px; }
    h3            { color: #e65100; margin-bottom: 10px; font-size: 15px; }
    h4            { color: #555; font-size: 13px; margin: 10px 0 6px; }
    .card         { background: #f9f9f9; border: 1px solid #e0e0e0; border-radius: 8px;
                    padding: 16px; margin-bottom: 16px; }
    .controls     { display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
                    margin-bottom: 12px; font-size: 13px; }
    .sel          { padding: 5px 8px; border: 1px solid #bbb; border-radius: 4px; font-size: 13px; }

    /* ngClass demo */
    .demo-box     { padding: 10px 14px; border-radius: 5px; margin: 6px 0;
                    font-size: 13px; border: 1px solid #ddd; transition: all 0.3s; }
    .status-done       { background: #e8f5e9 !important; color: #2e7d32; border-color: #a5d6a7; }
    .status-inprogress { background: #e3f2fd !important; color: #1565c0; border-color: #90caf9; }
    .status-pending    { background: #fff3e0 !important; color: #e65100; border-color: #ffcc80; }
    .score-high        { font-weight: bold; font-size: 15px !important; }
    .score-low         { opacity: 0.6; }
    .base-card         { background: #fce4ec; border-color: #f48fb1; }
    .priority-high     { border-left: 4px solid #e53935; }
    .priority-medium   { border-left: 4px solid #fb8c00; }
    .priority-low      { border-left: 4px solid #43a047; }
    .score-excellent   { letter-spacing: 1px; }
    .score-poor        { text-decoration: underline dotted red; }

    /* Task rows */
    .task-row     { display: flex; align-items: center; gap: 10px; padding: 10px 12px;
                    border: 1px solid #eee; border-radius: 6px; margin-bottom: 6px;
                    font-size: 14px; cursor: pointer; }
    .task-name    { flex: 1; }
    .task-done    { text-decoration: line-through; opacity: 0.6; }
    .task-high    { border-left: 4px solid #e53935; }
    .task-low-score { background: #fff8f8 !important; }

    /* Score chips */
    .score-chip   { padding: 2px 8px; border-radius: 10px; font-size: 12px; font-weight: bold; }
    .chip-green   { background: #c8e6c9; color: #1b5e20; }
    .chip-orange  { background: #ffe0b2; color: #bf360c; }
    .chip-red     { background: #ffcdd2; color: #b71c1c; }

    /* Progress bar */
    .progress-wrap    { display: flex; align-items: center; gap: 10px; margin: 6px 0; font-size: 13px; }
    .prog-label       { width: 110px; font-size: 12px; color: #555; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .progress-bar-bg  { flex: 1; height: 20px; background: #e0e0e0; border-radius: 10px; overflow: hidden; }
    .progress-bar-fill{ height: 100%; border-radius: 10px; color: white; font-size: 11px;
                        font-weight: bold; display: flex; align-items: center; padding-left: 6px;
                        transition: width 0.4s ease, background-color 0.4s; min-width: 30px; }
    code          { font-size: 11px; background: #e8eaf6; padding: 2px 5px; border-radius: 3px; }
    .note         { font-size: 12px; color: #757575; margin: 4px 0; }
  `]
})
export class Topic04Component implements OnInit {

  // ngClass demo properties
  score          = 72;
  selectedStatus: Task['status'] = 'inprogress';

  // ngStyle demo properties
  fontSize  = 16;
  textColor = '#1a237e';
  bgColor   = '#e8eaf6';

  // Task data — Topic 03 Task interface reuse
  tasks: Task[] = [
    { id: 1, name: 'Learn Angular',  priority: 'high',   status: 'inprogress', score: 85 },
    { id: 2, name: 'Build Project',  priority: 'high',   status: 'pending',    score: 42 },
    { id: 3, name: 'Write Tests',    priority: 'medium', status: 'pending',    score: 60 },
    { id: 4, name: 'Deploy App',     priority: 'low',    status: 'done',       score: 95 },
  ];

  ngOnInit(): void {
    console.log('%c Topic04: Attribute Directives loaded!', 'color:#e65100;font-weight:bold');
  }

  trackById(_i: number, task: Task): number { return task.id; }

  // ── [ngClass] helper methods ───────────────────────────────

  // Priority based class string return panrom
  getPriorityClass(): string {
    if (this.score >= 80) return 'priority-high';
    if (this.score >= 50) return 'priority-medium';
    return 'priority-low';
  }

  // Score based class return panrom
  getScoreClass(): string {
    return this.score >= 80 ? 'score-excellent' : 'score-poor';
  }

  // ── Custom directive helper ────────────────────────────────

  // Priority based highlight color — [appHighlight] ku pass panrom
  getHighlightColor(priority: Task['priority']): string {
    const map = {
      high:   '#ffcdd2',   // light red
      medium: '#fff9c4',   // light yellow
      low:    '#c8e6c9',   // light green
    };
    return map[priority];
  }
}
