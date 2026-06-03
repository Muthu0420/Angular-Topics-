// Task List Page — /demo/tasks route la render aagum
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule }   from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

interface DemoTask { id: number; name: string; priority: string; }

@Component({
  selector:   'app-task-list-page',
  standalone:  true,
  imports:    [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <h3>📋 Task List Page</h3>
        <code class="url-bar">{{ currentUrl }}</code>
      </div>

      <!-- Search — query params demo -->
      <div class="search-row">
        <input [(ngModel)]="search"
               (ngModelChange)="updateQueryParam()"
               placeholder="Search tasks (updates URL ?search=)..."
               class="inp" />
      </div>

      <!-- Task list — routerLink with params -->
      <div *ngFor="let task of filteredTasks"
           class="task-item"
           [routerLink]="['/demo/tasks', task.id]"
           routerLinkActive="item-active">
        <span class="task-id">#{{ task.id }}</span>
        <span class="task-name">{{ task.name }}</span>
        <span class="task-priority">{{ task.priority }}</span>
        <span class="arrow">→</span>
      </div>

      <!-- programmatic navigation -->
      <button class="btn" (click)="goToAbout()">Go to About (Router.navigate)</button>
    </div>
  `,
  styles: [`
    .page       { padding:16px; background:white; border-radius:8px; }
    .page-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
    h3          { color:#3f51b5; margin:0; }
    .url-bar    { background:#e8eaf6; padding:3px 10px; border-radius:10px; font-size:11px; }
    .search-row { margin-bottom:10px; }
    .inp        { width:100%; padding:8px; border:1px solid #bbb; border-radius:5px; font-size:13px; box-sizing:border-box; }
    .task-item  { display:flex; align-items:center; gap:10px; padding:10px 12px;
                  border:1px solid #e0e0e0; border-radius:6px; margin-bottom:5px;
                  cursor:pointer; font-size:13px; transition:all 0.2s; }
    .task-item:hover { background:#e8eaf6; border-color:#3f51b5; }
    .item-active{ background:#e8eaf6 !important; border-color:#3f51b5 !important; }
    .task-id    { font-size:11px; color:#9e9e9e; min-width:24px; }
    .task-name  { flex:1; font-weight:500; }
    .task-priority { font-size:11px; background:#f0f0f0; padding:2px 7px; border-radius:8px; }
    .arrow      { color:#9e9e9e; }
    .btn        { margin-top:10px; padding:7px 14px; background:#3f51b5; color:white;
                  border:none; border-radius:5px; cursor:pointer; font-size:13px; }
  `]
})
export class TaskListPageComponent implements OnInit {
  private router = inject(Router);
  private route  = inject(ActivatedRoute);

  currentUrl = '';
  search     = '';

  tasks: DemoTask[] = [
    { id: 1, name: 'Learn Angular Routing', priority: '🔴 High' },
    { id: 2, name: 'Setup Router Module',   priority: '🔴 High' },
    { id: 3, name: 'Add Route Guards',      priority: '🟡 Medium' },
    { id: 4, name: 'Lazy Load Modules',     priority: '🟢 Low' },
  ];

  get filteredTasks() {
    return this.tasks.filter(t =>
      t.name.toLowerCase().includes(this.search.toLowerCase())
    );
  }

  ngOnInit(): void {
    this.currentUrl = this.router.url;

    // Query params read pannuvoam — ?search= param
    this.route.queryParams.subscribe(params => {
      this.search = params['search'] ?? '';
    });
  }

  updateQueryParam(): void {
    // Search type pannuvom → URL-la ?search=xxx update aagum
    this.router.navigate([], {
      relativeTo:    this.route,
      queryParams:   { search: this.search || null },
      queryParamsHandling: 'merge',
    });
    this.currentUrl = this.router.url;
  }

  goToAbout(): void {
    this.router.navigate(['/demo/about']);  // programmatic navigation
  }
}
