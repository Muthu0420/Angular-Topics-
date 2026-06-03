// ============================================================
// Reactive Form Validators — function-based (no directive needed)
// Template-Driven-la directive → Reactive-la plain function!
// ============================================================

import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// ── Cross-field: password match ───────────────────────────
// FormGroup-level validator — two controls compare panrom
export function passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pass    = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  if (!pass || !confirm) return null;         // let required handle empty
  return pass === confirm ? null : { passwordMismatch: true };
}

// ── Field-level: no spaces allowed ───────────────────────
export function noSpaceValidator(ctrl: AbstractControl): ValidationErrors | null {
  const val = ctrl.value as string;
  if (!val) return null;
  return /\s/.test(val) ? { noSpace: true } : null;
}

// ── Factory: min word count ───────────────────────────────
// ValidatorFn factory — configurable validators
export function minWordsValidator(minWords: number): ValidatorFn {
  return (ctrl: AbstractControl): ValidationErrors | null => {
    const val   = (ctrl.value as string)?.trim() ?? '';
    const count = val ? val.split(/\s+/).length : 0;
    return count >= minWords
      ? null
      : { minWords: { required: minWords, actual: count } };
  };
}
