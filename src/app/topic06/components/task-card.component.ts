// ============================================================
// TaskCardComponent — @Input + @Output demo
// ------------------------------------------------------------
// Parent → Child : @Input
// Child → Parent : @Output + EventEmitter
// ============================================================

import {
  Component, Input, Output, EventEmitter,
  OnChanges, SimpleChanges
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TaskCard {
  id: number; name: string;
  priority: 'low' | 'medium' | 'high';
  status:   'pending' | 'inprogress' | 'done';
  score:    number;
}

@Component({
  selector:   'app-task-card',
  standalone:  true,
  imports:    [CommonModule],
  template: `
    <div class="card" [class.selected]="isSelected" [class.done]="task.status === 'done'">

      <div class="card-header">
        <span class="priority-dot"
              [style.background]="task.priority === 'high' ? '#e53935' :
                                  task.priority === 'medium' ? '#fb8c00' : '#43a047'">
        </span>
        <strong>{{ task.name }}</strong>
        <span class="score-pill">{{ task.score }}%</span>
      </div>

      <p class="status-text">Status: {{ task.status }}</p>

      <div class="card-actions">
        <!-- (click) — event emit pannuvoam parent-ku -->
        <button class="btn-sm blue"  (click)="onSelect()">Select</button>
        <button class="btn-sm green" (click)="onComplete()">Complete</button>
        <button class="btn-sm red"   (click)="onDelete()">Delete</button>
      </div>

      <!-- changeLog — parent input change aana track pannuvoam -->
      <p class="change-log" *ngIf="changeCount > 0">
        ↻ Input changed {{ changeCount }}x
      </p>
    </div>
  `,
  styles: [`
    .card         { border:1px solid #e0e0e0; border-radius:8px; padding:12px;
                    margin:6px 0; background:white; transition: all 0.2s; }
    .card.selected{ border-color:#3f51b5; box-shadow:0 0 0 2px #c5cae9; }
    .card.done    { opacity:0.55; text-decoration:line-through; }
    .card-header  { display:flex; align-items:center; gap:8px; margin-bottom:6px; }
    .priority-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
    .score-pill   { margin-left:auto; background:#e8eaf6; padding:2px 8px;
                    border-radius:10px; font-size:12px; font-weight:bold; color:#3f51b5; }
    .status-text  { font-size:12px; color:#757575; margin:2px 0 8px; }
    .card-actions { display:flex; gap:6px; }
    .btn-sm       { padding:4px 10px; border:none; border-radius:4px;
                    cursor:pointer; font-size:12px; font-weight:bold; }
    .btn-sm.blue  { background:#e8eaf6; color:#3f51b5; }
    .btn-sm.green { background:#e8f5e9; color:#2e7d32; }
    .btn-sm.red   { background:#ffebee; color:#c62828; }
    .change-log   { font-size:11px; color:#fb8c00; margin:6px 0 0; }
  `]
})
export class TaskCardComponent implements OnChanges {

  // ── @Input — parent pass panra data ──────────────────────

  @Input({ required: true }) task!: TaskCard;   // required: true → pass agaama pona error!

  @Input() isSelected = false;                  // optional, default false

  // @Input with transform — Angular 16+
  // Parent string pass pannina, number-a convert panrom
  @Input({ transform: (v: string | number) => Number(v) })
  highlightScore: number = 0;

  // @Input with alias — parent '[cardIndex]' use pannum, here 'index'
  @Input({ alias: 'cardIndex' }) index: number = 0;

  // ── @Output — child → parent event emit ──────────────────

  // EventEmitter generic type = emit panra data type
  @Output() taskSelected   = new EventEmitter<TaskCard>();  // selected task emit
  @Output() taskCompleted  = new EventEmitter<number>();    // completed task id emit
  @Output() taskDeleted    = new EventEmitter<number>();    // deleted task id emit

  changeCount = 0;

  // ngOnChanges — @Input values change aana call aagum
  ngOnChanges(changes: SimpleChanges): void {
    // firstChange skip pannuvoam — only subsequent changes count
    if (changes['task'] && !changes['task'].firstChange) {
      this.changeCount++;
    }
  }

  // Button click aana respective event emit pannuvoam
  onSelect():   void { this.taskSelected.emit(this.task); }
  onComplete(): void { this.taskCompleted.emit(this.task.id); }
  onDelete():   void { this.taskDeleted.emit(this.task.id); }
}
