// SIBLING 3 — TaskStats07: stats + selected task detail
// Service inject panni stats$ + selected$ show pannum.
// TaskForm or TaskList change pannina — idhu auto-update aagum!
import { Component, inject } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { TaskStateService }  from '../services/task-state.service';

@Component({
  selector:   'app-task-stats07',
  standalone:  true,
  imports:    [CommonModule],
  template: `
    <div class="sibling-box stats-box">
      <div class="sibling-label">SIBLING 3 — Stats + Detail (reads service only)</div>

      <!-- Stats — async pipe, no subscribe/unsubscribe! -->
      <div *ngIf="svc.stats$ | async as stats" class="stats-grid">
        <div class="stat-card total">
          <div class="stat-num">{{ stats.total }}</div>
          <div class="stat-label">Total</div>
        </div>
        <div class="stat-card done">
          <div class="stat-num">{{ stats.done }}</div>
          <div class="stat-label">Done</div>
        </div>
        <div class="stat-card pending">
          <div class="stat-num">{{ stats.pending }}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-card percent">
          <div class="stat-num">
            {{ stats.total > 0 ? ((stats.done / stats.total) * 100 | number:'1.0-0') : 0 }}%
          </div>
          <div class="stat-label">Complete</div>
        </div>
      </div>

      <!-- Progress bar -->
      <div *ngIf="svc.stats$ | async as stats" class="progress-wrap">
        <div class="progress-bg">
          <div class="progress-fill"
               [style.width]="stats.total > 0 ? (stats.done / stats.total * 100) + '%' : '0%'">
          </div>
        </div>
      </div>

      <!-- Selected task detail — TaskList click → idhu update aagum -->
      <div class="selected-section">
        <div class="section-title">Selected Task Detail:</div>

        <div *ngIf="svc.selected$ | async as task; else noSelect" class="detail-card">
          <p><strong>Name:</strong> {{ task.name }}</p>
          <p><strong>Priority:</strong>
            <span class="p-badge"
                  [style.background]="task.priority==='high' ? '#ffcdd2' :
                                      task.priority==='medium' ? '#fff9c4' : '#c8e6c9'"
                  [style.color]="task.priority==='high' ? '#b71c1c' :
                                 task.priority==='medium' ? '#f57f17' : '#1b5e20'">
              {{ task.priority | uppercase }}
            </span>
          </p>
          <p><strong>Status:</strong> {{ task.status }}</p>
          <p><strong>Added by:</strong> {{ task.addedBy }}</p>
          <button class="clear-btn" (click)="svc.selectTask(null)">Clear Selection</button>
        </div>

        <ng-template #noSelect>
          <p class="no-select">Click a task name in Sibling 2 to see details here.</p>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .sibling-box    { border:2px dashed #ccc; border-radius:8px; padding:14px; }
    .stats-box      { border-color:#ab47bc; background:#f3e5f5; }
    .sibling-label  { font-size:10px; font-weight:bold; color:#6a1b9a;
                      letter-spacing:1px; margin-bottom:10px; }
    .stats-grid     { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:10px; }
    .stat-card      { border-radius:6px; padding:10px; text-align:center; }
    .stat-card.total  { background:#e8eaf6; }
    .stat-card.done   { background:#e8f5e9; }
    .stat-card.pending{ background:#fff3e0; }
    .stat-card.percent{ background:#fce4ec; }
    .stat-num       { font-size:24px; font-weight:bold; color:#37474f; }
    .stat-label     { font-size:11px; color:#757575; margin-top:2px; }
    .progress-wrap  { margin-bottom:12px; }
    .progress-bg    { background:#e0e0e0; border-radius:10px; height:10px; overflow:hidden; }
    .progress-fill  { background:#ab47bc; height:100%; border-radius:10px; transition:width 0.4s; }
    .selected-section{ margin-top:10px; }
    .section-title  { font-size:12px; font-weight:bold; color:#6a1b9a; margin-bottom:8px; }
    .detail-card    { background:white; border:1px solid #ce93d8; border-radius:6px; padding:12px; font-size:13px; }
    .detail-card p  { margin:4px 0; }
    .p-badge        { padding:2px 8px; border-radius:10px; font-size:11px; font-weight:bold; }
    .clear-btn      { margin-top:8px; padding:4px 12px; background:#6a1b9a; color:white;
                      border:none; border-radius:4px; cursor:pointer; font-size:12px; }
    .no-select      { color:#9e9e9e; font-size:13px; font-style:italic; }
  `]
})
export class TaskStats07Component {
  // inject() — no constructor needed!
  svc = inject(TaskStateService);
}
