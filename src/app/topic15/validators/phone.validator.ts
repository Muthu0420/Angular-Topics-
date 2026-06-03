// ============================================================
// PhoneValidator — Custom Template-Driven Form Validator
// NG_VALIDATORS token-la register pannuvom.
// India phone: 10 digits, 6-9 la start aaganum.
// ============================================================

import { Directive, Input }           from '@angular/core';
import {
  AbstractControl, NG_VALIDATORS,
  ValidationErrors, Validator
} from '@angular/forms';

@Directive({
  selector:    '[appPhone]',
  standalone:   true,
  providers: [{
    provide:     NG_VALIDATORS,
    useExisting: PhoneValidatorDirective,
    multi:       true
  }]
})
export class PhoneValidatorDirective implements Validator {
  @Input() appPhone = '';   // optional config (unused here)

  validate(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;
    if (!val) return null;                       // required handles empty
    const ok = /^[6-9]\d{9}$/.test(val.trim()); // 10 digits, starts 6-9
    return ok ? null : { phone: { actual: val } };
  }
}
