// ============================================================
// Custom Pipe — TruncatePipe
// ------------------------------------------------------------
// Long text-a given length-la cut panni "..." add panrom.
// {{ task.name | truncate:20 }}
// {{ task.name | truncate:20:'>>>' }}
// ============================================================

import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name:       'truncate',
  standalone:  true,
  pure:        true,
})
export class TruncatePipe implements PipeTransform {

  transform(value: string, limit = 30, trail = '...'): string {
    if (!value) return '';
    // value length limit-a vida kuravaa irundha as-is return
    return value.length <= limit
      ? value
      : value.slice(0, limit) + trail;
  }
}
