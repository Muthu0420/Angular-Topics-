// ============================================================
// CounterBoxComponent — Singleton vs Non-singleton VISUAL demo
// ------------------------------------------------------------
// providers:[] la service provide pannina → OWN instance.
// providers:[] illama → SHARED singleton instance.
// ============================================================

import { Component, inject, Input } from '@angular/core';
import { CommonModule }   from '@angular/common';
import { CounterService } from '../services/counter.service';

@Component({
  selector:   'app-counter-box',
  standalone:  true,
  imports:    [CommonModule],

  // providers HERE = this component + children ku NEW instance!
  // Idha comment/uncomment panni singleton effect paakalam.
  // providers: [CounterService],  // ← uncomment = own instance

  template: `
    <div class="cbox" [style.border-color]="color">
      <div class="cbox-title" [style.background]="color">
        {{ label }}
        <span class="instance-id">Instance: {{ svc.instanceId }}</span>
      </div>
      <div class="count-display">{{ svc.count() }}</div>
      <div class="computed-row">
        <span>×2 = {{ svc.doubled() }}</span>
        <span>Positive: {{ svc.isPositive() ? '✅' : '❌' }}</span>
      </div>
      <div class="cbox-actions">
        <button class="cbtn" (click)="svc.decrement(label)">−</button>
        <button class="cbtn reset" (click)="svc.reset(label)">0</button>
        <button class="cbtn plus"  (click)="svc.increment(label)">+</button>
      </div>
    </div>
  `,
  styles: [`
    .cbox         { border:2px solid; border-radius:8px; overflow:hidden;
                    margin:6px; flex:1; min-width:160px; }
    .cbox-title   { color:white; padding:8px 12px; font-size:12px;
                    font-weight:bold; display:flex; justify-content:space-between; }
    .instance-id  { font-size:10px; opacity:0.85; font-weight:normal; font-family:monospace; }
    .count-display{ font-size:48px; font-weight:bold; text-align:center;
                    padding:12px; color:#37474f; }
    .computed-row { display:flex; justify-content:space-around; font-size:12px;
                    color:#757575; padding:0 12px 8px; }
    .cbox-actions { display:flex; justify-content:center; gap:8px; padding:10px; }
    .cbtn         { width:36px; height:36px; border:none; border-radius:50%;
                    font-size:18px; font-weight:bold; cursor:pointer;
                    background:#eceff1; color:#37474f; }
    .cbtn.reset   { background:#fff9c4; color:#f57f17; font-size:13px; }
    .cbtn.plus    { background:#e8f5e9; color:#2e7d32; }
  `]
})
export class CounterBoxComponent {
  @Input() label = 'Counter';
  @Input() color = '#3f51b5';

  // inject() — Topic 07 la paarthom. Cleaner than constructor.
  svc = inject(CounterService);
}
