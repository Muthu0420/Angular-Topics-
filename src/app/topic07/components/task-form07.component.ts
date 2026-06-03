// SIBLING 1 — TaskForm07: tasks add pannum
// Service inject panni addTask() call pannum
import { Component, inject } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { FormsModule }       from '@angular/forms';
import { TaskStateService }  from '../services/task-state.service';

@Component({
  selector:   'app-task-form07',
  standalone:  true,
  imports:    [CommonModule, FormsModule],
  template: `
    <div class="sibling-box form-box">
      <div class="sibling-label">SIBLING 1 — Task Form</div>

      <div class="field-row">
        <input [(ngModel)]="taskName"
               (keyup.enter)="add()"
               placeholder="New task name..."
               class="inp" />
        <select [(ngModel)]="priority" class="sel">
          <option value="low">🟢 Low</option>
          <option value="medium">🟡 Medium</option>
          <option value="high">🔴 High</option>
        </select>
        <button class="btn" (click)="add()" [disabled]="!taskName.trim()">
          Add Task
        </button>
      </div>

      <p class="added-note" *ngIf="lastAdded">
        ✅ Added: "{{ lastAdded }}"
      </p>
    </div>
  `,
  styles: [`
    .sibling-box  { border:2px dashed #ccc; border-radius:8px; padding:14px; margin-bottom:10px; }
    .form-box     { border-color:#42a5f5; background:#e3f2fd; }
    .sibling-label{ font-size:10px; font-weight:bold; color:#1565c0;
                    letter-spacing:1px; margin-bottom:10px; }
    .field-row    { display:flex; gap:8px; flex-wrap:wrap; }
    .inp          { flex:1; padding:8px; border:1px solid #90caf9;
                    border-radius:5px; font-size:13px; min-width:120px; }
    .sel          { padding:8px; border:1px solid #90caf9; border-radius:5px; font-size:13px; }
    .btn          { padding:8px 14px; background:#1565c0; color:white; border:none;
                    border-radius:5px; cursor:pointer; font-size:13px; white-space:nowrap; }
    .btn:disabled { opacity:0.5; cursor:not-allowed; }
    .added-note   { font-size:12px; color:#1b5e20; margin:8px 0 0; }
  `]
})
export class TaskForm07Component {
  // inject() — Angular 14+ functional injection (no constructor needed!)
  private svc = inject(TaskStateService);

  taskName = '';
  priority: 'low' | 'medium' | 'high' = 'medium';
  lastAdded = '';

  add(): void {
    const name = this.taskName.trim();
    if (!name) return;
    // Service method call — TaskList + TaskStats automatic update aagum!
    this.svc.addTask(name, this.priority, 'TaskForm (Sibling 1)');
    this.lastAdded = name;
    this.taskName  = '';
    setTimeout(() => this.lastAdded = '', 2000);
  }
}
