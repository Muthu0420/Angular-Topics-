// ============================================================
// TOPIC 02: Data Binding — 4 Types
// ------------------------------------------------------------
// Previous topic la @Component decorator paarthom.
// Ipo adha use panni DATA BINDING paakuvoam.
// Data binding = TypeScript <---> HTML conversation!
// ============================================================
//
//  4 Types:
//  1. {{ }}       — Interpolation      (TS → HTML, read-only)
//  2. [property]  — Property Binding   (TS → HTML, one-way)
//  3. (event)     — Event Binding      (HTML → TS, one-way)
//  4. [(ngModel)] — Two-way Binding    (TS ↔ HTML, both ways)
// ============================================================

import { Component, OnInit } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { FormsModule }       from '@angular/forms';   // [(ngModel)] ku venum

@Component({
  selector:   'app-topic02',
  standalone:  true,
  imports:    [CommonModule, FormsModule],  // FormsModule — two-way binding ku
  template: `
    <div class="box">
      <h2>{{ pageTitle }}</h2>

      <!-- ═══════════════════════════════════════════════
           TYPE 1: INTERPOLATION  {{ }}
           TS variable-a HTML-la text-a show pannum.
           Expression-um ezhudhalaam: {{ 2 + 2 }}
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ Interpolation  <code>{{ '{{' }} value {{ '}}' }}</code></h3>

        <p>Student Name  : <strong>{{ studentName }}</strong></p>
        <p>Score         : <strong>{{ score }}</strong></p>
        <p>Grade         : <strong>{{ getGrade() }}</strong></p>
        <p>Expression    : <strong>{{ score > 90 ? '🏆 Excellent' : '📚 Keep Going' }}</strong></p>
        <p>String method : <strong>{{ studentName.toUpperCase() }}</strong></p>
      </section>

      <!-- ═══════════════════════════════════════════════
           TYPE 2: PROPERTY BINDING  [property]="value"
           HTML element-oda PROPERTY-ku TS value assign pannum.
           Attribute != Property  — important difference!
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ Property Binding  <code>[property]="value"</code></h3>

        <!-- [disabled] — button-oda DOM property -->
        <button [disabled]="isSubmitted" class="btn-primary">
          {{ isSubmitted ? 'Submitted ✅' : 'Submit Task' }}
        </button>

        <!-- [src] — img-oda src property -->
        <div style="margin-top:10px">
          <img [src]="avatarUrl" [alt]="studentName + ' avatar'" width="50" height="50"
               style="border-radius:50%; border:2px solid #3f51b5" />
          <span style="margin-left:8px">{{ studentName }}'s avatar</span>
        </div>

        <!-- [class.active] — conditional class add/remove -->
        <div style="margin-top:10px">
          <span class="badge" [class.badge-green]="score >= 90" [class.badge-red]="score < 90">
            Score: {{ score }}
          </span>
        </div>

        <!-- [style.property] — inline style dynamically -->
        <div [style.background-color]="score >= 90 ? '#e8f5e9' : '#fff3e0'"
             [style.padding]="'8px 12px'" [style.border-radius]="'4px'"
             style="margin-top:10px; font-size:13px">
          Background color changes based on score!
        </div>
      </section>

      <!-- ═══════════════════════════════════════════════
           TYPE 3: EVENT BINDING  (event)="handler()"
           HTML user action → TS method call pannum.
           $event = browser's native Event object.
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ Event Binding  <code>(event)="method()"</code></h3>

        <!-- (click) — most common event -->
        <button class="btn-primary" (click)="increaseScore()">+5 Score</button>
        <button class="btn-danger"  (click)="decreaseScore()">-5 Score</button>
        <button class="btn-warn"    (click)="resetScore()">Reset</button>
        <p style="margin-top:8px">Current Score: <strong>{{ score }}</strong></p>

        <!-- (keyup) — keyboard event, $event use panrom -->
        <div style="margin-top:10px">
          <input
            (keyup)="onKeyUp($event)"
            (focus)="inputFocused = true"
            (blur)="inputFocused = false"
            placeholder="Type something..."
            class="input-field" />
          <p>Last key pressed: <code>{{ lastKey }}</code></p>
          <p>Input focused: <code>{{ inputFocused }}</code></p>
        </div>

        <!-- (mouseover) + (mouseout) -->
        <div class="hover-box"
             (mouseover)="hoverText = 'Mouse inside! 🐭'"
             (mouseout)="hoverText = 'Hover over me!'">
          {{ hoverText }}
        </div>

        <!-- Click count with $event -->
        <button class="btn-warn" style="margin-top:8px"
                (click)="onButtonClick($event)">
          Clicked: {{ clickCount }} times
        </button>
      </section>

      <!-- ═══════════════════════════════════════════════
           TYPE 4: TWO-WAY BINDING  [(ngModel)]
           TS ↔ HTML — rendhu direction-lum sync aagum.
           [()] = "banana in a box" — [property binding]
                                     + (event binding)
           FormsModule import venum!
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ Two-way Binding  <code>[(ngModel)]="variable"</code></h3>

        <div class="two-way-demo">
          <!-- Input la type pannuvom → taskName update aagum -->
          <input [(ngModel)]="taskName"
                 placeholder="Enter task name..."
                 class="input-field" />

          <!-- taskName change aana inga reflect aagum — LIVE! -->
          <p>Live preview: <strong>{{ taskName || '(empty)' }}</strong></p>
          <p>Length: <strong>{{ taskName.length }}</strong> characters</p>
        </div>

        <!-- Dropdown two-way -->
        <select [(ngModel)]="selectedPriority" class="input-field" style="margin-top:10px">
          <option value="low">🟢 Low Priority</option>
          <option value="medium">🟡 Medium Priority</option>
          <option value="high">🔴 High Priority</option>
        </select>
        <p>Selected: <strong>{{ selectedPriority }}</strong></p>

        <!-- Checkbox two-way -->
        <label style="display:flex; align-items:center; gap:8px; margin-top:10px; cursor:pointer">
          <input type="checkbox" [(ngModel)]="isSubmitted" />
          Mark as Submitted
        </label>
        <p>isSubmitted: <code>{{ isSubmitted }}</code></p>
      </section>

      <!-- Summary card -->
      <section class="card summary">
        <h3>📋 Summary: {{ studentName }}'s Task</h3>
        <p>Task : <strong>{{ taskName || '(not set)' }}</strong></p>
        <p>Priority : <strong>{{ selectedPriority }}</strong></p>
        <p>Score : <strong>{{ score }}</strong> → Grade: <strong>{{ getGrade() }}</strong></p>
        <p>Submitted : <strong>{{ isSubmitted ? 'Yes ✅' : 'No ❌' }}</strong></p>
      </section>

    </div>
  `,
  styles: [`
    .box          { font-family: Arial, sans-serif; padding: 20px; max-width: 720px; margin: auto; }
    h2            { color: #3f51b5; margin-bottom: 16px; }
    h3            { color: #e65100; margin-bottom: 10px; font-size: 15px; }
    .card         { background: #f9f9f9; border: 1px solid #e0e0e0; border-radius: 8px;
                    padding: 16px; margin-bottom: 16px; }
    .summary      { background: #e8eaf6; border-color: #3f51b5; }
    code          { background: #e8eaf6; padding: 2px 6px; border-radius: 3px; font-size: 12px; }
    .btn-primary  { background: #3f51b5; color: white; border: none; padding: 8px 16px;
                    border-radius: 5px; cursor: pointer; margin-right: 6px; }
    .btn-danger   { background: #e53935; color: white; border: none; padding: 8px 16px;
                    border-radius: 5px; cursor: pointer; margin-right: 6px; }
    .btn-warn     { background: #fb8c00; color: white; border: none; padding: 8px 16px;
                    border-radius: 5px; cursor: pointer; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .input-field  { width: 100%; padding: 8px 10px; border: 1px solid #bbb;
                    border-radius: 5px; font-size: 14px; margin-top: 4px; }
    .badge        { padding: 4px 12px; border-radius: 12px; font-size: 13px; font-weight: bold; }
    .badge-green  { background: #c8e6c9; color: #2e7d32; }
    .badge-red    { background: #ffcdd2; color: #b71c1c; }
    .hover-box    { margin-top: 8px; background: #fff3e0; padding: 10px; border-radius: 5px;
                    cursor: pointer; text-align: center; font-weight: bold; color: #e65100;
                    transition: background 0.2s; }
    .two-way-demo { display: flex; flex-direction: column; gap: 6px; }
    p             { margin: 4px 0; font-size: 14px; }
  `]
})
export class Topic02Component implements OnInit {

  // ── Properties used in interpolation ──────────────────────
  pageTitle    = 'Topic 02: Data Binding — 4 Types';
  studentName  = 'Karthik';    // {{ studentName }} la show aagum
  score        = 85;           // interpolation + property binding la use

  // ── Properties used in property binding ───────────────────
  isSubmitted  = false;        // [disabled] binding ku
  avatarUrl    = 'https://api.dicebear.com/7.x/thumbs/svg?seed=Karthik';

  // ── Properties used in event binding ──────────────────────
  lastKey      = '';           // (keyup) event la update aagum
  inputFocused = false;        // (focus)/(blur) event la update aagum
  hoverText    = 'Hover over me!';
  clickCount   = 0;

  // ── Properties used in two-way binding ────────────────────
  taskName         = '';       // [(ngModel)] live sync
  selectedPriority = 'medium'; // dropdown two-way

  ngOnInit(): void {
    console.log('%c Topic02: Data Binding loaded!', 'color: #3f51b5; font-weight:bold');
  }

  // ── Event binding methods ──────────────────────────────────

  // (click) handlers — score update pannuvoam
  increaseScore(): void { this.score = Math.min(100, this.score + 5); }
  decreaseScore(): void { this.score = Math.max(0,   this.score - 5); }
  resetScore():    void { this.score = 85; }

  // (keyup) — $event = KeyboardEvent, .key property use panrom
  onKeyUp(event: KeyboardEvent): void {
    this.lastKey = event.key;   // 'a', 'Enter', 'Backspace' etc.
  }

  // (click) with $event — MouseEvent receive panrom
  onButtonClick(event: MouseEvent): void {
    this.clickCount++;
    console.log('Click coordinates:', event.clientX, event.clientY);
  }

  // ── Interpolation helper method ────────────────────────────
  // Template la {{ getGrade() }} nu call pannuvom
  getGrade(): string {
    if (this.score >= 90) return 'A+';
    if (this.score >= 80) return 'A';
    if (this.score >= 70) return 'B';
    return 'C';
  }
}
