// ============================================================
// TOPIC 06: Advanced Decorators
// ------------------------------------------------------------
// Topic 05 la Pipes paarthom — data format panninom.
// Ippo ADVANCED DECORATORS paakuvoam — components interact panra way!
//
// Decorators:
//  1. @Input          — parent→child data (required, transform, alias)
//  2. @Output         — child→parent event (EventEmitter)
//  3. @ViewChild      — template child element / component access
//  4. @ViewChildren   — multiple child elements access
//  5. @HostListener   — component's own events (in component, not directive)
//  6. @ContentChild   — ng-content projected element access
// ============================================================

import {
  Component, OnInit, AfterViewInit, OnDestroy,
  ViewChild, ViewChildren, QueryList,
  HostListener, ElementRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule }  from '@angular/forms';
import { TaskCardComponent, TaskCard } from './components/task-card.component';
import { PanelComponent }             from './components/panel.component';

@Component({
  selector:   'app-topic06',
  standalone:  true,
  imports:    [CommonModule, FormsModule, TaskCardComponent, PanelComponent],
  template: `
    <div class="box" #hostBox>
      <h2>Topic 06: Advanced Decorators</h2>

      <!-- ═══════════════════════════════════════════════════
           @Input + @Output — TaskCardComponent use panrom
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ &#64;Input + &#64;Output — Parent ↔ Child</h3>

        <!-- Event log -->
        <div class="event-log">
          <strong>Event Log:</strong>
          <span *ngFor="let e of eventLog | slice:0:4" class="log-entry">{{ e }}</span>
          <span *ngIf="eventLog.length === 0" class="log-empty">No events yet...</span>
        </div>

        <!-- Selected task info -->
        <div class="selected-info" *ngIf="selectedTask">
          ✅ Selected: <strong>{{ selectedTask.name }}</strong>
          (score: {{ selectedTask.score }}%)
        </div>

        <!-- Parent → Child via @Input -->
        <!-- Child → Parent via (taskSelected), (taskCompleted), (taskDeleted) -->
        <app-task-card
          *ngFor="let task of tasks; let i = index; trackBy: trackById"
          [task]="task"
          [isSelected]="selectedTask?.id === task.id"
          [cardIndex]="i"
          [highlightScore]="'80'"
          (taskSelected)="onTaskSelected($event)"
          (taskCompleted)="onTaskCompleted($event)"
          (taskDeleted)="onTaskDeleted($event)">
        </app-task-card>
      </section>


      <!-- ═══════════════════════════════════════════════════
           @ViewChild — template reference + child component access
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ &#64;ViewChild + &#64;ViewChildren</h3>

        <!-- #searchInput — @ViewChild template reference -->
        <div class="controls">
          <input #searchInput
                 [(ngModel)]="searchTerm"
                 placeholder="Search tasks..."
                 class="inp" />
          <button class="btn" (click)="focusSearch()">Focus Input</button>
          <button class="btn warn" (click)="clearAndFocus()">Clear + Focus</button>
        </div>

        <div class="view-child-info">
          <p>&#64;ViewChild('searchInput') element:</p>
          <code>nativeElement.tagName = {{ inputTagName }}</code>
        </div>

        <!-- @ViewChildren — all task-card instances access -->
        <p class="note">
          &#64;ViewChildren QueryList: found <strong>{{ cardCount }}</strong> TaskCard components
        </p>
      </section>


      <!-- ═══════════════════════════════════════════════════
           @HostListener — component level DOM events
           ═══════════════════════════════════════════════════ -->
      <section class="card" [class.key-active]="lastKeyPressed !== ''">
        <h3>3️⃣ &#64;HostListener — Global Events</h3>

        <div class="host-display">
          <div class="key-box">
            <span class="key-label">Last key pressed:</span>
            <kbd>{{ lastKeyPressed || '...' }}</kbd>
          </div>
          <div class="key-box">
            <span class="key-label">Window size:</span>
            <code>{{ windowWidth }} × {{ windowHeight }}</code>
          </div>
          <div class="key-box">
            <span class="key-label">Mouse position:</span>
            <code>X:{{ mouseX }}, Y:{{ mouseY }}</code>
          </div>
          <div class="key-box">
            <span class="key-label">Scroll Y:</span>
            <code>{{ scrollY }}px</code>
          </div>
        </div>

        <p class="note">Press any key, move mouse, or scroll — &#64;HostListener capture pannum!</p>
      </section>


      <!-- ═══════════════════════════════════════════════════
           @ContentChild — ng-content projection
           PanelComponent inside content project panrom
           ═══════════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ &#64;ContentChild — ng-content Projection</h3>
        <p class="note">PanelComponent-la content inject panrom — slot-based projection!</p>

        <!-- Panel 1 — all 3 slots use panrom -->
        <app-panel>
          <!-- named slot: [panel-title] -->
          <span panel-title>
            <span #panelIcon>📋</span> Task Summary Panel
          </span>

          <!-- default slot — body content -->
          <p #panelItem>Total tasks: <strong>{{ tasks.length }}</strong></p>
          <p #panelItem>Completed: <strong>{{ completedCount }}</strong></p>
          <p #panelItem>Pending: <strong>{{ tasks.length - completedCount }}</strong></p>

          <!-- named slot: [panel-footer] -->
          <span panel-footer>Last updated: just now</span>
        </app-panel>

        <!-- Panel 2 — different content, same component! -->
        <app-panel>
          <span panel-title>🎯 Selected Task Details</span>

          <div *ngIf="selectedTask; else noSelection">
            <p #panelItem><strong>Name:</strong> {{ selectedTask.name }}</p>
            <p #panelItem><strong>Priority:</strong> {{ selectedTask.priority }}</p>
            <p #panelItem><strong>Score:</strong> {{ selectedTask.score }}%</p>
          </div>
          <ng-template #noSelection>
            <p style="color:#9e9e9e">Select a task card above to see details here.</p>
          </ng-template>

          <span panel-footer>Click any card → Select button</span>
        </app-panel>
      </section>

    </div>
  `,
  styles: [`
    .box          { font-family:Arial, sans-serif; padding:20px; max-width:760px; margin:auto; }
    h2            { color:#3f51b5; margin-bottom:16px; }
    h3            { color:#e65100; margin-bottom:10px; font-size:15px; }
    .card         { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                    padding:16px; margin-bottom:16px; }
    .card.key-active { border-color:#3f51b5; }
    .controls     { display:flex; gap:8px; align-items:center; margin-bottom:10px; flex-wrap:wrap; }
    .inp          { flex:1; padding:8px 10px; border:1px solid #bbb; border-radius:5px; font-size:13px; }
    .btn          { padding:7px 14px; background:#3f51b5; color:white; border:none;
                    border-radius:5px; cursor:pointer; font-size:13px; white-space:nowrap; }
    .btn.warn     { background:#fb8c00; }
    .event-log    { background:#263238; color:#80cbc4; padding:10px; border-radius:6px;
                    margin-bottom:10px; font-size:12px; display:flex; flex-direction:column; gap:3px; }
    .log-entry    { border-bottom:1px solid #37474f; padding:2px 0; }
    .log-empty    { color:#546e7a; font-style:italic; }
    .selected-info{ background:#e8f5e9; border:1px solid #a5d6a7; padding:8px 12px;
                    border-radius:5px; margin-bottom:8px; font-size:13px; }
    .view-child-info{ background:white; border:1px solid #e8eaf6; border-radius:5px;
                    padding:10px; margin:8px 0; font-size:13px; }
    .host-display { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
    .key-box      { background:white; border:1px solid #e0e0e0; border-radius:6px;
                    padding:10px; display:flex; align-items:center; gap:8px; font-size:13px; }
    .key-label    { color:#9e9e9e; font-size:11px; white-space:nowrap; }
    kbd           { background:#37474f; color:#fff; padding:4px 10px; border-radius:4px;
                    font-size:16px; font-weight:bold; min-width:32px; text-align:center; }
    code          { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note         { font-size:12px; color:#757575; margin:6px 0; }
  `]
})
export class Topic06Component implements OnInit, AfterViewInit, OnDestroy {

  // ── @ViewChild — template #ref or component type ──────────

  // Template reference variable #searchInput access pannuvoam
  @ViewChild('searchInput') searchInputRef!: ElementRef<HTMLInputElement>;

  // @ViewChildren — all TaskCardComponent instances
  @ViewChildren(TaskCardComponent) taskCards!: QueryList<TaskCardComponent>;

  // ── Component state ────────────────────────────────────────
  tasks: TaskCard[] = [
    { id: 1, name: 'Learn Angular',  priority: 'high',   status: 'inprogress', score: 85 },
    { id: 2, name: 'Build Project',  priority: 'high',   status: 'pending',    score: 42 },
    { id: 3, name: 'Write Tests',    priority: 'medium', status: 'pending',    score: 70 },
    { id: 4, name: 'Deploy App',     priority: 'low',    status: 'done',       score: 95 },
  ];

  selectedTask: TaskCard | null = null;
  eventLog:     string[]        = [];
  searchTerm    = '';
  inputTagName  = '';
  cardCount     = 0;

  // ── @HostListener state ────────────────────────────────────
  lastKeyPressed = '';
  windowWidth    = 0;
  windowHeight   = 0;
  mouseX         = 0;
  mouseY         = 0;
  scrollY        = 0;
  private keyTimer: ReturnType<typeof setTimeout> | null = null;

  get completedCount(): number {
    return this.tasks.filter(t => t.status === 'done').length;
  }

  ngOnInit(): void {
    this.windowWidth  = window.innerWidth;
    this.windowHeight = window.innerHeight;
    console.log('%c Topic06: Advanced Decorators loaded!', 'color:#673ab7;font-weight:bold');
  }

  // ngAfterViewInit — @ViewChild ready aagum
  // ngOnInit-la access panna maataom — DOM ready illa!
  ngAfterViewInit(): void {
    // ElementRef access — safe here
    this.inputTagName = this.searchInputRef.nativeElement.tagName;  // INPUT

    // QueryList — all child components
    this.cardCount = this.taskCards.length;

    // QueryList changes listen pannuvoam
    this.taskCards.changes.subscribe(() => {
      this.cardCount = this.taskCards.length;
    });
  }

  ngOnDestroy(): void {
    if (this.keyTimer) clearTimeout(this.keyTimer);
  }

  // ── @HostListener — window / document level events ─────────

  // window keydown — any key press capture
  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    this.lastKeyPressed = event.key;
    // 2 seconds-la reset pannuvoam
    if (this.keyTimer) clearTimeout(this.keyTimer);
    this.keyTimer = setTimeout(() => this.lastKeyPressed = '', 2000);
  }

  // window resize — browser resize aana
  @HostListener('window:resize', ['$event'])
  onResize(): void {
    this.windowWidth  = window.innerWidth;
    this.windowHeight = window.innerHeight;
  }

  // document mousemove — mouse position track
  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    this.mouseX = event.clientX;
    this.mouseY = event.clientY;
  }

  // window scroll
  @HostListener('window:scroll')
  onScroll(): void {
    this.scrollY = window.scrollY;
  }

  // ── @Output handlers — child events receive pannuvoam ──────

  onTaskSelected(task: TaskCard): void {
    this.selectedTask = task;
    this.log(`Selected: "${task.name}"`);
  }

  onTaskCompleted(id: number): void {
    this.tasks = this.tasks.map(t =>
      t.id === id ? { ...t, status: 'done' as const } : t
    );
    const task = this.tasks.find(t => t.id === id);
    this.log(`Completed: "${task?.name}"`);
  }

  onTaskDeleted(id: number): void {
    const task = this.tasks.find(t => t.id === id);
    this.tasks = this.tasks.filter(t => t.id !== id);
    if (this.selectedTask?.id === id) this.selectedTask = null;
    this.log(`Deleted: "${task?.name}"`);
  }

  // ── @ViewChild methods ──────────────────────────────────────

  focusSearch(): void {
    // @ViewChild through DOM element directly access pannuvoam
    this.searchInputRef.nativeElement.focus();
    this.log('Focus on search input (via @ViewChild)');
  }

  clearAndFocus(): void {
    this.searchTerm = '';
    this.searchInputRef.nativeElement.value = '';
    this.searchInputRef.nativeElement.focus();
    this.log('Cleared + focused via @ViewChild');
  }

  // ── Helpers ────────────────────────────────────────────────
  trackById(_i: number, task: TaskCard): number { return task.id; }

  private log(msg: string): void {
    const time = new Date().toLocaleTimeString('en-IN', { hour12: false });
    this.eventLog.unshift(`[${time}] ${msg}`);  // newest first
    if (this.eventLog.length > 10) this.eventLog.pop();
  }
}
