// SIBLING 2 — TaskList07: tasks display + filter
// Same service inject panni filtered tasks show pannum
import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule }    from '@angular/common';
import { FormsModule }     from '@angular/forms';
import { Subscription }    from 'rxjs';
import { TaskStateService, Task07 } from '../services/task-state.service';

@Component({
  selector:   'app-task-list07',
  standalone:  true,
  imports:    [CommonModule, FormsModule],
  template: `
    <div class="sibling-box list-box">
      <div class="sibling-label">SIBLING 2 — Task List (reads + writes service)</div>

      <!-- Filter buttons — service setFilter() call pannum -->
      <div class="filter-row">
        <button *ngFor="let f of filters"
                class="filter-btn"
                [class.active]="currentFilter === f"
                (click)="setFilter(f)">
          {{ f | titlecase }}
        </button>
      </div>

      <!-- Tasks — filteredTasks$ | async pipe use panrom -->
      <div *ngFor="let task of tasks; trackBy: trackById" class="task-row">

        <!-- Click → selectTask() call, TaskDetail (sibling 3) react pannum -->
        <span class="task-name"
              [class.done]="task.status === 'done'"
              (click)="svc.selectTask(task)"
              title="Click to select">
          {{ task.name }}
        </span>

        <span class="added-by">{{ task.addedBy }}</span>

        <span class="p-dot"
              [style.background]="task.priority === 'high' ? '#e53935' :
                                  task.priority === 'medium' ? '#fb8c00' : '#43a047'">
        </span>

        <!-- Toggle status -->
        <button class="icon-btn" (click)="svc.toggleStatus(task.id)"
                [title]="task.status === 'done' ? 'Mark Pending' : 'Mark Done'">
          {{ task.status === 'done' ? '↩' : '✓' }}
        </button>

        <!-- Delete -->
        <button class="icon-btn del" (click)="svc.deleteTask(task.id)">✕</button>
      </div>

      <p *ngIf="tasks.length === 0" class="empty">No tasks match filter.</p>
    </div>
  `,
  styles: [`
    .sibling-box  { border:2px dashed #ccc; border-radius:8px; padding:14px; margin-bottom:10px; }
    .list-box     { border-color:#66bb6a; background:#f1f8e9; }
    .sibling-label{ font-size:10px; font-weight:bold; color:#2e7d32;
                    letter-spacing:1px; margin-bottom:10px; }
    .filter-row   { display:flex; gap:6px; margin-bottom:10px; }
    .filter-btn   { padding:4px 12px; border:1px solid #66bb6a; background:white;
                    color:#2e7d32; border-radius:14px; cursor:pointer; font-size:12px; }
    .filter-btn.active { background:#2e7d32; color:white; }
    .task-row     { display:flex; align-items:center; gap:8px; padding:7px 8px;
                    background:white; border-radius:5px; margin-bottom:5px;
                    border:1px solid #e8f5e9; }
    .task-name    { flex:1; font-size:13px; cursor:pointer; }
    .task-name:hover{ text-decoration:underline; color:#1565c0; }
    .task-name.done { text-decoration:line-through; color:#9e9e9e; }
    .added-by     { font-size:10px; color:#9e9e9e; white-space:nowrap; }
    .p-dot        { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
    .icon-btn     { border:none; background:#e8f5e9; border-radius:4px;
                    cursor:pointer; padding:3px 7px; font-size:13px; }
    .icon-btn.del { background:#ffebee; color:#c62828; }
    .empty        { color:#9e9e9e; font-size:13px; text-align:center; padding:10px; }
  `]
})
export class TaskList07Component implements OnInit, OnDestroy {
  svc = inject(TaskStateService);   // public — template la direct use panrom

  tasks:         Task07[]                  = [];
  currentFilter: 'all'|'pending'|'done'   = 'all';
  filters       = ['all', 'pending', 'done'] as const;
  private sub!:  Subscription;

  ngOnInit(): void {
    // filteredTasks$ subscribe — tasks change or filter change aana update
    this.sub = this.svc.filteredTasks$.subscribe(tasks => {
      this.tasks = tasks;
    });

    this.svc.filter$.subscribe(f => this.currentFilter = f);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();   // memory leak avoid
  }

  setFilter(f: 'all' | 'pending' | 'done'): void {
    this.svc.setFilter(f);
  }

  trackById(_i: number, t: Task07): number { return t.id; }
}
