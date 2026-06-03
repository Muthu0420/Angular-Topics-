// ============================================================
// AppComponent — Main Shell
// ------------------------------------------------------------
// Idhu oru "container" — each topic component-a inga include panrom.
// New topic add aana, import panni <app-topicXX> tag add panrom.
// ============================================================

import { Component }        from '@angular/core';
import { CommonModule }     from '@angular/common';
import { Topic01Component } from './topic01/topic01.component';
import { Topic02Component } from './topic02/topic02.component';
import { Topic03Component } from './topic03/topic03.component';
import { Topic04Component } from './topic04/topic04.component';
import { Topic05Component } from './topic05/topic05.component';
import { Topic06Component } from './topic06/topic06.component';
import { Topic07Component } from './topic07/topic07.component';
import { Topic08Component } from './topic08/topic08.component';
import { Topic09Component } from './topic09/topic09.component';
import { Topic10Component } from './topic10/topic10.component';
import { Topic11Component } from './topic11/topic11.component';
import { Topic12Component } from './topic12/topic12.component';
import { Topic13Component } from './topic13/topic13.component';
import { Topic14Component } from './topic14/topic14.component';
import { Topic15Component } from './topic15/topic15.component';
import { Topic16Component } from './topic16/topic16.component';
import { Topic17Component } from './topic17/topic17.component';
import { Topic18Component } from './topic18/topic18.component';
import { Topic19Component } from './topic19/topic19.component';
import { Topic20Component } from './topic20/topic20.component';

@Component({
  selector:   'app-root',    // index.html la <app-root> tag-la render aagum
  standalone:  true,
  imports: [
    CommonModule,
    Topic01Component,        // Topic 01 component import pannrom
    Topic02Component,        // Topic 02 component import pannrom
    Topic03Component,        // Topic 03 component import pannrom
    Topic04Component,        // Topic 04 component import pannrom
    Topic05Component,        // Topic 05 component import pannrom
    Topic06Component,        // Topic 06 component import pannrom
    Topic07Component,        // Topic 07 component import pannrom
    Topic08Component,        // Topic 08 component import pannrom
    Topic09Component,        // Topic 09 component import pannrom
    Topic10Component,        // Topic 10 component import pannrom
    Topic11Component,        // Topic 11 component import pannrom
    Topic12Component,        // Topic 12 component import pannrom
    Topic13Component,        // Topic 13 component import pannrom
    Topic14Component,        // Topic 14 component import pannrom
    Topic15Component,        // Topic 15 component import pannrom
    Topic16Component,        // Topic 16 component import pannrom
    Topic17Component,        // Topic 17 component import pannrom
    Topic18Component,        // Topic 18 component import pannrom
    Topic19Component,        // Topic 19 component import pannrom
    Topic20Component,        // Topic 20 component import pannrom
  ],
  template: `
    <div class="shell">

      <!-- App Header -->
      <header>
        <h1>🅰️ Angular Topics — Live Learning</h1>
        <p>Oru topic씩 step-by-step paakuvoam!</p>
      </header>

      <!-- Topic Navigator -->
      <nav>
        <button
          *ngFor="let t of topics"
          (click)="activeTopic = t.id"
          [class.active]="activeTopic === t.id">
          {{ t.label }}
        </button>
      </nav>

      <!-- Topic Content Area -->
      <main>

        <!-- Topic 01: Decorators -->
        <app-topic01
          *ngIf="activeTopic === 1"
          [studentName]="'Karthik'">
          <!-- studentName @Input la pass pannrom -->
        </app-topic01>

        <!-- Topic 02: Data Binding -->
        <app-topic02 *ngIf="activeTopic === 2"></app-topic02>

        <!-- Topic 03: Structural Directives -->
        <app-topic03 *ngIf="activeTopic === 3"></app-topic03>

        <!-- Topic 04: Attribute Directives -->
        <app-topic04 *ngIf="activeTopic === 4"></app-topic04>

        <!-- Topic 05: Pipes -->
        <app-topic05 *ngIf="activeTopic === 5"></app-topic05>

        <!-- Topic 06: Advanced Decorators -->
        <app-topic06 *ngIf="activeTopic === 6"></app-topic06>

        <!-- Topic 07: Component Communication -->
        <app-topic07 *ngIf="activeTopic === 7"></app-topic07>

        <!-- Topic 08: Services & DI -->
        <app-topic08 *ngIf="activeTopic === 8"></app-topic08>

        <!-- Topic 09: Routing -->
        <app-topic09 *ngIf="activeTopic === 9"></app-topic09>

        <!-- Topic 10: Async Programming -->
        <app-topic10 *ngIf="activeTopic === 10"></app-topic10>

        <!-- Topic 11: Subjects & Observables -->
        <app-topic11 *ngIf="activeTopic === 11"></app-topic11>

        <!-- Topic 12: HttpClient -->
        <app-topic12 *ngIf="activeTopic === 12"></app-topic12>

        <!-- Topic 13: RxJS Operators -->
        <app-topic13 *ngIf="activeTopic === 13"></app-topic13>

        <!-- Topic 14: Lifecycle Hooks -->
        <app-topic14 *ngIf="activeTopic === 14"></app-topic14>

        <!-- Topic 15: Template-Driven Forms -->
        <app-topic15 *ngIf="activeTopic === 15"></app-topic15>

        <!-- Topic 16: Reactive Forms -->
        <app-topic16 *ngIf="activeTopic === 16"></app-topic16>

        <!-- Topic 17: JWT Authentication -->
        <app-topic17 *ngIf="activeTopic === 17"></app-topic17>

        <!-- Topic 18: Guards & Interceptors -->
        <app-topic18 *ngIf="activeTopic === 18"></app-topic18>

        <!-- Topic 19: Signals -->
        <app-topic19 *ngIf="activeTopic === 19"></app-topic19>

        <!-- Topic 20: Unit Testing -->
        <app-topic20 *ngIf="activeTopic === 20"></app-topic20>

      </main>

    </div>
  `,
  styles: [`
    * { box-sizing: border-box; margin: 0; padding: 0; }

    .shell {
      font-family: 'Segoe UI', Arial, sans-serif;
      min-height: 100vh;
      background: #fafafa;
    }

    header {
      background: #3f51b5;
      color: white;
      padding: 20px 30px;
    }
    header h1 { font-size: 24px; }
    header p  { font-size: 14px; opacity: 0.85; margin-top: 4px; }

    nav {
      background: #e8eaf6;
      padding: 12px 20px;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    nav button {
      padding: 6px 14px;
      border: 2px solid #3f51b5;
      background: white;
      color: #3f51b5;
      border-radius: 20px;
      cursor: pointer;
      font-size: 13px;
      transition: all 0.2s;
    }
    nav button.active,
    nav button:hover {
      background: #3f51b5;
      color: white;
    }

    main {
      padding: 24px 20px;
      max-width: 900px;
      margin: auto;
    }
  `]
})
export class AppComponent {
  // Active topic track pannuvoam — button click panna switch aagum
  activeTopic = 1;

  // Each topic-ku label define pannrom — nav buttons render aagum
  topics = [
    { id: 1, label: '01 - Decorators'  },
    { id: 2, label: '02 - Data Binding'    },
    { id: 3, label: '03 - Directives'      },
    { id: 4, label: '04 - Attr Directives' },
    { id: 5, label: '05 - Pipes'           },
    { id: 6, label: '06 - Adv Decorators'  },
    { id: 7, label: '07 - Component Comm'  },
    { id: 8, label: '08 - Services & DI'   },
    { id: 9,  label: '09 - Routing'         },
    { id: 10, label: '10 - Async'           },
    { id: 11, label: '11 - Subjects'        },
    { id: 12, label: '12 - HttpClient'     },
    { id: 13, label: '13 - RxJS Ops'      },
    { id: 14, label: '14 - Lifecycle'     },
    { id: 15, label: '15 - TDF'           },
    { id: 16, label: '16 - Reactive Forms'},
    { id: 17, label: '17 - JWT Auth'      },
    { id: 18, label: '18 - Guards & ICP'  },
    { id: 19, label: '19 - Signals'       },
    { id: 20, label: '20 - Unit Testing'  },
  ];
}
