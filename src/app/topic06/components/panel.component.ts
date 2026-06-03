// ============================================================
// PanelComponent — @ContentChild + ng-content demo
// ------------------------------------------------------------
// ng-content = slot-based content projection
// @ContentChild = projected content la specific element access
// ============================================================

import {
  Component, ContentChild, ContentChildren,
  QueryList, AfterContentInit, ElementRef
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector:   'app-panel',
  standalone:  true,
  imports:    [CommonModule],
  template: `
    <div class="panel">
      <!-- Panel title — ng-content slot (named) -->
      <div class="panel-title">
        <ng-content select="[panel-title]"></ng-content>
      </div>

      <!-- Panel body — default slot -->
      <div class="panel-body">
        <ng-content></ng-content>
      </div>

      <!-- Panel footer — named slot -->
      <div class="panel-footer" *ngIf="hasFooter">
        <ng-content select="[panel-footer]"></ng-content>
      </div>

      <p class="meta">Projected items count: {{ itemCount }}</p>
    </div>
  `,
  styles: [`
    .panel        { border:2px solid #3f51b5; border-radius:8px; overflow:hidden; margin:8px 0; }
    .panel-title  { background:#3f51b5; color:white; padding:10px 14px; font-weight:bold; }
    .panel-body   { padding:14px; }
    .panel-footer { background:#e8eaf6; padding:8px 14px; font-size:12px; color:#555; }
    .meta         { font-size:11px; color:#9e9e9e; padding:0 14px 8px; margin:0; }
  `]
})
export class PanelComponent implements AfterContentInit {

  // @ContentChild — projected content la single element access
  // ng-content inside reference variable use panna maataom directly,
  // adhaanala @ContentChild use panrom
  @ContentChild('panelIcon') panelIcon!: ElementRef;

  // @ContentChildren — projected content la multiple elements access
  @ContentChildren('panelItem') panelItems!: QueryList<ElementRef>;

  hasFooter  = true;
  itemCount  = 0;

  // ngAfterContentInit — projected content ready aana call aagum
  // ngOnInit-la @ContentChild access panna maataom — not ready yet!
  ngAfterContentInit(): void {
    this.itemCount = this.panelItems?.length ?? 0;

    if (this.panelIcon) {
      console.log('Panel icon found:', this.panelIcon.nativeElement.textContent);
    }
    console.log('Projected item count:', this.itemCount);
  }
}
