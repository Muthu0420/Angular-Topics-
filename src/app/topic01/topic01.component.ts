// ============================================================
// TOPIC 01: Decorators - Basics
// ------------------------------------------------------------
// Decorator nu enna na? TypeScript la oru special syntax —
// oru class-ku (or property-ku) extra "metadata" attach pannum.
// Angular antha metadata paarthu component/service/pipe create pannum.
// ============================================================

import { Component, Input, OnInit } from '@angular/core';
import { CommonModule }             from '@angular/common';

// ----------------------------------------------------------
// 1. @Component — Oru class-a Angular Component-a maatum
// ----------------------------------------------------------
// selector   → HTML-la epdi tag use pannanom
// standalone → NgModule thevai illai (Angular 17+ style)
// imports    → template-la use panrom external things
// template   → component-oda HTML
// styles     → component-ku scope aana CSS
// ----------------------------------------------------------
@Component({
  selector:   'app-topic01',         // <app-topic01> tag la render aagum
  standalone:  true,
  imports:    [CommonModule],         // *ngIf, *ngFor use panna vendam
  template:   `
    <div class="box">

      <!-- Interpolation: double curly braces la variable value show pannudu -->
      <h2>{{ topicTitle }}</h2>
      <p>{{ description }}</p>
      <hr />

      <!-- 1A. Component metadata section -->
      <section>
        <h3>1A. &#64;Component Decorator</h3>
        <p>Selector: <code>app-topic01</code></p>
        <p>Standalone: <code>true</code></p>
        <p>Current Time: <code>{{ currentTime }}</code></p>
      </section>
      <hr />

      <!-- 1B. Input decorator section -->
      <section>
        <h3>1B. &#64;Input Decorator</h3>
        <p>
          Parent anuppa data: <strong>{{ studentName }}</strong>
        </p>
        <p><em>(ippo default value use panrom — Topic 06 la deep dive pannuvoam)</em></p>
      </section>
      <hr />

      <!-- 1C. Decorator types overview -->
      <section>
        <h3>1C. Angular-la Common Decorators</h3>
        <ul>
          <li *ngFor="let d of decoratorList">
            <code>{{ d.name }}</code> — {{ d.use }}
          </li>
        </ul>
      </section>
      <hr />

      <!-- 1D. Common Mistake showcase -->
      <section class="mistake">
        <h3>⚠️ Common Mistake</h3>
        <pre>{{ commonMistake }}</pre>
        <p class="fix">✅ Fix: <code>{{ fix }}</code></p>
      </section>

    </div>
  `,
  styles: [`
    .box        { font-family: Arial, sans-serif; padding: 20px; max-width: 700px; margin: auto; }
    h2          { color: #3f51b5; }
    h3          { color: #e65100; margin-top: 16px; }
    section     { background: #f5f5f5; padding: 12px 16px; border-radius: 6px; margin: 8px 0; }
    code        { background: #e8eaf6; padding: 2px 6px; border-radius: 3px; font-size: 13px; }
    pre         { background: #263238; color: #ef9a9a; padding: 10px; border-radius: 4px; font-size: 12px; overflow-x: auto; white-space: pre-wrap; }
    .fix        { color: #2e7d32; font-weight: bold; }
    .mistake    { border-left: 4px solid red; }
    ul          { padding-left: 20px; }
    li          { margin: 6px 0; }
  `]
})
export class Topic01Component implements OnInit {

  // @Input — parent component pass panra value receive panrom
  // ippovaikku default value use panrom
  @Input() studentName: string = 'Arjun (default)';

  // Component properties — template-la {{ }} la use pannuvoam
  topicTitle   = 'Topic 01: Decorators - Basics';
  description  = 'Decorator nu enna, Angular la enna use nu paakuvoam!';
  currentTime  = '';

  // Decorator types list — *ngFor la render aagum
  decoratorList = [
    { name: '@Component',   use: 'Class-a UI component-a define pannum'           },
    { name: '@Injectable',  use: 'Class-a Service-a define pannum (DI-ku ready)'   },
    { name: '@Pipe',        use: 'Custom pipe create pannum ({{ value | pipe }})'  },
    { name: '@Directive',   use: 'Custom HTML attribute create pannum'             },
    { name: '@Input',       use: 'Parent to Child data pass pannum'                },
    { name: '@Output',      use: 'Child to Parent event anuppaadu'                 },
    { name: '@NgModule',    use: 'Old style module define pannum (legacy)'         },
  ];

  // Common mistake text
  commonMistake = `// WRONG — standalone:true la BrowserModule vendam
@Component({
  standalone: true,
  imports: [BrowserModule],  // ERROR varum!
})`;

  fix = `imports: [CommonModule]  // standalone la indha maadhiri use pannu`;

  // ngOnInit — component DOM-la appear aana call aagum
  ngOnInit(): void {
    this.currentTime = new Date().toLocaleTimeString('en-IN');
    console.log('%c Topic01: ngOnInit called!', 'color: green; font-weight: bold');
    console.log('studentName @Input value:', this.studentName);
    console.log('decoratorList items count:', this.decoratorList.length);
  }
}
