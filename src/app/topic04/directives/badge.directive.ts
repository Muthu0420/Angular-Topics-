// ============================================================
// Custom Attribute Directive — BadgeDirective
// ------------------------------------------------------------
// Host element la click count badge dynamically add panrom.
// HostListener + HostBinding combo demonstrate pannuvoam.
// ============================================================

import {
  Directive,
  HostBinding,   // host element property/attribute bind ku
  HostListener,
  Input,
  OnInit,
} from '@angular/core';

@Directive({
  selector:   '[appBadge]',
  standalone:  true,
})
export class BadgeDirective implements OnInit {

  @Input() appBadge = 'Click me!';  // initial label

  // @HostBinding — host element-oda property directly bind panrom
  // ElementRef thevai illa — declarative style!
  @HostBinding('attr.title') tooltipText  = '';      // HTML title attribute
  @HostBinding('style.cursor')            cursor     = 'pointer';
  @HostBinding('style.outline')           outline    = 'none';

  private clickCount = 0;

  ngOnInit(): void {
    this.tooltipText = `${this.appBadge} — 0 clicks`;
  }

  @HostListener('click')
  onClick(): void {
    this.clickCount++;
    this.tooltipText = `${this.appBadge} — ${this.clickCount} clicks`;
    // Outline flash effect
    this.outline = '2px solid #3f51b5';
    setTimeout(() => this.outline = 'none', 300);
  }
}
