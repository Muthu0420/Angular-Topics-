// ============================================================
// TOPIC 07: Component Communication
// ------------------------------------------------------------
// Topic 06 la @Input/@Output paarthom — DIRECT parent↔child only.
// Sibling components directly talk panna maataanga!
//
// Problem: FormComponent → ListComponent data epdi anupparadhu?
// Solution: SHARED SERVICE — common middleman!
//
// 3 Patterns:
//  1. Parent → Child    : @Input (Topic 06 — recap)
//  2. Child → Parent    : @Output + EventEmitter (Topic 06 — recap)
//  3. Sibling → Sibling : Shared Service (BehaviorSubject)
// ============================================================

import { Component } from '@angular/core';
import { CommonModule }          from '@angular/common';
import { TaskForm07Component }   from './components/task-form07.component';
import { TaskList07Component }   from './components/task-list07.component';
import { TaskStats07Component }  from './components/task-stats07.component';

@Component({
  selector:   'app-topic07',
  standalone:  true,
  imports:    [CommonModule, TaskForm07Component, TaskList07Component, TaskStats07Component],
  template: `
    <div class="box">
      <h2>Topic 07: Component Communication</h2>

      <!-- Problem explanation -->
      <section class="card problem-card">
        <h3>🤔 Problem — Siblings cannot talk directly!</h3>
        <div class="diagram">
          <div class="node parent">AppComponent (Parent)</div>
          <div class="arrows-row">
            <div class="arrow-wrap">
              <div class="arrow down">↓ &#64;Input</div>
              <div class="node sibling s1">Sibling 1<br/><small>TaskForm</small></div>
            </div>
            <div class="arrow-wrap">
              <div class="cross">✕</div>
              <div class="node sibling s2">Sibling 2<br/><small>TaskList</small></div>
            </div>
            <div class="arrow-wrap">
              <div class="cross">✕</div>
              <div class="node sibling s3">Sibling 3<br/><small>TaskStats</small></div>
            </div>
          </div>
          <p class="diagram-note">Siblings cannot directly pass data ✕</p>
        </div>
      </section>

      <!-- Solution explanation -->
      <section class="card solution-card">
        <h3>✅ Solution — Shared Service as middleman!</h3>
        <div class="diagram">
          <div class="node service-node">TaskStateService<br/><small>BehaviorSubject (shared state)</small></div>
          <div class="arrows-row">
            <div class="arrow-wrap">
              <div class="node sibling s1">Sibling 1<br/><small>inject + write</small></div>
              <div class="arrow up">↑ addTask()</div>
            </div>
            <div class="arrow-wrap">
              <div class="node sibling s2">Sibling 2<br/><small>inject + read/write</small></div>
              <div class="arrow up">↑↓ tasks$</div>
            </div>
            <div class="arrow-wrap">
              <div class="node sibling s3">Sibling 3<br/><small>inject + read</small></div>
              <div class="arrow up">↑ stats$</div>
            </div>
          </div>
          <p class="diagram-note">All siblings share same service instance ✅</p>
        </div>
      </section>

      <!-- LIVE DEMO — 3 siblings side by side -->
      <section class="card">
        <h3>🔴 Live Demo — 3 Siblings Communicating</h3>
        <p class="note">
          Add task in Sibling 1 → Sibling 2 list + Sibling 3 stats auto-update!<br/>
          Click task name in Sibling 2 → Sibling 3 detail panel updates!
        </p>

        <!-- Sibling 1: Form -->
        <app-task-form07></app-task-form07>

        <!-- Sibling 2 + 3 side by side -->
        <div class="two-col">
          <app-task-list07></app-task-list07>
          <app-task-stats07></app-task-stats07>
        </div>
      </section>

      <!-- Pattern summary -->
      <section class="card summary-card">
        <h3>📋 Communication Patterns Summary</h3>
        <table class="pattern-table">
          <tr>
            <th>Pattern</th><th>How</th><th>When to use</th>
          </tr>
          <tr>
            <td>Parent → Child</td>
            <td><code>&#64;Input()</code></td>
            <td>Config / data pass down</td>
          </tr>
          <tr>
            <td>Child → Parent</td>
            <td><code>&#64;Output() EventEmitter</code></td>
            <td>Events bubble up</td>
          </tr>
          <tr class="highlight-row">
            <td>Sibling ↔ Sibling</td>
            <td><code>Shared Service + BehaviorSubject</code></td>
            <td>Shared state across components</td>
          </tr>
          <tr>
            <td>Any → Any</td>
            <td><code>NgRx / Signals Store</code></td>
            <td>Large app global state</td>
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
    .problem-card { border-color:#ef9a9a; background:#fff8f8; }
    .solution-card{ border-color:#a5d6a7; background:#f8fff8; }
    .summary-card { border-color:#b0bec5; }

    /* Diagram */
    .diagram      { text-align:center; padding:10px 0; }
    .node         { display:inline-block; padding:8px 16px; border-radius:6px;
                    font-size:12px; font-weight:bold; }
    .parent       { background:#3f51b5; color:white; margin-bottom:8px; }
    .service-node { background:#6a1b9a; color:white; margin-bottom:8px; font-size:12px; }
    .sibling      { border:2px solid; font-size:11px; padding:6px 10px; border-radius:5px; }
    .s1           { border-color:#1565c0; background:#e3f2fd; color:#0d47a1; }
    .s2           { border-color:#2e7d32; background:#e8f5e9; color:#1b5e20; }
    .s3           { border-color:#6a1b9a; background:#f3e5f5; color:#4a148c; }
    .arrows-row   { display:flex; justify-content:center; gap:20px; align-items:flex-end; margin:4px 0; }
    .arrow-wrap   { display:flex; flex-direction:column; align-items:center; gap:4px; }
    .arrow        { font-size:12px; color:#757575; font-weight:bold; }
    .cross        { font-size:18px; color:#e53935; font-weight:bold; }
    .diagram-note { font-size:12px; color:#757575; margin-top:8px; }

    /* Two-col layout */
    .two-col      { display:grid; grid-template-columns:1fr 1fr; gap:10px; }

    /* Pattern table */
    .pattern-table{ width:100%; border-collapse:collapse; font-size:13px; }
    .pattern-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .pattern-table td { padding:8px 10px; border-bottom:1px solid #e0e0e0; }
    .highlight-row td { background:#e8f5e9; font-weight:bold; }
    code          { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:11px; }
    .note         { font-size:12px; color:#555; background:#fff9c4; padding:8px 10px;
                    border-radius:5px; margin-bottom:12px; line-height:1.6; }
  `]
})
export class Topic07Component {}
