// ============================================================
// unsavedChangesGuard — canDeactivate: unsaved changes warn
// Component CanDeactivate interface implement pannanum.
// ============================================================

import { CanDeactivateFn }  from '@angular/router';
import { Observable }       from 'rxjs';

// Interface — component implement panna vendiya contract
export interface CanDeactivateComponent {
  canDeactivate(): boolean | Observable<boolean> | Promise<boolean>;
}

// Function-based guard (Angular 15+)
export const unsavedChangesGuard: CanDeactivateFn<CanDeactivateComponent> =
  (component) => component.canDeactivate();
