// ============================================================
// TOPIC 09: Routing Basics
// ------------------------------------------------------------
// Topic 08 la Services & DI paarthom.
// Ippo ROUTING — multiple "pages" SPA-la navigate pannuradhu!
//
// Concepts:
//  1. Route configuration — Routes array setup
//  2. router-outlet        — page render aagum placeholder
//  3. routerLink           — href maadiri, page reload agadu
//  4. routerLinkActive     — active route CSS class
//  5. ActivatedRoute       — current route info (params, queryParams)
//  6. Router.navigate()    — programmatic navigation
//  7. Snapshot vs Observable params
// ============================================================

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule }   from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet,
         NavigationEnd }  from '@angular/router';
import { filter }         from 'rxjs';

@Component({
  selector:   'app-topic09',
  standalone:  true,
  imports:    [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="box">
      <h2>Topic 09: Routing Basics</h2>

      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1: Route Configuration
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ Route Configuration — app.routes.ts</h3>
        <pre class="code">{{ routeConfigCode }}</pre>
      </section>

      <!-- ═══════════════════════════════════════════════════
           CONCEPT 2 + 3: router-outlet + routerLink
           LIVE DEMO below!
           ═══════════════════════════════════════════════════ -->
      <section class="card demo-card">
        <h3>2️⃣ Live Demo — router-outlet + routerLink + routerLinkActive</h3>

        <!-- Mini browser simulation -->
        <div class="mini-browser">

          <!-- Browser chrome -->
          <div class="browser-bar">
            <div class="browser-dots">
              <span></span><span></span><span></span>
            </div>
            <div class="browser-url">
              <span class="url-scheme">localhost:4200</span>
              <span class="url-path">{{ currentUrl }}</span>
            </div>
          </div>

          <!-- Nav bar — routerLink + routerLinkActive -->
          <nav class="demo-nav">
            <!-- routerLink = href-oda SPA equivalent. Page reload agadu! -->
            <a [routerLink]="['/demo/tasks']"
               routerLinkActive="nav-active"
               [routerLinkActiveOptions]="{ exact: false }">
              📋 Tasks
            </a>
            <a [routerLink]="['/demo/about']"
               routerLinkActive="nav-active"
               [routerLinkActiveOptions]="{ exact: true }">
              ℹ️ About
            </a>
            <!-- Programmatic navigation buttons -->
            <button class="nav-btn" (click)="goToTask(1)">Task #1</button>
            <button class="nav-btn" (click)="goToTask(3)">Task #3</button>
          </nav>

          <!-- router-outlet — matched route component inga render aagum -->
          <div class="outlet-area">
            <router-outlet></router-outlet>
          </div>
        </div>

        <p class="note">
          ☝️ Nav links click pannu! URL change aagum, page reload agadu.
          Task item click → detail page. Prev/Next → same component, new param.
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 4: ActivatedRoute — params + queryParams
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ ActivatedRoute — Reading Route Info</h3>
        <div class="compare-grid">

          <div class="compare-box">
            <div class="compare-title">Route Params <code>:id</code></div>
            <pre class="code-sm">{{ paramsCode }}</pre>
          </div>

          <div class="compare-box">
            <div class="compare-title">Query Params <code>?key=val</code></div>
            <pre class="code-sm">{{ queryParamsCode }}</pre>
          </div>

          <div class="compare-box">
            <div class="compare-title">Snapshot (one-time)</div>
            <pre class="code-sm">{{ snapshotCode }}</pre>
          </div>

          <div class="compare-box">
            <div class="compare-title">Observable (reactive)</div>
            <pre class="code-sm">{{ observableCode }}</pre>
          </div>
        </div>

        <div class="route-info-live">
          <strong>Current URL:</strong> <code>{{ currentUrl }}</code>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 5: Router.navigate() patterns
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ Router.navigate() — Programmatic Navigation</h3>
        <pre class="code">{{ navigateCode }}</pre>

        <div class="nav-buttons">
          <button class="btn" (click)="goToTask(1)">/demo/tasks/1</button>
          <button class="btn" (click)="goToTask(2)">/demo/tasks/2</button>
          <button class="btn warn" (click)="goToTasksWithSearch()">/demo/tasks?search=lazy</button>
          <button class="btn success" (click)="router.navigate(['/demo/about'])">
            /demo/about
          </button>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 6: Route patterns cheat sheet
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>5️⃣ Route Patterns — Quick Reference</h3>
        <table class="ref-table">
          <tr><th>Pattern</th><th>URL Example</th><th>Use case</th></tr>
          <tr *ngFor="let r of routePatterns">
            <td><code>{{ r.pattern }}</code></td>
            <td><code class="url">{{ r.url }}</code></td>
            <td>{{ r.use }}</td>
          </tr>
        </table>
      </section>

    </div>
  `,
  styles: [`
    .box          { font-family:Arial,sans-serif; padding:20px; max-width:820px; margin:auto; }
    h2            { color:#3f51b5; margin-bottom:16px; }
    h3            { color:#e65100; margin-bottom:10px; font-size:15px; }
    .card         { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                    padding:16px; margin-bottom:16px; }
    .demo-card    { border-color:#3f51b5; background:#f8f9ff; }
    code          { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note         { font-size:12px; color:#555; background:#fff9c4; padding:8px;
                    border-radius:5px; margin-top:10px; }
    pre.code      { background:#263238; color:#cfd8dc; padding:12px; border-radius:6px;
                    font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:0; }
    pre.code-sm   { background:#263238; color:#cfd8dc; padding:8px; border-radius:5px;
                    font-size:10px; overflow-x:auto; white-space:pre-wrap; margin:0; }

    /* Mini browser */
    .mini-browser { border:2px solid #90a4ae; border-radius:10px; overflow:hidden; margin-bottom:10px; }
    .browser-bar  { background:#eceff1; padding:8px 12px; display:flex; align-items:center; gap:10px; }
    .browser-dots { display:flex; gap:5px; }
    .browser-dots span { width:10px; height:10px; border-radius:50%; background:#cfd8dc; }
    .browser-dots span:nth-child(1){ background:#ff5f56; }
    .browser-dots span:nth-child(2){ background:#febc2e; }
    .browser-dots span:nth-child(3){ background:#28c840; }
    .browser-url  { background:white; flex:1; padding:4px 10px; border-radius:4px;
                    font-size:12px; font-family:monospace; border:1px solid #cfd8dc; }
    .url-scheme   { color:#9e9e9e; }
    .url-path     { color:#3f51b5; font-weight:bold; }
    .demo-nav     { background:#3f51b5; padding:8px 12px; display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
    .demo-nav a   { color:rgba(255,255,255,0.8); text-decoration:none; padding:5px 12px;
                    border-radius:4px; font-size:13px; transition:all 0.2s; }
    .demo-nav a:hover { background:rgba(255,255,255,0.15); }
    .demo-nav a.nav-active { background:rgba(255,255,255,0.25); color:white; font-weight:bold; }
    .nav-btn      { padding:5px 10px; background:rgba(255,255,255,0.15); color:white;
                    border:1px solid rgba(255,255,255,0.3); border-radius:4px; cursor:pointer; font-size:12px; }
    .nav-btn:hover{ background:rgba(255,255,255,0.25); }
    .outlet-area  { background:white; min-height:200px; padding:4px; }

    /* Compare grid */
    .compare-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px; }
    .compare-box  { border:1px solid #e0e0e0; border-radius:6px; overflow:hidden; }
    .compare-title{ background:#37474f; color:white; padding:6px 10px; font-size:11px; font-weight:bold; }
    .route-info-live { background:#e8eaf6; padding:8px 12px; border-radius:5px; font-size:13px; }

    /* Nav buttons */
    .nav-buttons  { display:flex; gap:8px; margin-top:10px; flex-wrap:wrap; }
    .btn          { padding:7px 14px; background:#3f51b5; color:white; border:none;
                    border-radius:5px; cursor:pointer; font-size:12px; font-family:monospace; }
    .btn.warn     { background:#fb8c00; }
    .btn.success  { background:#2e7d32; }

    /* Ref table */
    .ref-table    { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:7px 10px; border-bottom:1px solid #eee; }
    .ref-table tr:hover td { background:#f5f5f5; }
    code.url      { background:#e8f5e9; color:#1b5e20; }
  `]
})
export class Topic09Component implements OnInit {

  router     = inject(Router);
  currentUrl = '';

  ngOnInit(): void {
    this.currentUrl = this.router.url || '/demo/tasks';

    // Router events listen — URL change aana update pannuvoam
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e) => {
      this.currentUrl = (e as NavigationEnd).urlAfterRedirects;
    });

    // Default — demo-la tasks page show panrom
    if (!this.currentUrl.startsWith('/demo')) {
      this.router.navigate(['/demo/tasks']);
    }
  }

  goToTask(id: number): void {
    this.router.navigate(['/demo/tasks', id]);
  }

  goToTasksWithSearch(): void {
    this.router.navigate(['/demo/tasks'], { queryParams: { search: 'lazy' } });
  }

  // Code strings for display
  routeConfigCode = `// app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '',             redirectTo: 'tasks', pathMatch: 'full' },
  { path: 'tasks',        component: TaskListComponent  },
  { path: 'tasks/:id',    component: TaskDetailComponent },  // :id = param
  { path: 'about',        component: AboutComponent     },
  { path: '**',           component: NotFoundComponent  },  // wildcard
];

// main.ts / app.config.ts:
bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes)]   // ← register routes
});`;

  paramsCode = `// /tasks/:id → id param read
const id = this.route.snapshot
  .paramMap.get('id');
// OR observable:
this.route.params.subscribe(p => {
  const id = p['id'];
});`;

  queryParamsCode = `// /tasks?search=angular
const s = this.route.snapshot
  .queryParamMap.get('search');
// OR observable:
this.route.queryParams.subscribe(p => {
  const search = p['search'];
});`;

  snapshotCode = `// One-time read — ngOnInit-la OK.
// But same component re-use aana
// (Prev/Next) update AGADU!
const id = this.route
  .snapshot.paramMap.get('id');`;

  observableCode = `// Reactive — component same-a
// irundhu param change aana UPDATE!
this.route.params.subscribe(p => {
  this.id = p['id'];  // always fresh
});`;

  navigateCode = `// Array style — path segments
this.router.navigate(['/tasks', id]);

// With query params
this.router.navigate(['/tasks'], {
  queryParams: { search: 'angular', page: 2 }
});

// Relative navigation
this.router.navigate(['../'], {
  relativeTo: this.activatedRoute
});

// Replace URL (no browser history)
this.router.navigate(['/login'], {
  replaceUrl: true
});`;

  routePatterns = [
    { pattern: "path: ''",         url: '/',               use: 'Home / default redirect' },
    { pattern: "path: 'tasks'",    url: '/tasks',          use: 'Static route' },
    { pattern: "path: 'tasks/:id'",url: '/tasks/42',       use: 'Route parameter (:id)' },
    { pattern: "path: '**'",       url: '/anything/else',  use: 'Wildcard — 404 page' },
    { pattern: "redirectTo: 'x'",  url: '/ → /x',         use: 'Redirect' },
    { pattern: "loadComponent",    url: '/lazy',           use: 'Lazy loading (code split)' },
  ];
}
