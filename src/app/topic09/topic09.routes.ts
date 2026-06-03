// ============================================================
// Topic09 Demo Routes
// ------------------------------------------------------------
// Idha app.routes.ts la include pannuvoam.
// /demo/** prefix — main app routes-a affect agadu.
// ============================================================

import { Routes } from '@angular/router';
import { TaskListPageComponent }   from './pages/task-list-page.component';
import { TaskDetailPageComponent } from './pages/task-detail-page.component';
import { AboutPageComponent }      from './pages/about-page.component';

export const topic09DemoRoutes: Routes = [
  // /demo → /demo/tasks redirect
  { path: 'demo',               redirectTo: 'demo/tasks', pathMatch: 'full' },
  // /demo/tasks → TaskListPage
  { path: 'demo/tasks',         component: TaskListPageComponent },
  // /demo/tasks/:id → TaskDetailPage (route param!)
  { path: 'demo/tasks/:id',     component: TaskDetailPageComponent },
  // /demo/about → AboutPage
  { path: 'demo/about',         component: AboutPageComponent },
];
