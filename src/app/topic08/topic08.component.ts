// ============================================================
// TOPIC 08: Services & Dependency Injection
// ------------------------------------------------------------
// Topic 07 la shared service use panninom — sibling communication.
// Ippo DI system itself deep dive pannuvoam!
//
// Concepts:
//  1. @Injectable + providedIn options
//  2. Singleton pattern — one instance proof
//  3. Component-level providers — multiple instances
//  4. inject() — functional injection patterns
//  5. InjectionToken — non-class values inject
//  6. Service hierarchy — DI resolution order
// ============================================================

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule }   from '@angular/common';
import { FormsModule }    from '@angular/forms';
import { CounterService } from './services/counter.service';
import { LoggerService, LogEntry } from './services/logger.service';
import { ThemeService, Theme, APP_CONFIG } from './services/theme.service';
import { CounterBoxComponent } from './components/counter-box.component';

@Component({
  selector:   'app-topic08',
  standalone:  true,
  imports:    [CommonModule, FormsModule, CounterBoxComponent],

  // providers HERE → CounterService provided at THIS component level
  // Box A + Box B share THIS instance (not root singleton)
  // LoggerService is still root singleton — inject pannuvom
  providers: [CounterService],

  template: `
    <div class="box">
      <h2>Topic 08: Services &amp; Dependency Injection</h2>

      <!-- ═══════════════════════════════════════════════════
           CONCEPT 1: providedIn options
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ &#64;Injectable — providedIn Options</h3>
        <div class="options-grid">
          <div class="option-card root">
            <code>providedIn: 'root'</code>
            <p>App-wide <strong>singleton</strong>. Everywhere same instance.</p>
            <p class="example">LoggerService, ThemeService</p>
          </div>
          <div class="option-card component">
            <code>providers: [MyService]</code>
            <p>Component + children ku <strong>new instance</strong>. Component destroy → service destroy.</p>
            <p class="example">CounterService (ippo idhai use panrom)</p>
          </div>
          <div class="option-card none">
            <code>providedIn: 'platform'</code>
            <p>Multiple Angular apps share. Rare use case.</p>
            <p class="example">Micro-frontends</p>
          </div>
          <div class="option-card none">
            <code>No providedIn</code>
            <p>Module/component la manually provide pannanum.</p>
            <p class="example">Library services</p>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 2: Singleton proof
           LoggerService — root singleton.
           Box A + Box B use pannina same instanceId!
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ Singleton Pattern — Same Instance Proof</h3>

        <div class="instance-proof">
          <div class="proof-row">
            <span class="proof-label">LoggerService (root singleton)</span>
            <span class="instance-badge root-badge">
              Instance ID: <strong>{{ logger.instanceId }}</strong>
            </span>
          </div>
          <div class="proof-row">
            <span class="proof-label">ThemeService (root singleton)</span>
            <span class="instance-badge root-badge">
              Current theme: <strong>{{ themeService.currentTheme() }}</strong>
            </span>
          </div>
          <div class="proof-row">
            <span class="proof-label">CounterService (component-level)</span>
            <span class="instance-badge comp-badge">
              Instance ID: <strong>{{ counter.instanceId }}</strong>
            </span>
          </div>
          <p class="note">
            💡 Box A + Box B below — same CounterService instance (component-level).
            Oru-la increment pannina rendu-layum reflect aagum!
          </p>
        </div>

        <!-- Two counter boxes — SAME component-level CounterService share pannuvoam -->
        <div class="boxes-row">
          <app-counter-box label="Box A" color="#1565c0"></app-counter-box>
          <app-counter-box label="Box B" color="#2e7d32"></app-counter-box>
          <app-counter-box label="Box C" color="#6a1b9a"></app-counter-box>
        </div>
        <p class="note">
          ☝️ Box A, B, C — ellam same instance ID show pannudu.
          Oru box-la click pannina → ellam update aagum (shared state)!
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 3: inject() patterns
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ inject() — Functional Injection Patterns</h3>

        <div class="code-compare">
          <div class="code-block old">
            <div class="code-label">❌ Old Style (constructor)</div>
            <pre>{{ oldStyle }}</pre>
          </div>
          <div class="code-block new">
            <div class="code-label">✅ New Style (inject)</div>
            <pre>{{ newStyle }}</pre>
          </div>
        </div>

        <div class="inject-features">
          <div class="feature-row" *ngFor="let f of injectFeatures">
            <span class="feature-icon">{{ f.icon }}</span>
            <div>
              <strong>{{ f.title }}</strong>
              <p>{{ f.desc }}</p>
            </div>
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 4: InjectionToken + APP_CONFIG
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ InjectionToken — Non-class Value Injection</h3>

        <div class="config-display">
          <div class="config-row" *ngFor="let key of configKeys">
            <code>{{ key }}</code>
            <span class="config-val">{{ getConfigValue(key) }}</span>
          </div>
        </div>
        <p class="note">
          APP_CONFIG token — inject panna same way service inject panrom!
          <code>config = inject(APP_CONFIG)</code>
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 5: ThemeService — app-wide state
           ═══════════════════════════════════════════════════ -->
      <section class="card"
               [style.background]="themeService.getColors().bg"
               [style.color]="themeService.getColors().text"
               [style.border-color]="themeService.getColors().accent">
        <h3 [style.color]="themeService.getColors().accent">
          5️⃣ ThemeService — Root Singleton State
        </h3>

        <div class="theme-btns">
          <button *ngFor="let t of themes"
                  class="theme-btn"
                  [class.active-theme]="themeService.currentTheme() === t"
                  [style.border-color]="themeService.getColors().accent"
                  (click)="setTheme(t)">
            {{ t | titlecase }}
          </button>
        </div>

        <div class="theme-preview"
             [style.background]="themeService.getColors().accent"
             [style.color]="'white'">
          Current theme: <strong>{{ themeService.currentTheme() }}</strong>
          — This section's colors change live!
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════════
           CONCEPT 6: Logger — Singleton Log Viewer
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>6️⃣ LoggerService — Singleton Log (All Actions)</h3>
        <div class="log-actions">
          <button class="btn" (click)="logger.log('Manual log!', 'Topic08', 'info')">
            Log Info
          </button>
          <button class="btn warn"
                  (click)="logger.log('Warning test!', 'Topic08', 'warn')">
            Log Warn
          </button>
          <button class="btn danger"
                  (click)="logger.log('Error test!', 'Topic08', 'error')">
            Log Error
          </button>
          <button class="btn clear" (click)="logger.clearLogs()">Clear</button>
        </div>

        <div class="log-viewer">
          <div *ngFor="let log of getlogs()" class="log-row" [class]="'log-' + log.level">
            <span class="log-time">{{ log.time }}</span>
            <span class="log-source">[{{ log.source }}]</span>
            <span class="log-msg">{{ log.message }}</span>
          </div>
          <p *ngIf="getlogs().length === 0" class="log-empty">
            No logs yet. Click buttons above or interact with counters!
          </p>
        </div>
      </section>

    </div>
  `,
  styles: [`
    .box            { font-family:Arial,sans-serif; padding:20px; max-width:800px; margin:auto; }
    h2              { color:#3f51b5; margin-bottom:16px; }
    h3              { color:#e65100; margin-bottom:10px; font-size:15px; }
    .card           { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                      padding:16px; margin-bottom:16px; transition: all 0.3s; }
    code            { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note           { font-size:12px; color:#757575; margin:8px 0; }

    /* providedIn options */
    .options-grid   { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .option-card    { padding:10px; border-radius:6px; font-size:13px; }
    .option-card code { display:block; margin-bottom:6px; font-size:12px; }
    .root           { background:#e8f5e9; border:1px solid #a5d6a7; }
    .component      { background:#e3f2fd; border:1px solid #90caf9; }
    .none           { background:#f5f5f5; border:1px solid #e0e0e0; }
    .option-card p  { margin:4px 0; font-size:12px; }
    .example        { color:#9e9e9e !important; font-style:italic; }

    /* Singleton proof */
    .instance-proof { margin-bottom:12px; }
    .proof-row      { display:flex; justify-content:space-between; align-items:center;
                      padding:6px 10px; background:white; border-radius:5px;
                      margin-bottom:5px; border:1px solid #eee; font-size:13px; }
    .proof-label    { color:#555; }
    .instance-badge { padding:3px 10px; border-radius:10px; font-size:12px; font-family:monospace; }
    .root-badge     { background:#e8f5e9; color:#2e7d32; }
    .comp-badge     { background:#e3f2fd; color:#1565c0; }
    .boxes-row      { display:flex; gap:8px; flex-wrap:wrap; }

    /* inject() compare */
    .code-compare   { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px; }
    .code-block     { border-radius:6px; overflow:hidden; }
    .code-label     { padding:6px 10px; font-size:11px; font-weight:bold; }
    .old .code-label{ background:#ffcdd2; color:#b71c1c; }
    .new .code-label{ background:#c8e6c9; color:#1b5e20; }
    pre             { background:#263238; color:#cfd8dc; padding:10px; margin:0;
                      font-size:11px; overflow-x:auto; white-space:pre-wrap; }
    .inject-features{ display:flex; flex-direction:column; gap:6px; }
    .feature-row    { display:flex; gap:10px; align-items:flex-start; font-size:13px;
                      background:white; padding:8px; border-radius:5px; border:1px solid #eee; }
    .feature-icon   { font-size:18px; }
    .feature-row p  { margin:2px 0; font-size:12px; color:#757575; }

    /* Config */
    .config-display { background:white; border:1px solid #e8eaf6; border-radius:6px;
                      overflow:hidden; margin-bottom:8px; }
    .config-row     { display:flex; align-items:center; gap:12px; padding:8px 12px;
                      border-bottom:1px solid #f0f0f0; font-size:13px; }
    .config-row:last-child{ border-bottom:none; }
    .config-row code{ min-width:120px; }
    .config-val     { font-weight:bold; color:#1565c0; }

    /* Theme */
    .theme-btns     { display:flex; gap:8px; margin-bottom:12px; }
    .theme-btn      { padding:7px 16px; border:2px solid; background:transparent;
                      border-radius:20px; cursor:pointer; font-size:13px; font-weight:bold; }
    .theme-btn.active-theme { opacity:1; font-weight:bold; }
    .theme-preview  { padding:12px; border-radius:6px; font-size:14px; }

    /* Logger */
    .log-actions    { display:flex; gap:8px; margin-bottom:10px; flex-wrap:wrap; }
    .btn            { padding:6px 14px; border:none; border-radius:5px; cursor:pointer;
                      font-size:13px; background:#3f51b5; color:white; }
    .btn.warn       { background:#fb8c00; }
    .btn.danger     { background:#e53935; }
    .btn.clear      { background:#757575; }
    .log-viewer     { background:#1e272e; border-radius:6px; padding:10px;
                      max-height:200px; overflow-y:auto; }
    .log-row        { display:flex; gap:8px; padding:3px 0; font-size:12px;
                      border-bottom:1px solid #2d3436; font-family:monospace; }
    .log-row:last-child{ border-bottom:none; }
    .log-time       { color:#636e72; min-width:75px; }
    .log-source     { min-width:80px; }
    .log-info .log-source   { color:#74b9ff; }
    .log-warn .log-source   { color:#fdcb6e; }
    .log-error .log-source  { color:#ff7675; }
    .log-success .log-source{ color:#55efc4; }
    .log-msg        { color:#dfe6e9; flex:1; }
    .log-empty      { color:#636e72; font-size:12px; font-style:italic; }
  `]
})
export class Topic08Component implements OnInit {

  // inject() — 3 different services inject pannuvoam
  logger       = inject(LoggerService);    // root singleton
  themeService = inject(ThemeService);     // root singleton
  counter      = inject(CounterService);   // component-level (providers:[CounterService])
  config       = inject(APP_CONFIG);       // InjectionToken inject!

  themes: Theme[]  = ['light', 'dark', 'blue'];
  configKeys       = ['appName', 'maxTasks', 'apiTimeout', 'debug'];

  // Code comparison strings
  oldStyle = `// Constructor injection (old)
@Component({...})
export class MyComponent {
  constructor(
    private logger: LoggerService,
    private theme: ThemeService,
    private counter: CounterService
  ) {}
}`;

  newStyle = `// inject() functional (new)
@Component({...})
export class MyComponent {
  logger  = inject(LoggerService);
  theme   = inject(ThemeService);
  counter = inject(CounterService);
  // No constructor needed!
}`;

  injectFeatures = [
    { icon: '🏗️', title: 'No constructor bloat',
      desc: 'Many services irundha constructor params overflow aagadu' },
    { icon: '🔀', title: 'Works in functions/mixins',
      desc: 'inject() utility functions-la use pannalam, class-la mattum illai' },
    { icon: '🧪', title: 'Easier to test',
      desc: 'TestBed.inject() same way work pannudu' },
    { icon: '✨', title: 'Angular 14+ preferred style',
      desc: 'Modern Angular code-la inject() standard pattern' },
  ];

  ngOnInit(): void {
    this.logger.log('Topic08 component initialized', 'Topic08', 'success');
    console.log('%c Topic08: Services & DI loaded!', 'color:#e65100;font-weight:bold');
  }

  setTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
    this.logger.log(`Theme changed to: ${theme}`, 'Topic08', 'info');
  }

  getConfigValue(key: string): string {
    return String((this.config as unknown as Record<string, unknown>)[key]);
  }

  // Logger logs — getter so template always fresh data
  getlogs(): LogEntry[] { return this.logger.getLogs(); }
}
