// About Page — /demo/about route
import { Component, inject } from '@angular/core';
import { RouterLink }        from '@angular/router';
import { Router }            from '@angular/router';

@Component({
  selector:   'app-about-page',
  standalone:  true,
  imports:    [RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <h3>ℹ️ About Page</h3>
        <code class="url-bar">/demo/about</code>
      </div>
      <p>Idhu About page — <code>/demo/about</code> route la render aagudhu!</p>
      <p>Router.navigate() use panni programmatically inga vandhurom.</p>
      <div style="display:flex; gap:8px; margin-top:12px">
        <button class="btn" [routerLink]="['/demo/tasks']">Go to Tasks</button>
        <button class="btn outline" (click)="goBack()">← Go Back</button>
      </div>
    </div>
  `,
  styles: [`
    .page       { padding:16px; background:white; border-radius:8px; }
    .page-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; }
    h3          { color:#3f51b5; margin:0; }
    .url-bar    { background:#e8eaf6; padding:3px 10px; border-radius:10px; font-size:11px; }
    p           { font-size:13px; color:#555; margin:6px 0; }
    code        { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .btn        { padding:7px 14px; background:#3f51b5; color:white; border:none;
                  border-radius:5px; cursor:pointer; font-size:13px; }
    .btn.outline{ background:white; color:#3f51b5; border:1px solid #3f51b5; }
  `]
})
export class AboutPageComponent {
  private router = inject(Router);
  goBack(): void { this.router.navigate(['/demo/tasks']); }
}
