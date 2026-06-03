// ============================================================
// Custom Pipe — PriorityLabelPipe
// ------------------------------------------------------------
// @Pipe decorator use panni own pipe create panrom.
// {{ task.priority | priorityLabel }}
// {{ task.priority | priorityLabel:'emoji' }}
// ============================================================

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name:       'priorityLabel',  // template la use panra name
  standalone:  true,
  pure:        true,            // default true — input change aana mattum recalculate
                                // pure:false — every change detection run aagum (costly!)
})
export class PriorityLabelPipe implements PipeTransform {

  // transform() — pipe call aana Angular idha invoke pannum
  // value     = pipe-ku varum input  ({{ value | pipeName }})
  // ...args   = extra params         ({{ value | pipeName:arg1:arg2 }})
  transform(value: string, style: 'text' | 'emoji' | 'both' = 'both'): string {
    const map: Record<string, Record<string, string>> = {
      high:   { text: 'HIGH PRIORITY',   emoji: '🔴 High',   both: '🔴 HIGH' },
      medium: { text: 'MEDIUM PRIORITY', emoji: '🟡 Medium', both: '🟡 MEDIUM' },
      low:    { text: 'LOW PRIORITY',    emoji: '🟢 Low',    both: '🟢 LOW' },
    };
    // value undefined/unknown-a irundha original return panrom
    return map[value]?.[style] ?? value;
  }
}
