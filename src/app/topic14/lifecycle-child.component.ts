// ============================================================
// LifecycleChildComponent — ALL hooks demonstrate panrom
// Parent @Input change panna ngOnChanges fire aagum.
// *ngIf=false panna ngOnDestroy fire aagum.
// ============================================================

import {
  Component, Input, OnChanges, OnInit, DoCheck,
  AfterContentInit, AfterContentChecked,
  AfterViewInit, AfterViewChecked, OnDestroy,
  SimpleChanges, signal, Output, EventEmitter
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface HookLog {
  hook:    string;
  detail:  string;
  time:    string;
  color:   string;
}

@Component({
  selector:   'app-lifecycle-child',
  standalone:  true,
  imports:    [CommonModule],
  template: `
    <div class="child-box">
      <div class="child-header">
        Child Component — value: <strong>{{ value }}</strong> | label: <strong>"{{ label }}"</strong>
      </div>
      <div class="hook-terminal">
        <div *ngFor="let l of logs()" class="hook-row" [style.border-left-color]="l.color">
          <span class="hook-time">{{ l.time }}</span>
          <span class="hook-name" [style.color]="l.color">{{ l.hook }}</span>
          <span class="hook-detail">{{ l.detail }}</span>
        </div>
        <p *ngIf="logs().length === 0" class="empty-log">Hooks log idha kaanum...</p>
      </div>
    </div>
  `,
  styles: [`
    .child-box    { border:2px dashed #7986cb; border-radius:8px; padding:12px;
                    background:#e8eaf6; margin-top:8px; }
    .child-header { font-size:13px; color:#3f51b5; font-weight:bold; margin-bottom:8px; }
    .hook-terminal{ background:#1e272e; border-radius:5px; padding:8px;
                    max-height:220px; overflow-y:auto; }
    .hook-row     { display:flex; gap:8px; padding:3px 0 3px 8px;
                    border-left:3px solid #546e7a; border-bottom:1px solid #2d3436;
                    font-size:11px; font-family:monospace; }
    .hook-time    { color:#546e7a; min-width:90px; }
    .hook-name    { min-width:140px; font-weight:bold; }
    .hook-detail  { color:#b0bec5; }
    .empty-log    { color:#546e7a; font-size:11px; font-style:italic; margin:4px 0; }
  `]
})
export class LifecycleChildComponent
  implements OnChanges, OnInit, DoCheck,
             AfterContentInit, AfterContentChecked,
             AfterViewInit, AfterViewChecked, OnDestroy {

  @Input() value: number = 0;
  @Input() label: string = '';
  @Output() hookFired = new EventEmitter<string>();

  logs = signal<HookLog[]>([]);

  private doCheckCount = 0;

  // Called BEFORE ngOnInit, on every @Input change
  ngOnChanges(changes: SimpleChanges): void {
    const details: string[] = [];
    for (const key in changes) {
      const c = changes[key];
      details.push(`${key}: ${c.previousValue} → ${c.currentValue}${c.firstChange ? ' (first)' : ''}`);
    }
    this.log('ngOnChanges', details.join(' | '), '#ffb74d');
    this.hookFired.emit('ngOnChanges');
  }

  // Called ONCE after first ngOnChanges — @Input values available here!
  ngOnInit(): void {
    this.log('ngOnInit', `value=${this.value}, label="${this.label}" ready`, '#81c784');
    this.hookFired.emit('ngOnInit');
  }

  // Called on EVERY change detection cycle — use sparingly!
  ngDoCheck(): void {
    this.doCheckCount++;
    if (this.doCheckCount <= 3) {   // only first 3 log (fires very often)
      this.log('ngDoCheck', `call #${this.doCheckCount} (fires every CD cycle!)`, '#80deea');
    }
    this.hookFired.emit('ngDoCheck');
  }

  // Called after ng-content projected — ContentChild available
  ngAfterContentInit(): void {
    this.log('ngAfterContentInit', 'ng-content projected & ready', '#ce93d8');
    this.hookFired.emit('ngAfterContentInit');
  }

  ngAfterContentChecked(): void {
    // fires very often — only log first 2
    if (this.logs().filter(l => l.hook === 'ngAfterContentChecked').length < 2) {
      this.log('ngAfterContentChecked', 'content checked', '#b39ddb');
    }
  }

  // Called after view + child views rendered — ViewChild available!
  ngAfterViewInit(): void {
    this.log('ngAfterViewInit', 'view rendered — ViewChild/ElementRef usable now', '#ef9a9a');
    this.hookFired.emit('ngAfterViewInit');
  }

  ngAfterViewChecked(): void {
    if (this.logs().filter(l => l.hook === 'ngAfterViewChecked').length < 2) {
      this.log('ngAfterViewChecked', 'view checked', '#f48fb1');
    }
  }

  // Called when component destroyed (*ngIf=false or route leave)
  ngOnDestroy(): void {
    // cleanup pannuvoam — subscriptions, timers, event listeners
    this.log('ngOnDestroy', '🧹 cleanup time! unsubscribe, clearInterval etc.', '#ff8a65');
    this.hookFired.emit('ngOnDestroy');
  }

  private log(hook: string, detail: string, color: string): void {
    const time = new Date().toLocaleTimeString('en-IN', { hour12: false, second: '2-digit',
      fractionalSecondDigits: 3 } as any);
    this.logs.update(l => [...l, { hook, detail, time, color }]);
  }
}
