// ============================================================
// TOPIC 16: Reactive Forms
// ------------------------------------------------------------
// TypeScript-la form logic define pannuvom — full control, testable.
// Template-Driven vs Reactive: complex logic → Reactive wins!
//
// Concepts:
//  1. FormControl              — standalone control
//  2. FormGroup + FormBuilder  — grouped controls
//  3. Built-in Validators      — Validators class
//  4. Custom validators        — plain functions (not directives)
//  5. Cross-field validation   — password match (group-level)
//  6. FormArray                — dynamic add/remove fields
//  7. valueChanges             — Observable stream of form values
//  8. patchValue / setValue    — programmatic form fill
// ============================================================

import {
  Component, OnInit, OnDestroy, inject, signal, computed
} from '@angular/core';
import { CommonModule }    from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder, FormGroup, FormControl, FormArray,
  Validators, AbstractControl
} from '@angular/forms';
import { Subject }         from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import {
  passwordMatchValidator,
  noSpaceValidator,
  minWordsValidator
} from './validators/reactive.validators';

@Component({
  selector:   'app-topic16',
  standalone:  true,
  imports:    [CommonModule, ReactiveFormsModule],
  template: `
    <div class="box">
      <h2>Topic 16: Reactive Forms</h2>
      <p class="subtitle">
        TypeScript-la form build pannuvom — testable, dynamic, powerful!
      </p>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 1: Setup
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>⚙️ Setup + FormControl basics</h3>
        <pre class="code">{{ setupCode }}</pre>

        <!-- Standalone FormControl demo -->
        <div class="fc-demo">
          <label>Live Search (FormControl + valueChanges):</label>
          <input [formControl]="searchCtrl" class="field"
                 placeholder="Type something..." />
          <div class="fc-state">
            Value: <strong>"{{ searchCtrl.value }}"</strong> |
            Valid: {{ searchCtrl.valid ? '✅' : '❌' }} |
            Chars: {{ searchCtrl.value?.length || 0 }}/3+ needed
          </div>
          <div class="errors" *ngIf="searchCtrl.invalid && searchCtrl.touched">
            <span *ngIf="searchCtrl.hasError('required')">⚠️ Required!</span>
            <span *ngIf="searchCtrl.hasError('minlength')">
              ⚠️ Min 3 chars ({{ searchCtrl.errors?.['minlength']?.actualLength }} typed)
            </span>
          </div>
          <div class="suggestion" *ngIf="liveSuggestion()">
            💡 {{ liveSuggestion() }}
          </div>
        </div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 2: FormGroup — Login form
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>1️⃣ FormGroup — Grouped controls</h3>
        <pre class="code">{{ formGroupCode }}</pre>

        <form [formGroup]="loginForm" (ngSubmit)="onLogin()">
          <div class="field-wrap">
            <label>Email *</label>
            <input formControlName="email" type="email" class="field"
                   [class.invalid]="isInvalid(loginForm, 'email')"
                   placeholder="email@example.com" />
            <div class="errors" *ngIf="isInvalid(loginForm, 'email')">
              <span *ngIf="loginForm.get('email')!.hasError('required')">⚠️ Required!</span>
              <span *ngIf="loginForm.get('email')!.hasError('email')">⚠️ Invalid email!</span>
            </div>
          </div>

          <div class="field-wrap">
            <label>Password *</label>
            <input formControlName="password" type="password" class="field"
                   [class.invalid]="isInvalid(loginForm, 'password')"
                   placeholder="min 6 chars" />
            <div class="errors" *ngIf="isInvalid(loginForm, 'password')">
              <span *ngIf="loginForm.get('password')!.hasError('required')">⚠️ Required!</span>
              <span *ngIf="loginForm.get('password')!.hasError('minlength')">⚠️ Min 6 chars!</span>
            </div>
          </div>

          <div class="form-state-row">
            <span class="chip" [class.valid]="loginForm.valid" [class.invchip]="loginForm.invalid">
              {{ loginForm.valid ? '✅ Valid' : '❌ Invalid' }}
            </span>
            <span class="chip">Dirty: {{ loginForm.dirty ? '✏️' : '🔘' }}</span>
            <span class="chip">Status: {{ loginForm.status }}</span>
          </div>

          <div class="btn-row">
            <button type="submit" class="btn blue"
                    [disabled]="loginForm.invalid">Login</button>
            <button type="button" class="btn gray"
                    (click)="loginForm.reset()">Reset</button>
            <button type="button" class="btn orange sm"
                    (click)="prefillLogin()">Prefill (patchValue)</button>
          </div>
        </form>
        <div *ngIf="loginMsg()" class="submit-box blue-box">{{ loginMsg() }}</div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 3: Cross-field + Custom validators
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>2️⃣ Cross-field Validation + Custom Validators</h3>
        <pre class="code">{{ customValidCode }}</pre>

        <form [formGroup]="regForm" (ngSubmit)="onRegister()">
          <div class="field-wrap">
            <label>Username * <span class="hint">(no spaces, min 3)</span></label>
            <input formControlName="username" class="field"
                   [class.invalid]="isInvalid(regForm, 'username')"
                   placeholder="no spaces allowed" />
            <div class="errors" *ngIf="isInvalid(regForm, 'username')">
              <span *ngIf="regForm.get('username')!.hasError('required')">⚠️ Required!</span>
              <span *ngIf="regForm.get('username')!.hasError('minlength')">⚠️ Min 3 chars!</span>
              <span *ngIf="regForm.get('username')!.hasError('noSpace')">⚠️ Spaces not allowed!</span>
            </div>
          </div>

          <div class="field-wrap">
            <label>Password *</label>
            <input formControlName="password" type="password" class="field"
                   [class.invalid]="isInvalid(regForm, 'password')"
                   placeholder="min 6 chars" />
            <div class="errors" *ngIf="isInvalid(regForm, 'password')">
              <span *ngIf="regForm.get('password')!.hasError('required')">⚠️ Required!</span>
              <span *ngIf="regForm.get('password')!.hasError('minlength')">⚠️ Min 6 chars!</span>
            </div>
          </div>

          <div class="field-wrap">
            <label>Confirm Password *</label>
            <input formControlName="confirmPassword" type="password" class="field"
                   [class.invalid]="isInvalid(regForm, 'confirmPassword') || (regForm.hasError('passwordMismatch') && regForm.get('confirmPassword')!.touched)"
                   placeholder="repeat password" />
            <!-- Cross-field error — group level-la irukum! -->
            <div class="errors" *ngIf="regForm.hasError('passwordMismatch') && regForm.get('confirmPassword')!.touched">
              <span>⚠️ Passwords don't match!</span>
            </div>
          </div>

          <div class="field-wrap">
            <label>Bio <span class="hint">(min 5 words)</span></label>
            <textarea formControlName="bio" class="field"
                      [class.invalid]="isInvalid(regForm, 'bio')"
                      rows="2" placeholder="Tell us about yourself..."></textarea>
            <div class="errors" *ngIf="isInvalid(regForm, 'bio')">
              <span *ngIf="regForm.get('bio')!.hasError('minWords')">
                ⚠️ Min 5 words
                ({{ regForm.get('bio')!.errors?.['minWords']?.actual || 0 }} typed)
              </span>
            </div>
          </div>

          <!-- Password strength indicator -->
          <div class="strength-bar" *ngIf="regForm.get('password')!.value">
            <div class="strength-label">Password strength: {{ passwordStrength() }}</div>
            <div class="bar-track">
              <div class="bar-fill" [class]="passwordStrengthClass()"
                   [style.width]="passwordStrengthPct() + '%'"></div>
            </div>
          </div>

          <div class="btn-row">
            <button type="submit" class="btn green"
                    [disabled]="regForm.invalid">Register</button>
            <button type="button" class="btn gray"
                    (click)="regForm.reset()">Reset</button>
          </div>
        </form>
        <div *ngIf="regMsg()" class="submit-box green-box">{{ regMsg() }}</div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 4: FormArray — dynamic fields
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>3️⃣ FormArray — Dynamic Add / Remove Fields</h3>
        <pre class="code">{{ formArrayCode }}</pre>

        <form [formGroup]="skillsForm" (ngSubmit)="onSaveSkills()">
          <div formArrayName="skills">
            <div *ngFor="let ctrl of skillControls; let i = index"
                 class="skill-row">
              <span class="skill-num">{{ i + 1 }}</span>
              <input [formControlName]="i" class="field skill-field"
                     [class.invalid]="ctrl.invalid && ctrl.touched"
                     placeholder="Skill name enter pannu..." />
              <button type="button" class="btn red sm"
                      (click)="removeSkill(i)"
                      [disabled]="skillControls.length === 1">✕</button>
              <div class="errors" *ngIf="ctrl.invalid && ctrl.touched">
                <span *ngIf="ctrl.hasError('required')">⚠️ Skill required!</span>
              </div>
            </div>
          </div>

          <div class="btn-row">
            <button type="button" class="btn blue sm" (click)="addSkill()">
              + Add Skill
            </button>
            <button type="submit" class="btn green"
                    [disabled]="skillsForm.invalid">Save Skills</button>
          </div>

          <div class="form-state-row">
            <span class="chip">Skills count: <strong>{{ skillControls.length }}</strong></span>
            <span class="chip" [class.valid]="skillsForm.valid"
                               [class.invchip]="skillsForm.invalid">
              {{ skillsForm.valid ? '✅ All valid' : '❌ Fix errors' }}
            </span>
          </div>
        </form>
        <div *ngIf="skillsMsg()" class="submit-box blue-box">{{ skillsMsg() }}</div>
      </section>


      <!-- ═══════════════════════════════════════════════
           CONCEPT 5: valueChanges + patchValue
           ═══════════════════════════════════════════════ -->
      <section class="card">
        <h3>4️⃣ valueChanges + patchValue / setValue</h3>
        <pre class="code">{{ valueChangesCode }}</pre>

        <div class="patch-demo">
          <div class="patch-title">Form value (live — valueChanges):</div>
          <pre class="json-view">{{ loginFormValue() }}</pre>
          <div class="btn-row">
            <button class="btn orange sm" (click)="prefillLogin()">
              patchValue (partial fill)
            </button>
            <button class="btn gray sm" (click)="loginForm.reset()">
              reset()
            </button>
          </div>
        </div>
      </section>


      <!-- Quick ref -->
      <section class="card">
        <h3>📋 TDF vs Reactive — Quick Comparison</h3>
        <table class="ref-table">
          <tr><th>Feature</th><th>Template-Driven (Topic 15)</th><th>Reactive (Topic 16)</th></tr>
          <tr *ngFor="let r of comparisonRows">
            <td><strong>{{ r.feature }}</strong></td>
            <td [class.good]="r.tdfWins" [class.meh]="!r.tdfWins">{{ r.tdf }}</td>
            <td [class.good]="!r.tdfWins" [class.meh]="r.tdfWins">{{ r.reactive }}</td>
          </tr>
        </table>
      </section>

    </div>
  `,
  styles: [`
    .box        { font-family:Arial,sans-serif; padding:20px; max-width:720px; margin:auto; }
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

    .field-wrap { margin-bottom:12px; }
    label       { display:block; font-size:13px; font-weight:bold; color:#333; margin-bottom:4px; }
    .field      { width:100%; padding:9px 12px; border:2px solid #b0bec5; border-radius:6px;
                  font-size:14px; outline:none; box-sizing:border-box; transition:border-color 0.2s; }
    .field:focus{ border-color:#3f51b5; }
    .field.invalid { border-color:#e53935; background:#fff8f8; }
    textarea.field { resize:vertical; }
    .errors     { margin-top:4px; }
    .errors span{ display:block; color:#c62828; font-size:11px; }

    .btn-row    { display:flex; gap:8px; margin-top:8px; flex-wrap:wrap; }
    .btn        { padding:8px 18px; border:none; border-radius:6px; cursor:pointer;
                  font-size:13px; color:white; }
    .btn.blue   { background:#3f51b5; }
    .btn.green  { background:#2e7d32; }
    .btn.gray   { background:#757575; }
    .btn.orange { background:#e65100; }
    .btn.red    { background:#c62828; }
    .btn.sm     { font-size:12px; padding:5px 12px; }
    .btn:disabled { opacity:0.4; cursor:not-allowed; }

    .form-state-row { display:flex; gap:8px; flex-wrap:wrap; margin:8px 0; }
    .chip       { padding:4px 10px; border-radius:12px; font-size:12px; background:#eceff1; color:#546e7a; }
    .chip.valid { background:#c8e6c9; color:#1b5e20; }
    .chip.invchip{ background:#ffcdd2; color:#c62828; }

    .submit-box { margin-top:8px; padding:10px 14px; border-radius:6px; font-size:13px; }
    .blue-box   { background:#e3f2fd; color:#1565c0; }
    .green-box  { background:#e8f5e9; color:#1b5e20; }

    /* FormControl demo */
    .fc-demo    { background:#eceff1; border-radius:6px; padding:12px; }
    .fc-demo label { font-size:12px; margin-bottom:6px; }
    .fc-state   { font-size:12px; color:#555; margin:6px 0; }
    .suggestion { background:#e8f5e9; color:#1b5e20; padding:6px 10px;
                  border-radius:5px; font-size:12px; margin-top:4px; }

    /* Strength bar */
    .strength-bar { margin:8px 0; }
    .strength-label { font-size:12px; color:#555; margin-bottom:4px; }
    .bar-track  { background:#e0e0e0; border-radius:4px; height:8px; overflow:hidden; }
    .bar-fill   { height:100%; border-radius:4px; transition:width 0.3s, background 0.3s; }
    .bar-fill.weak   { background:#e53935; }
    .bar-fill.medium { background:#fb8c00; }
    .bar-fill.strong { background:#43a047; }

    /* FormArray */
    .skill-row  { display:flex; gap:8px; align-items:flex-start; margin-bottom:8px; flex-wrap:wrap; }
    .skill-num  { background:#3f51b5; color:white; width:24px; height:24px; border-radius:50%;
                  display:flex; align-items:center; justify-content:center; font-size:12px;
                  margin-top:10px; flex-shrink:0; }
    .skill-field{ flex:1; min-width:160px; }

    /* patchValue demo */
    .patch-demo { background:#eceff1; border-radius:6px; padding:12px; }
    .patch-title{ font-size:12px; color:#555; margin-bottom:6px; font-weight:bold; }
    .json-view  { background:#263238; color:#80cbc4; padding:10px; border-radius:5px;
                  font-size:11px; font-family:monospace; white-space:pre; margin-bottom:8px; }

    /* Ref table */
    .ref-table  { width:100%; border-collapse:collapse; font-size:12px; }
    .ref-table th { background:#37474f; color:white; padding:8px 10px; text-align:left; }
    .ref-table td { padding:7px 10px; border-bottom:1px solid #eee; }
    .ref-table td.good { color:#1b5e20; background:#f1f8e9; }
    .ref-table td.meh  { color:#757575; }
  `]
})
export class Topic16Component implements OnInit, OnDestroy {

  private fb       = inject(FormBuilder);
  private destroy$ = new Subject<void>();

  // ── Standalone FormControl ────────────────────────────────
  searchCtrl = new FormControl('', [
    Validators.required,
    Validators.minLength(3)
  ]);
  liveSuggestion = signal('');

  // ── Login FormGroup ───────────────────────────────────────
  loginForm = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  loginMsg      = signal('');
  loginFormValue = signal('{}');

  // ── Registration FormGroup — cross-field + custom ──────────
  regForm = this.fb.group({
    username:        ['', [Validators.required, Validators.minLength(3), noSpaceValidator]],
    password:        ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required],
    bio:             ['', minWordsValidator(5)],
  }, { validators: passwordMatchValidator });  // group-level validator
  regMsg = signal('');

  // ── FormArray ─────────────────────────────────────────────
  skillsForm = this.fb.group({
    skills: this.fb.array([
      this.fb.control('', Validators.required)
    ])
  });
  skillsMsg = signal('');

  get skillsArray(): FormArray {
    return this.skillsForm.get('skills') as FormArray;
  }
  get skillControls(): AbstractControl[] {
    return this.skillsArray.controls;
  }

  // ── Password strength ─────────────────────────────────────
  passwordStrength = computed(() => {
    const p = this.regForm.get('password')?.value ?? '';
    if (p.length < 6)  return 'Weak';
    if (p.length < 10 || !/[A-Z]/.test(p) || !/[0-9]/.test(p)) return 'Medium';
    return 'Strong';
  });
  passwordStrengthClass = computed(() =>
    ({ Weak: 'weak', Medium: 'medium', Strong: 'strong' }[this.passwordStrength()] ?? 'weak')
  );
  passwordStrengthPct = computed(() =>
    ({ Weak: 33, Medium: 66, Strong: 100 }[this.passwordStrength()] ?? 33)
  );

  ngOnInit(): void {
    // FormControl valueChanges — debounce panni live suggestion
    this.searchCtrl.valueChanges.pipe(
      debounceTime(300),
      takeUntil(this.destroy$)
    ).subscribe(val => {
      this.liveSuggestion.set(
        val && val.length >= 3 ? `Searching for "${val}"...` : ''
      );
    });

    // Login form valueChanges — live JSON display
    this.loginForm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(val => {
      this.loginFormValue.set(JSON.stringify(val, null, 2));
    });

    console.log('%c Topic16: Reactive Forms loaded!', 'color:#1b5e20;font-weight:bold');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Methods ───────────────────────────────────────────────
  isInvalid(form: FormGroup, name: string): boolean {
    const ctrl = form.get(name)!;
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  onLogin(): void {
    if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
    const { email } = this.loginForm.value;
    this.loginMsg.set(`✅ Login success! Email: ${email}`);
    setTimeout(() => this.loginMsg.set(''), 3000);
  }

  prefillLogin(): void {
    // patchValue — partial fill, unmentioned fields untouched
    this.loginForm.patchValue({ email: 'karthik@angular.dev' });
  }

  onRegister(): void {
    if (this.regForm.invalid) { this.regForm.markAllAsTouched(); return; }
    const { username } = this.regForm.value;
    this.regMsg.set(`✅ Registered! Welcome ${username}`);
    setTimeout(() => this.regMsg.set(''), 3000);
  }

  addSkill(): void {
    this.skillsArray.push(this.fb.control('', Validators.required));
  }

  removeSkill(index: number): void {
    this.skillsArray.removeAt(index);
  }

  onSaveSkills(): void {
    if (this.skillsForm.invalid) { this.skillsForm.markAllAsTouched(); return; }
    const skills = this.skillsArray.value as string[];
    this.skillsMsg.set(`✅ Saved ${skills.length} skills: ${skills.join(', ')}`);
    setTimeout(() => this.skillsMsg.set(''), 3000);
  }

  // ── Code strings ─────────────────────────────────────────

  setupCode = `// ReactiveFormsModule import
imports: [ReactiveFormsModule]

// FormBuilder inject pannuvom
private fb = inject(FormBuilder);

// Standalone FormControl
nameCtrl = new FormControl('', [Validators.required, Validators.minLength(3)]);

// Template-la
<input [formControl]="nameCtrl" />
<span *ngIf="nameCtrl.hasError('required')">Required!</span>

// valueChanges — Observable stream!
nameCtrl.valueChanges.pipe(debounceTime(300))
  .subscribe(val => console.log(val));`;

  formGroupCode = `// FormBuilder use panni FormGroup create
loginForm = this.fb.group({
  email:    ['', [Validators.required, Validators.email]],
  //          ^     ^— initial value    ^— validators array
  password: ['', [Validators.required, Validators.minLength(6)]],
});

// Template-la
<form [formGroup]="loginForm" (ngSubmit)="onLogin()">
  <input formControlName="email" />   ← string name!
  <input formControlName="password" />

  <span *ngIf="loginForm.get('email')!.hasError('required')">
    Required!
  </span>
</form>

// Error check helper
get email() { return this.loginForm.get('email')!; }
// Template-la: email.hasError('required')`;

  customValidCode = `// Function-based custom validators (no directive!)
export function noSpaceValidator(ctrl: AbstractControl): ValidationErrors | null {
  return /\\s/.test(ctrl.value) ? { noSpace: true } : null;
}

// Factory — configurable
export function minWordsValidator(min: number): ValidatorFn {
  return ctrl => {
    const count = ctrl.value?.trim().split(/\\s+/).length ?? 0;
    return count >= min ? null : { minWords: { required: min, actual: count } };
  };
}

// Cross-field validator — FormGroup level!
export function passwordMatchValidator(group: AbstractControl) {
  const pass    = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return pass === confirm ? null : { passwordMismatch: true };
}

// FormGroup-la pass panrom
regForm = this.fb.group({
  password:        ['', [Validators.required]],
  confirmPassword: ['', Validators.required],
  username:        ['', [Validators.required, noSpaceValidator]],
  bio:             ['', minWordsValidator(5)],
}, { validators: passwordMatchValidator });  // ← group-level!

// Cross-field error access
regForm.hasError('passwordMismatch')  // group-level-la irukum`;

  formArrayCode = `// FormArray — dynamic fields add/remove!
skillsForm = this.fb.group({
  skills: this.fb.array([
    this.fb.control('', Validators.required)  // initial 1 field
  ])
});

get skills(): FormArray {
  return this.skillsForm.get('skills') as FormArray;
}

addSkill()            { this.skills.push(this.fb.control('', Validators.required)); }
removeSkill(i: number){ this.skills.removeAt(i); }

// Template-la
<div formArrayName="skills">
  <input *ngFor="let c of skills.controls; let i=index"
         [formControlName]="i" />  ← index as name!
</div>`;

  valueChangesCode = `// valueChanges — form value Observable stream
this.form.valueChanges.subscribe(val => {
  console.log(val);  // { email: '...', password: '...' }
});

// statusChanges — VALID/INVALID/PENDING stream
this.form.statusChanges.subscribe(status => {
  console.log(status);  // 'VALID' | 'INVALID' | 'PENDING'
});

// patchValue — partial update (other fields untouched)
this.form.patchValue({ email: 'test@test.com' });

// setValue — ALL fields must be specified (strict)
this.form.setValue({ email: 'test@test.com', password: '123456' });

// markAllAsTouched — submit click panna errors show pannuvom
this.form.markAllAsTouched();

// reset — all values clear + pristine/untouched state restore
this.form.reset();
this.form.reset({ email: 'default@test.com' }); // with defaults`;

  comparisonRows = [
    { feature: 'Form logic',      tdf: 'HTML template-la',         reactive: 'TypeScript-la',      tdfWins: false },
    { feature: 'Code location',   tdf: 'template + component',     reactive: 'component only',     tdfWins: false },
    { feature: 'Unit testing',    tdf: 'DOM test thevai',          reactive: '✅ No DOM needed',   tdfWins: false },
    { feature: 'Simple forms',    tdf: '✅ Quick, less code',      reactive: 'Boilerplate more',   tdfWins: true  },
    { feature: 'Dynamic fields',  tdf: 'Complex to add/remove',    reactive: '✅ FormArray easy',  tdfWins: false },
    { feature: 'Cross-field val', tdf: 'Directive needed',         reactive: '✅ Group validator', tdfWins: false },
    { feature: 'valueChanges',    tdf: '❌ Not available',         reactive: '✅ Observable',      tdfWins: false },
    { feature: 'Large apps',      tdf: 'Gets messy',               reactive: '✅ Preferred',       tdfWins: false },
  ];
}
