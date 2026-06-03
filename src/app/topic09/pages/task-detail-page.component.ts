// Task Detail Page — /demo/tasks/:id route la render aagum
// ActivatedRoute use panni :id param read pannuvoam
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule }   from '@angular/common';
import { RouterLink }     from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';

interface DemoTask { id: number; name: string; priority: string; desc: string; }

@Component({
  selector:   'app-task-detail-page',
  standalone:  true,
  imports:    [CommonModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <button class="back-btn" [routerLink]="['/demo/tasks']">← Back</button>
        <code class="url-bar">{{ currentUrl }}</code>
      </div>

      <div *ngIf="task(); else notFound" class="detail-card">
        <h3>Task #{{ task()!.id }}: {{ task()!.name }}</h3>
        <p class="desc">{{ task()!.desc }}</p>
        <span class="priority-badge">{{ task()!.priority }}</span>

        <div class="nav-row">
          <button class="btn" [disabled]="task()!.id <= 1"
                  (click)="navigate(task()!.id - 1)">← Prev</button>
          <span class="id-display">ID: {{ taskId() }}</span>
          <button class="btn" [disabled]="task()!.id >= 4"
                  (click)="navigate(task()!.id + 1)">Next →</button>
        </div>

        <!-- Snapshot vs Observable — key concept -->
        <div class="concept-box">
          <p><strong>Route param:</strong> <code>id = {{ taskId() }}</code></p>
          <p><strong>Read via:</strong> <code>route.snapshot.paramMap.get('id')</code></p>
          <p><strong>OR reactive:</strong> <code>route.params.subscribe(...)</code></p>
        </div>
      </div>

      <ng-template #notFound>
        <div class="not-found">❌ Task #{{ taskId() }} not found!</div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page       { padding:16px; background:white; border-radius:8px; }
    .page-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; }
    .url-bar    { background:#e8eaf6; padding:3px 10px; border-radius:10px; font-size:11px; }
    .back-btn   { background:none; border:1px solid #3f51b5; color:#3f51b5; padding:5px 12px;
                  border-radius:5px; cursor:pointer; font-size:13px; }
    .detail-card{ background:#f5f5f5; border-radius:8px; padding:16px; }
    h3          { color:#3f51b5; margin:0 0 8px; }
    .desc       { color:#555; font-size:13px; margin-bottom:10px; }
    .priority-badge { background:#e8eaf6; padding:3px 10px; border-radius:10px; font-size:12px; }
    .nav-row    { display:flex; align-items:center; gap:10px; margin:14px 0; }
    .id-display { flex:1; text-align:center; font-weight:bold; color:#3f51b5; }
    .btn        { padding:6px 14px; background:#3f51b5; color:white; border:none;
                  border-radius:5px; cursor:pointer; font-size:13px; }
    .btn:disabled { opacity:0.4; cursor:not-allowed; }
    .concept-box{ background:#e8eaf6; border-radius:5px; padding:10px 12px; font-size:12px; }
    .concept-box p { margin:3px 0; }
    code        { background:#c5cae9; padding:1px 5px; border-radius:3px; font-size:11px; }
    .not-found  { text-align:center; padding:30px; color:#e53935; font-weight:bold; }
  `]
})
export class TaskDetailPageComponent implements OnInit {
  private route  = inject(ActivatedRoute);
  private router = inject(Router);

  taskId   = signal(0);
  currentUrl = '';

  allTasks: DemoTask[] = [
    { id: 1, name: 'Learn Angular Routing',  priority: '🔴 High',   desc: 'Setup RouterModule, routes array, router-outlet' },
    { id: 2, name: 'Setup Router Module',    priority: '🔴 High',   desc: 'provideRouter(), withHashLocation(), withDebugTracing()' },
    { id: 3, name: 'Add Route Guards',       priority: '🟡 Medium', desc: 'canActivate, canDeactivate, functional guards' },
    { id: 4, name: 'Lazy Load Modules',      priority: '🟢 Low',    desc: 'loadComponent(), loadChildren() for code splitting' },
  ];

  task = signal<DemoTask | undefined>(undefined);

  ngOnInit(): void {
    this.currentUrl = this.router.url;

    // SNAPSHOT — one-time read. Same component re-use agadha pona use pannalam.
    const idSnap = Number(this.route.snapshot.paramMap.get('id'));
    this.taskId.set(idSnap);
    this.task.set(this.allTasks.find(t => t.id === idSnap));

    // OBSERVABLE — component same-a irundhu param change aana (Prev/Next)
    // snapshot update agadu — params$ use venum!
    this.route.params.subscribe(params => {
      const id = Number(params['id']);
      this.taskId.set(id);
      this.task.set(this.allTasks.find(t => t.id === id));
      this.currentUrl = this.router.url;
    });
  }

  navigate(id: number): void {
    // Same component, different param — params$ subscriber fires!
    this.router.navigate(['/demo/tasks', id]);
  }
}
