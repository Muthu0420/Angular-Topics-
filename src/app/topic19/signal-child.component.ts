// ============================================================
// SignalChildComponent — New Signal APIs demo
// ------------------------------------------------------------
// input()          — @Input Signal version (read-only)
// input.required() — required, no default value
// model()          — two-way binding Signal (@Input + @Output combined!)
// ============================================================

import {
  Component, input, model, computed, effect, signal
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector:   'app-signal-child',
  standalone:  true,
  imports:    [CommonModule],
  template: `
    <div class="child-box">
      <div class="child-header">
        Signal Child — input() + model() demo
      </div>

      <div class="child-grid">
        <!-- input() read-only -->
        <div class="child-val">
          <span class="cv-label">label (required input)</span>
          <span class="cv-value">{{ label() }}</span>
        </div>
        <div class="child-val">
          <span class="cv-label">multiplier (input with default=2)</span>
          <span class="cv-value">{{ multiplier() }}</span>
        </div>
        <div class="child-val accent">
          <span class="cv-label">computed: label + multiplier</span>
          <span class="cv-value">{{ combined() }}</span>
        </div>

        <!-- model() — child can also WRITE -->
        <div class="child-val model-val">
          <span class="cv-label">rating (model — two-way!)</span>
          <div class="stars">
            <span *ngFor="let s of [1,2,3,4,5]"
                  class="star" [class.filled]="s <= rating()"
                  (click)="rating.set(s)">★</span>
          </div>
          <span class="cv-value">{{ rating() }}/5</span>
        </div>
      </div>

      <div class="child-change-log">
        <div *ngFor="let l of changeLogs()" class="change-entry">{{ l }}</div>
      </div>
    </div>
  `,
  styles: [`
    .child-box    { border:2px dashed #7986cb; border-radius:8px; background:#e8eaf6;
                    padding:12px; margin-top:8px; }
    .child-header { font-size:12px; font-weight:bold; color:#3f51b5; margin-bottom:10px; }
    .child-grid   { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .child-val    { background:white; border-radius:6px; padding:8px 10px;
                    border:1px solid #c5cae9; }
    .child-val.accent { background:#e8f5e9; border-color:#a5d6a7; }
    .child-val.model-val { background:#fff3e0; border-color:#ffcc80; grid-column:1/-1; }
    .cv-label     { display:block; font-size:10px; color:#757575; margin-bottom:4px; }
    .cv-value     { font-size:15px; font-weight:bold; color:#3f51b5; }
    .stars        { display:flex; gap:4px; margin:4px 0; }
    .star         { font-size:22px; cursor:pointer; color:#e0e0e0; transition:color 0.15s; }
    .star.filled  { color:#fb8c00; }
    .star:hover   { color:#ffb300; }
    .child-change-log { margin-top:8px; }
    .change-entry { font-size:10px; font-family:monospace; color:#5c6bc0;
                    padding:2px 0; border-bottom:1px dashed #c5cae9; }
  `]
})
export class SignalChildComponent {

  // ── Signal inputs (Angular 17+) ───────────────────────────
  label      = input.required<string>();       // required — no default, parent MUST pass
  multiplier = input(2);                        // optional — default value = 2

  // ── model() — two-way Signal binding ──────────────────────
  rating = model(0);   // parent [(rating)]="val" panna two-way sync!

  // ── computed from inputs ──────────────────────────────────
  combined = computed(() => `${this.label()} × ${this.multiplier()}`);

  // ── Internal log ──────────────────────────────────────────
  changeLogs = signal<string[]>([]);

  private changeLogger = effect(() => {
    const r = this.rating();
    const l = this.label();
    this.changeLogs.update(logs =>
      [`[effect] label="${l}" rating=${r}`, ...logs].slice(0, 4)
    );
  });
}
