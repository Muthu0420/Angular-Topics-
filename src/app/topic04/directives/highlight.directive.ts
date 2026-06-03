// ============================================================
// Custom Attribute Directive — HighlightDirective
// ------------------------------------------------------------
// @Directive decorator use panni custom attribute create panrom.
// [appHighlight] nu HTML la use pannuvom.
// ============================================================

import {
  Directive,
  ElementRef,    // actual DOM element access ku
  HostListener,  // element events listen ku
  Input,         // outside color receive ku
  OnInit,
  Renderer2,     // DOM safe-a manipulate panna (nativeElement direct-a touch agadu)
} from '@angular/core';

@Directive({
  selector:   '[appHighlight]',  // [] means attribute directive
                                 // <div appHighlight> nu use pannuvom
  standalone:  true,
})
export class HighlightDirective implements OnInit {

  // Parent component pass panra color — default yellow
  @Input() appHighlight   = '#fff9c4';   // highlight color
  @Input() defaultColor   = 'white';     // mouse leave aana restore color

  constructor(
    private el: ElementRef,   // host element reference
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    // Initial background set panrom
    this.setBackground(this.defaultColor);
  }

  // Mouse enter aana highlight color set panrom
  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.setBackground(this.appHighlight);
  }

  // Mouse leave aana original color restore panrom
  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.setBackground(this.defaultColor);
  }

  // Renderer2 use panna reason: SSR (Server Side Rendering) safe,
  // nativeElement.style direct touch pannala security/platform issues varum
  private setBackground(color: string): void {
    this.renderer.setStyle(this.el.nativeElement, 'background-color', color);
    this.renderer.setStyle(this.el.nativeElement, 'transition', 'background-color 0.3s');
  }
}
