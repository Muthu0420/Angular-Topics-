// ============================================================
// TOPIC 15: Template-Driven Forms
// ------------------------------------------------------------
// HTML template-la form logic define pannuvom — Angular auto track.
// Simple forms-ku perfect. Complex logic → Reactive Forms (Topic 16).
//
// Concepts:
//  1. FormsModule + ngModel       — two-way binding
//  2. ngForm + template ref (#f)  — form-level access
//  3. Built-in validators          — required, minlength, email, pattern, min/max
//  4. Error display pattern        — dirty/touched + errors?
//  5. ngModelGroup                 — field grouping
//  6. ngSubmit + reset             — form submission
//  7. Custom validator directive   — NG_VALIDATORS pattern
// ============================================================

import { Component, signal, ViewChild } from '@angular/core';
import { CommonModule }                  from '@angular/common';
import { FormsModule, NgForm }           from '@angular/forms';
import { PhoneValidatorDirective }       from './validators/phone.validator';

@Component({
  selector:   'app-topic15',
  standalone:  true,
  imports:    [CommonModule, FormsModule, PhoneValidatorDirective],
  template: `
    <div class="box">
      <h2>Topic 15: Template-Driven Forms</h2>
      <p class="subtitle">
        HTML template-la <code>ngModel</code> + validators — Angular auto-track!
      </p>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 1: Setup + ngModel basics
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>⚙️ Setup + ngModel — Two-way binding</h3>
        <pre class="code">{{ setupCode }}</pre>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 2: Simple Login Form — basics
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ Simple Form — ngForm, ngModel, ngSubmit</h3>
        <pre class="code">{{ simpleFormCode }}</pre>

        <form #loginForm="ngForm" (ngSubmit)="onLogin(loginForm)" novalidate>

          <!-- Email field -->
          <div class="field-wrap">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              [(ngModel)]="loginData.email"
              #emailCtrl="ngModel"
              required
              email
              class="field"
              [class.invalid]="emailCtrl.invalid && emailCtrl.touched"
              placeholder="email@example.com" />
            <div class="errors" *ngIf="emailCtrl.invalid && emailCtrl.touched">
              <span *ngIf="emailCtrl.errors?.['required']">⚠️ Email required!</span>
              <span *ngIf="emailCtrl.errors?.['email']">⚠️ Invalid email format!</span>
            </div>
          </div>

          <!-- Password field -->
          <div class="field-wrap">
            <label>Password *</label>
            <input
              type="password"
              name="password"
              [(ngModel)]="loginData.password"
              #passCtrl="ngModel"
              required
              minlength="6"
              class="field"
              [class.invalid]="passCtrl.invalid && passCtrl.touched"
              placeholder="min 6 characters" />
            <div class="errors" *ngIf="passCtrl.invalid && passCtrl.touched">
              <span *ngIf="passCtrl.errors?.['required']">⚠️ Password required!</span>
              <span *ngIf="passCtrl.errors?.['minlength']">
                ⚠️ Min 6 chars —
                {{ passCtrl.errors?.['minlength'].actualLength }}/6 entered
              </span>
            </div>
          </div>

          <!-- Form state display -->
          <div class="form-state-row">
            <span class="state-chip" [class.valid]="loginForm.valid"
                                     [class.invalid-chip]="loginForm.invalid">
              Form: {{ loginForm.valid ? '✅ Valid' : '❌ Invalid' }}
            </span>
            <span class="state-chip">
              Dirty: {{ loginForm.dirty ? '✏️ Yes' : '🔘 No' }}
            </span>
            <span class="state-chip">
              Touched: {{ loginForm.touched ? '👆 Yes' : '🔘 No' }}
            </span>
          </div>

          <div class="btn-row">
            <button type="submit" class="btn blue"
                    [disabled]="loginForm.invalid">Login</button>
            <button type="button" class="btn gray"
                    (click)="loginForm.resetForm(); loginData = { email:'', password:'' }">
              Reset
            </button>
          </div>

        </form>

        <div *ngIf="loginMsg()" class="submit-result">
          {{ loginMsg() }}
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 3: Full Registration Form
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ Registration Form — All Validators + ngModelGroup</h3>
        <pre class="code">{{ validatorsCode }}</pre>

        <form #regForm="ngForm" (ngSubmit)="onRegister(regForm)" novalidate>

          <!-- Name -->
          <div class="field-wrap">
            <label>Full Name * <span class="hint">(min 3 chars)</span></label>
            <input name="name" [(ngModel)]="regData.name"
                   #nameCtrl="ngModel"
                   required minlength="3" maxlength="50"
                   class="field"
                   [class.invalid]="nameCtrl.invalid && nameCtrl.touched"
                   placeholder="Enter full name" />
            <div class="errors" *ngIf="nameCtrl.invalid && nameCtrl.touched">
              <span *ngIf="nameCtrl.errors?.['required']">⚠️ Name required!</span>
              <span *ngIf="nameCtrl.errors?.['minlength']">
                ⚠️ Min 3 chars ({{ nameCtrl.errors?.['minlength'].actualLength }} entered)
              </span>
            </div>
            <div class="char-count" *ngIf="regData.name">
              {{ regData.name.length }}/50
            </div>
          </div>

          <!-- Email -->
          <div class="field-wrap">
            <label>Email *</label>
            <input type="email" name="regEmail" [(ngModel)]="regData.email"
                   #regEmailCtrl="ngModel"
                   required email
                   class="field"
                   [class.invalid]="regEmailCtrl.invalid && regEmailCtrl.touched"
                   placeholder="email@example.com" />
            <div class="errors" *ngIf="regEmailCtrl.invalid && regEmailCtrl.touched">
              <span *ngIf="regEmailCtrl.errors?.['required']">⚠️ Email required!</span>
              <span *ngIf="regEmailCtrl.errors?.['email']">⚠️ Valid email enter pannu!</span>
            </div>
          </div>

          <!-- Phone — custom validator -->
          <div class="field-wrap">
            <label>Phone * <span class="hint">(10 digits, 6-9 start)</span></label>
            <input type="tel" name="phone" [(ngModel)]="regData.phone"
                   #phoneCtrl="ngModel"
                   required appPhone
                   class="field"
                   [class.invalid]="phoneCtrl.invalid && phoneCtrl.touched"
                   placeholder="9876543210" />
            <div class="errors" *ngIf="phoneCtrl.invalid && phoneCtrl.touched">
              <span *ngIf="phoneCtrl.errors?.['required']">⚠️ Phone required!</span>
              <span *ngIf="phoneCtrl.errors?.['phone']">⚠️ Valid 10-digit India number enter pannu!</span>
            </div>
          </div>

          <!-- Age — min/max -->
          <div class="field-wrap">
            <label>Age * <span class="hint">(18–100)</span></label>
            <input type="number" name="age" [(ngModel)]="regData.age"
                   #ageCtrl="ngModel"
                   required min="18" max="100"
                   class="field field-sm"
                   [class.invalid]="ageCtrl.invalid && ageCtrl.touched" />
            <div class="errors" *ngIf="ageCtrl.invalid && ageCtrl.touched">
              <span *ngIf="ageCtrl.errors?.['required']">⚠️ Age required!</span>
              <span *ngIf="ageCtrl.errors?.['min']">⚠️ 18+ aaganum!</span>
              <span *ngIf="ageCtrl.errors?.['max']">⚠️ Max 100!</span>
            </div>
          </div>

          <!-- Role — select dropdown -->
          <div class="field-wrap">
            <label>Role *</label>
            <select name="role" [(ngModel)]="regData.role"
                    #roleCtrl="ngModel" required
                    class="field"
                    [class.invalid]="roleCtrl.invalid && roleCtrl.touched">
              <option value="">-- Select --</option>
              <option value="dev">Developer</option>
              <option value="design">Designer</option>
              <option value="pm">Product Manager</option>
            </select>
            <div class="errors" *ngIf="roleCtrl.invalid && roleCtrl.touched">
              <span *ngIf="roleCtrl.errors?.['required']">⚠️ Role select pannu!</span>
            </div>
          </div>

          <!-- Address — ngModelGroup -->
          <div class="group-wrap" ngModelGroup="address" #addrGroup="ngModelGroup">
            <div class="group-label">
              Address
              <span class="group-badge"
                    [class.valid-badge]="addrGroup.valid"
                    [class.invalid-badge]="addrGroup.invalid && addrGroup.touched">
                ngModelGroup: {{ addrGroup.valid ? '✅' : '❌' }}
              </span>
            </div>

            <div class="field-wrap">
              <label>Street *</label>
              <input name="street" [(ngModel)]="regData.address.street"
                     #streetCtrl="ngModel" required
                     class="field"
                     [class.invalid]="streetCtrl.invalid && streetCtrl.touched"
                     placeholder="123 Main St" />
              <div class="errors" *ngIf="streetCtrl.invalid && streetCtrl.touched">
                <span *ngIf="streetCtrl.errors?.['required']">⚠️ Street required!</span>
              </div>
            </div>

            <div class="field-row">
              <div class="field-wrap flex1">
                <label>City *</label>
                <input name="city" [(ngModel)]="regData.address.city"
                       #cityCtrl="ngModel" required
                       class="field"
                       [class.invalid]="cityCtrl.invalid && cityCtrl.touched"
                       placeholder="Chennai" />
                <div class="errors" *ngIf="cityCtrl.invalid && cityCtrl.touched">
                  <span *ngIf="cityCtrl.errors?.['required']">⚠️ City required!</span>
                </div>
              </div>
              <div class="field-wrap w120">
                <label>Pincode *</label>
                <input name="pincode" [(ngModel)]="regData.address.pincode"
                       #pincodeCtrl="ngModel"
                       required pattern="[0-9]{6}"
                       class="field"
                       [class.invalid]="pincodeCtrl.invalid && pincodeCtrl.touched"
                       placeholder="600001" />
                <div class="errors" *ngIf="pincodeCtrl.invalid && pincodeCtrl.touched">
                  <span *ngIf="pincodeCtrl.errors?.['required']">⚠️ Pincode required!</span>
                  <span *ngIf="pincodeCtrl.errors?.['pattern']">⚠️ 6 digits enter pannu!</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Terms checkbox -->
          <div class="field-wrap">
            <label class="checkbox-label">
              <input type="checkbox" name="terms" [(ngModel)]="regData.terms"
                     #termsCtrl="ngModel" required />
              Terms & Conditions agree panrein *
            </label>
            <div class="errors" *ngIf="termsCtrl.invalid && termsCtrl.touched">
              <span *ngIf="termsCtrl.errors?.['required']">⚠️ Terms agree pannu!</span>
            </div>
          </div>

          <!-- Overall form state -->
          <div class="form-state-row">
            <span class="state-chip" [class.valid]="regForm.valid"
                                     [class.invalid-chip]="regForm.invalid">
              Form: {{ regForm.valid ? '✅ Valid' : '❌ Invalid' }}
            </span>
            <span class="state-chip">Dirty: {{ regForm.dirty ? '✏️' : '🔘' }}</span>
          </div>

          <div class="btn-row">
            <button type="submit" class="btn green"
                    [disabled]="regForm.invalid">Register</button>
            <button type="button" class="btn gray"
                    (click)="resetReg(regForm)">Reset</button>
          </div>

        </form>

        <div *ngIf="regMsg()" class="submit-result green-result">
          {{ regMsg() }}
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 4: Error display pattern
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ Validator States — dirty / touched / pristine</h3>
        <pre class="code">{{ statesCode }}</pre>
        <table class="ref-table">
          <tr><th>State</th><th>Meaning</th><th>CSS class</th></tr>
          <tr *ngFor="let s of controlStates">
            <td><code>{{ s.state }}</code></td>
            <td>{{ s.meaning }}</td>
            <td><code>{{ s.css }}</code></td>
          </tr>
        </table>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 5: Custom validator pattern
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ Custom Validator Directive — NG_VALIDATORS</h3>
        <pre class="code">{{ customValidatorCode }}</pre>
        <p class="note">
          Phone field-la <code>appPhone</code> directive use panninom — 10 digit India number validate pannum.
          Same pattern use panni — GST, IFSC, Aadhaar validate pannalam!
        </p>
      </section>

    </div>
  `,
  styles: [`
    .box        { font-family:Arial,sans-serif; padding:20px; max-width:700px; margin:auto; }
    h2          { color:#3f51b5; margin-bottom:4px; }
    h3          { color:#e65100; margin-bottom:10px; font-size:15px; }
    .subtitle   { color:#757575; font-size:13px; margin-bottom:16px; }
    .card       { background:#f9f9f9; border:1px solid #e0e0e0; border-radius:8px;
                  padding:16px; margin-bottom:16px; }
    pre.code    { background:#263238; color:#cfd8dc; padding:12px; border-radius:6px;
                  font-size:11px; overflow-x:auto; white-space:pre-wrap; margin:0 0 12px; }
    code        { background:#e8eaf6; padding:2px 6px; border-radius:3px; font-size:12px; }
    .note       { font-size:12px; color:#757575; margin:6px 0; }
    .hint       { font-size:11px; color:#9e9e9e; font-weight:normal; }

    /* Form fields */
    .field-wrap { margin-bottom:14px; position:relative; }
    .field-row  { display:flex; gap:10px; }
    .flex1      { flex:1; }
    .w120       { width:120px; }
    label       { display:block; font-size:13px; font-weight:bold; color:#333; margin-bottom:4px; }
    .field      { width:100%; padding:9px 12px; border:2px solid #b0bec5; border-radius:6px;
                  font-size:14px; outline:none; transition:border-color 0.2s; box-sizing:border-box; }
    .field:focus{ border-color:#3f51b5; }
    .field.invalid { border-color:#e53935 !important; background:#fff8f8; }
    .field-sm   { width:100px; }
    .char-count { position:absolute; right:8px; top:32px; font-size:11px; color:#9e9e9e; }

    /* Errors */
    .errors     { margin-top:4px; }
    .errors span{ display:block; color:#c62828; font-size:11px; margin-bottom:2px; }

    /* Checkbox */
    .checkbox-label { display:flex; align-items:center; gap:8px; font-weight:normal;
                      cursor:pointer; font-size:13px; }
    .checkbox-label input { width:auto; }

    /* ngModelGroup */
    .group-wrap { border:1px dashed #7986cb; border-radius:8px;
                  padding:12px; margin-bottom:14px; background:#f3f4fc; }
    .group-label{ font-size:13px; font-weight:bold; color:#3f51b5;
                  margin-bottom:10px; display:flex; align-items:center; gap:8px; }
    .group-badge{ padding:2px 8px; border-radius:10px; font-size:11px; }
    .valid-badge  { background:#c8e6c9; color:#1b5e20; }
    .invalid-badge{ background:#ffcdd2; color:#c62828; }

    /* Form state row */
    .form-state-row { display:flex; gap:8px; flex-wrap:wrap; margin:10px 0; }
    .state-chip { padding:4px 10px; border-radius:12px; font-size:12px;
                  background:#eceff1; color:#546e7a; }
    .state-chip.valid { background:#c8e6c9; color:#1b5e20; }
    .state-chip.invalid-chip { background:#ffcdd2; color:#c62828; }

    /* Buttons */
    .btn-row    { display:flex; gap:8px; margin-top:4px; }
    .btn        { padding:9px 20px; border:none; border-radius:6px; cursor:pointer;
                  font-size:14px; color:white; }
    .btn.blue   { background:#3f51b5; }
    .btn.green  { background:#2e7d32; }
    .btn.gray   { background:#757575; }
    .btn:disabled { opacity:0.4; cursor:not-allowed; }

    /* Submit result */
    .submit-result { margin-top:10px; padding:10px 14px; background:#e3f2fd;
                     color:#1565c0; border-radius:6px; font-size:13px; }
    .green-result  { background:#e8f5e9; color:#1b5e20; }

    /* Ref table */
    .ref-table  { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:7px 10px; border-bottom:1px solid #eee; }
  `]
})
export class Topic15Component {

  // ── Login form data ───────────────────────────────────────
  loginData = { email: '', password: '' };
  loginMsg  = signal('');

  onLogin(form: NgForm): void {
    if (form.invalid) return;
    this.loginMsg.set(`✅ Login success! Email: ${this.loginData.email}`);
    setTimeout(() => this.loginMsg.set(''), 3000);
  }

  // ── Registration form data ────────────────────────────────
  regData = {
    name: '', email: '', phone: '', age: null as number | null, role: '', terms: false,
    address: { street: '', city: '', pincode: '' }
  };
  regMsg = signal('');

  onRegister(form: NgForm): void {
    if (form.invalid) return;
    this.regMsg.set(
      `✅ Registered! Name: ${this.regData.name} | City: ${this.regData.address.city}`
    );
    setTimeout(() => this.regMsg.set(''), 4000);
  }

  resetReg(form: NgForm): void {
    form.resetForm();
    this.regData = {
      name: '', email: '', phone: '', age: null, role: '', terms: false,
      address: { street: '', city: '', pincode: '' }
    };
    this.regMsg.set('');
  }

  // ── Code strings ─────────────────────────────────────────

  setupCode = `// 1. FormsModule import in component
import { FormsModule } from '@angular/forms';

@Component({
  imports: [CommonModule, FormsModule],  // ← FormsModule add
  template: \`...\`
})

// 2. Template-la ngModel use panrom
// [(ngModel)] — TWO-WAY binding (property + event)
// name=""     — REQUIRED for ngModel to work inside form!
// #ctrl="ngModel" — template ref to access validation state`;

  simpleFormCode = `<!-- Form reference + submit handler -->
<form #loginForm="ngForm" (ngSubmit)="onSubmit(loginForm)" novalidate>

  <input
    type="email"
    name="email"          ← REQUIRED attribute for ngModel
    [(ngModel)]="email"   ← two-way binding
    #emailCtrl="ngModel"  ← template ref to this control
    required email />     ← built-in validators

  <!-- Error display: dirty OR touched check panrom -->
  <div *ngIf="emailCtrl.invalid && emailCtrl.touched">
    <span *ngIf="emailCtrl.errors?.['required']">Required!</span>
    <span *ngIf="emailCtrl.errors?.['email']">Invalid email!</span>
  </div>

  <!-- Disable submit when invalid -->
  <button type="submit" [disabled]="loginForm.invalid">Login</button>

</form>`;

  validatorsCode = `<!-- Built-in Validators -->
required             → field empty-a allow panna mattathu
minlength="3"        → min 3 chars
maxlength="50"       → max 50 chars
email                → valid email format check
pattern="[0-9]{6}"  → regex match (pincode)
min="18" max="100"  → number range (type="number"-ku)

<!-- Error objects -->
errors?.['required']           → { required: true }
errors?.['minlength']          → { actualLength: 2, requiredLength: 3 }
errors?.['email']              → { email: true }
errors?.['pattern']            → { actualValue: 'abc', requiredPattern: '...' }
errors?.['min']                → { actual: 10, min: 18 }

<!-- ngModelGroup — address fields group -->
<div ngModelGroup="address" #addr="ngModelGroup">
  <input name="street" [(ngModel)]="data.address.street" required />
  <input name="city"   [(ngModel)]="data.address.city"   required />
</div>
addr.valid → group-la all fields valid-a check`;

  statesCode = `// Control states — error WHEN show panna decide panrom
ctrl.pristine  → user touch pannalai (initial state)
ctrl.dirty     → user value change pannaan
ctrl.touched   → user field-a focus panni leave pannaan
ctrl.untouched → user focus pannalai
ctrl.valid     → all validators pass
ctrl.invalid   → any validator fail

// Pattern: error show panna → dirty OR touched check!
*ngIf="ctrl.invalid && (ctrl.dirty || ctrl.touched)"
// → Page load-la errors show agadu,
//   user interact pannaan apparam mattum show aagum!`;

  customValidatorCode = `// Custom Validator Directive — NG_VALIDATORS pattern
@Directive({
  selector: '[appPhone]',
  standalone: true,
  providers: [{
    provide: NG_VALIDATORS,
    useExisting: PhoneValidatorDirective,
    multi: true          // ← multiple validators possible
  }]
})
export class PhoneValidatorDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    const val = control.value as string;
    if (!val) return null;              // let required handle empty
    const ok = /^[6-9]\\d{9}$/.test(val.trim());
    return ok ? null : { phone: true }; // null = valid, obj = error
  }
}

// Template-la use:
<input appPhone [(ngModel)]="phone" name="phone" />
<span *ngIf="ctrl.errors?.['phone']">Invalid phone!</span>`;

  controlStates = [
    { state: 'pristine / dirty',     meaning: 'Value change agalai / changed',       css: 'ng-pristine / ng-dirty'     },
    { state: 'untouched / touched',  meaning: 'Focus pannalai / focus+blur pannaan', css: 'ng-untouched / ng-touched'  },
    { state: 'valid / invalid',      meaning: 'All validators pass / fail',          css: 'ng-valid / ng-invalid'      },
    { state: 'errors',               meaning: 'Current validation errors object',    css: 'null if valid'              },
  ];
}
