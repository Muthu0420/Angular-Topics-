// ============================================================
// Topic 20 — Unit Testing: Karma + Jasmine
// ============================================================

import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

// ── Tiny helpers we'll "test" visually ───────────────────────
function add(a: number, b: number) { return a + b; }
function isEven(n: number) { return n % 2 === 0; }
function capitalize(s: string) { return s ? s[0].toUpperCase() + s.slice(1) : ''; }
function factorial(n: number): number { return n <= 1 ? 1 : n * factorial(n - 1); }

interface TestCase {
  desc: string;
  code: string;
  result: boolean;
  actual: string;
  expected: string;
}

@Component({
  selector: 'app-topic20',
  standalone: true,
  imports: [CommonModule],
  template: `
<div class="t20">

  <!-- ── Header ─────────────────────────────────────────────── -->
  <div class="t20-header">
    <span class="badge">Topic 20</span>
    <h2>Unit Testing — Karma &amp; Jasmine</h2>
    <p>Angular testing concepts — live-demo + code patterns</p>
  </div>

  <!-- ── Section 1: What & Why ──────────────────────────────── -->
  <section class="card">
    <h3>1. Testing Pyramid — Enna test ezhuthanum?</h3>
    <div class="pyramid">
      <div class="pyr-row" style="background:#e53935">
        <span>E2E Tests (Cypress / Playwright)</span>
        <span class="pyr-note">Browser simulate — slow, expensive</span>
      </div>
      <div class="pyr-row" style="background:#fb8c00">
        <span>Integration Tests (TestBed)</span>
        <span class="pyr-note">Component + template + service together</span>
      </div>
      <div class="pyr-row" style="background:#43a047">
        <span>Unit Tests (Jasmine + Karma) ← Focus here</span>
        <span class="pyr-note">One function / service / class — fast!</span>
      </div>
    </div>
    <div class="info-row">
      <div class="info-box blue">
        <b>Karma</b><br>
        Test Runner — browser-la tests run panni results collect pannum.
        <code>ng test</code> command Karma-a start pannum.
      </div>
      <div class="info-box purple">
        <b>Jasmine</b><br>
        Test Framework — <code>describe / it / expect</code> syntax kodukkunum.
        Behavior-Driven style (BDD).
      </div>
    </div>
  </section>

  <!-- ── Section 2: Jasmine Syntax ─────────────────────────── -->
  <section class="card">
    <h3>2. Jasmine Syntax — describe / it / expect</h3>
    <pre class="code-block">
<span class="cm">// spec file: math.spec.ts (always .spec.ts extension)</span>

<span class="kw">describe</span>(<span class="str">'Math utilities'</span>, () => &#123;  <span class="cm">// Test Suite</span>

  <span class="kw">it</span>(<span class="str">'should add two numbers'</span>, () => &#123;   <span class="cm">// Test Case (spec)</span>
    <span class="kw">const</span> result = add(2, 3);
    <span class="kw">expect</span>(result).toBe(5);              <span class="cm">// Matcher</span>
  &#125;);

  <span class="kw">it</span>(<span class="str">'should return true for even number'</span>, () => &#123;
    <span class="kw">expect</span>(isEven(4)).toBeTruthy();
    <span class="kw">expect</span>(isEven(7)).toBeFalsy();
  &#125;);

  <span class="kw">it</span>(<span class="str">'should capitalize first letter'</span>, () => &#123;
    <span class="kw">expect</span>(capitalize(<span class="str">'angular'</span>)).toBe(<span class="str">'Angular'</span>);
  &#125;);

&#125;);
</pre>
    <div class="anatomy">
      <div class="anatomy-row">
        <span class="akey">describe(label, fn)</span>
        <span class="aval">Group of related tests — oru feature or class-ku oru describe</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">it(label, fn)</span>
        <span class="aval">Single test spec — "it should do X" style sentence ezhuthunga</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">expect(actual)</span>
        <span class="aval">Assertion start — actual value-a wrap pannum</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">.toBe(val)</span>
        <span class="aval">Strict equality (===) — primitives-ku use pannum</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">.toEqual(val)</span>
        <span class="aval">Deep equality — objects/arrays-ku</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">.toBeTruthy()</span>
        <span class="aval">truthy value — not null/undefined/0/false/''</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">.toBeFalsy()</span>
        <span class="aval">falsy value check</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">.toContain(item)</span>
        <span class="aval">Array or string contains check</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">.toThrow()</span>
        <span class="aval">Function should throw an error</span>
      </div>
      <div class="anatomy-row">
        <span class="akey">.toBeGreaterThan(n)</span>
        <span class="aval">Number comparison</span>
      </div>
    </div>
  </section>

  <!-- ── Section 3: Live Jasmine Runner (Simulated) ─────────── -->
  <section class="card">
    <h3>3. Live Test Runner — Simulated Spec Results</h3>
    <p class="hint">Idhu browser la simulate pannrom — actual ng test terminal la run aagum</p>

    <div class="spec-runner">
      <div class="runner-header">
        <span class="suite-name">describe('Math utilities')</span>
        <span class="run-btn" (click)="runTests()">&#9654; Run Tests</span>
      </div>

      <div *ngFor="let tc of testResults()" class="spec-row" [class.pass]="tc.result" [class.fail]="!tc.result">
        <span class="spec-icon">{{ tc.result ? '✔' : '✘' }}</span>
        <div class="spec-detail">
          <span class="spec-desc">{{ tc.desc }}</span>
          <code class="spec-code">{{ tc.code }}</code>
          <span class="spec-vals">
            actual: <b>{{ tc.actual }}</b> &nbsp;|&nbsp; expected: <b>{{ tc.expected }}</b>
          </span>
        </div>
      </div>

      <div class="runner-summary" *ngIf="testResults().length">
        <span class="pass-count">{{ passCount() }} passing</span>
        <span class="fail-count" *ngIf="failCount() > 0">{{ failCount() }} failing</span>
      </div>
    </div>
  </section>

  <!-- ── Section 4: beforeEach / afterEach ─────────────────── -->
  <section class="card">
    <h3>4. Setup &amp; Teardown — beforeEach / afterEach</h3>
    <pre class="code-block">
<span class="kw">describe</span>(<span class="str">'Counter'</span>, () => &#123;
  <span class="kw">let</span> count: number;

  <span class="kw">beforeEach</span>(() => &#123;          <span class="cm">// Every it() run aagum munnu call aagum</span>
    count = 0;
  &#125;);

  <span class="kw">afterEach</span>(() => &#123;           <span class="cm">// Every it() finish aana pinbu call aagum</span>
    console.log(<span class="str">'test done, count='</span>, count);
  &#125;);

  <span class="kw">beforeAll</span>(() => &#123;           <span class="cm">// Entire suite start-la oru thadava</span>
    console.log(<span class="str">'Starting Counter tests'</span>);
  &#125;);

  <span class="kw">afterAll</span>(() => &#123;            <span class="cm">// Entire suite finish-la oru thadava</span>
    console.log(<span class="str">'All Counter tests done'</span>);
  &#125;);

  <span class="kw">it</span>(<span class="str">'should start at 0'</span>, () => &#123;
    <span class="kw">expect</span>(count).toBe(0);
  &#125;);

  <span class="kw">it</span>(<span class="str">'should increment'</span>, () => &#123;
    count++;
    <span class="kw">expect</span>(count).toBe(1);
  &#125;);
&#125;);
</pre>
    <div class="flow-boxes">
      <div class="flow-box orange">beforeAll</div>
      <div class="flow-arrow">→</div>
      <div class="flow-box green">beforeEach</div>
      <div class="flow-arrow">→</div>
      <div class="flow-box blue">it()</div>
      <div class="flow-arrow">→</div>
      <div class="flow-box green">afterEach</div>
      <div class="flow-arrow">→</div>
      <div class="flow-box orange">afterAll</div>
    </div>
  </section>

  <!-- ── Section 5: Testing a Service ──────────────────────── -->
  <section class="card">
    <h3>5. Service Test — CartService Example</h3>
    <pre class="code-block">
<span class="cm">// cart.service.ts</span>
<span class="kw">&#64;Injectable</span>(&#123; providedIn: <span class="str">'root'</span> &#125;)
<span class="kw">export class</span> CartService &#123;
  private items: string[] = [];
  add(item: string)   &#123; this.items.push(item); &#125;
  remove(item: string)&#123; this.items = this.items.filter(i => i !== item); &#125;
  getItems()          &#123; return [...this.items]; &#125;
  clear()             &#123; this.items = []; &#125;
  get count()         &#123; return this.items.length; &#125;
&#125;

<span class="cm">// cart.service.spec.ts</span>
<span class="kw">describe</span>(<span class="str">'CartService'</span>, () => &#123;
  <span class="kw">let</span> service: CartService;

  <span class="kw">beforeEach</span>(() => &#123;
    <span class="cm">// No TestBed needed for plain service — direct instantiation!</span>
    service = <span class="kw">new</span> CartService();
  &#125;);

  <span class="kw">it</span>(<span class="str">'should start empty'</span>, () => &#123;
    <span class="kw">expect</span>(service.count).toBe(0);
  &#125;);

  <span class="kw">it</span>(<span class="str">'should add items'</span>, () => &#123;
    service.add(<span class="str">'Apple'</span>);
    service.add(<span class="str">'Mango'</span>);
    <span class="kw">expect</span>(service.count).toBe(2);
    <span class="kw">expect</span>(service.getItems()).toContain(<span class="str">'Apple'</span>);
  &#125;);

  <span class="kw">it</span>(<span class="str">'should remove item'</span>, () => &#123;
    service.add(<span class="str">'Apple'</span>); service.add(<span class="str">'Mango'</span>);
    service.remove(<span class="str">'Apple'</span>);
    <span class="kw">expect</span>(service.getItems()).not.toContain(<span class="str">'Apple'</span>);
    <span class="kw">expect</span>(service.count).toBe(1);
  &#125;);

  <span class="kw">it</span>(<span class="str">'should clear all items'</span>, () => &#123;
    service.add(<span class="str">'Apple'</span>);
    service.clear();
    <span class="kw">expect</span>(service.count).toBe(0);
  &#125;);
&#125;);
</pre>
  </section>

  <!-- ── Section 6: TestBed ──────────────────────────────────── -->
  <section class="card">
    <h3>6. TestBed — Angular Component Testing</h3>
    <pre class="code-block">
<span class="cm">// counter.component.spec.ts</span>
<span class="kw">import</span> &#123; TestBed, ComponentFixture &#125; <span class="kw">from</span> <span class="str">'&#64;angular/core/testing'</span>;
<span class="kw">import</span> &#123; CounterComponent &#125;          <span class="kw">from</span> <span class="str">'./counter.component'</span>;

<span class="kw">describe</span>(<span class="str">'CounterComponent'</span>, () => &#123;
  <span class="kw">let</span> component: CounterComponent;
  <span class="kw">let</span> fixture:   ComponentFixture&lt;CounterComponent&gt;;

  <span class="kw">beforeEach</span>(<span class="kw">async</span> () => &#123;
    <span class="cm">// TestBed = Angular testing module — component compile pannum</span>
    <span class="kw">await</span> TestBed.configureTestingModule(&#123;
      imports: [CounterComponent]   <span class="cm">// standalone component</span>
    &#125;).compileComponents();

    fixture   = TestBed.createComponent(CounterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();        <span class="cm">// ngOnInit trigger + initial CD</span>
  &#125;);

  <span class="kw">it</span>(<span class="str">'should create'</span>, () => &#123;
    <span class="kw">expect</span>(component).toBeTruthy();
  &#125;);

  <span class="kw">it</span>(<span class="str">'should show count in template'</span>, () => &#123;
    <span class="kw">const</span> el = fixture.nativeElement.querySelector(<span class="str">'.count-display'</span>);
    <span class="kw">expect</span>(el.textContent).toContain(<span class="str">'0'</span>);
  &#125;);

  <span class="kw">it</span>(<span class="str">'should increment on button click'</span>, () => &#123;
    <span class="kw">const</span> btn = fixture.nativeElement.querySelector(<span class="str">'button.increment'</span>);
    btn.click();
    fixture.detectChanges();        <span class="cm">// template update trigger pannum</span>
    <span class="kw">const</span> el  = fixture.nativeElement.querySelector(<span class="str">'.count-display'</span>);
    <span class="kw">expect</span>(el.textContent).toContain(<span class="str">'1'</span>);
  &#125;);
&#125;);
</pre>
    <div class="key-concepts">
      <div class="kc-item">
        <span class="kc-term">fixture</span>
        <span class="kc-def">ComponentFixture — component wrapper. fixture.nativeElement = DOM. fixture.detectChanges() = trigger CD.</span>
      </div>
      <div class="kc-item">
        <span class="kc-term">component</span>
        <span class="kc-def">Component class instance — properties/methods direct access.</span>
      </div>
      <div class="kc-item">
        <span class="kc-term">nativeElement</span>
        <span class="kc-def">Real DOM element — querySelector, textContent, click() call pannalam.</span>
      </div>
      <div class="kc-item">
        <span class="kc-term">detectChanges()</span>
        <span class="kc-def">Angular's change detection trigger — call this after any state change to update the template.</span>
      </div>
    </div>
  </section>

  <!-- ── Section 7: Spies / Mocking ─────────────────────────── -->
  <section class="card">
    <h3>7. Spies — jasmine.createSpyObj &amp; spyOn</h3>
    <pre class="code-block">
<span class="cm">// Scenario: Component depends on UserService</span>
<span class="kw">describe</span>(<span class="str">'UserComponent'</span>, () => &#123;
  <span class="kw">let</span> component: UserComponent;
  <span class="kw">let</span> fixture:   ComponentFixture&lt;UserComponent&gt;;
  <span class="kw">let</span> userServiceSpy: jasmine.SpyObj&lt;UserService&gt;;

  <span class="kw">beforeEach</span>(<span class="kw">async</span> () => &#123;
    <span class="cm">// Fake UserService — real HTTP call poga vendaam</span>
    userServiceSpy = jasmine.createSpyObj(<span class="str">'UserService'</span>, [<span class="str">'getUser'</span>, <span class="str">'updateUser'</span>]);

    <span class="cm">// Spy return value set pannrom</span>
    userServiceSpy.getUser.and.returnValue(of(&#123;
      id: 1, name: <span class="str">'Karthik'</span>, role: <span class="str">'admin'</span>
    &#125;));

    <span class="kw">await</span> TestBed.configureTestingModule(&#123;
      imports: [UserComponent],
      providers: [
        &#123; provide: UserService, useValue: userServiceSpy &#125;  <span class="cm">// real-a replace pannrom</span>
      ]
    &#125;).compileComponents();

    fixture   = TestBed.createComponent(UserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  &#125;);

  <span class="kw">it</span>(<span class="str">'should call getUser on init'</span>, () => &#123;
    <span class="kw">expect</span>(userServiceSpy.getUser).toHaveBeenCalled();
  &#125;);

  <span class="kw">it</span>(<span class="str">'should display user name'</span>, () => &#123;
    <span class="kw">const</span> nameEl = fixture.nativeElement.querySelector(<span class="str">'.user-name'</span>);
    <span class="kw">expect</span>(nameEl.textContent).toContain(<span class="str">'Karthik'</span>);
  &#125;);

  <span class="kw">it</span>(<span class="str">'should call updateUser with correct data'</span>, () => &#123;
    userServiceSpy.updateUser.and.returnValue(of(&#123; success: true &#125;));
    component.saveUser();
    <span class="kw">expect</span>(userServiceSpy.updateUser).toHaveBeenCalledWith(
      jasmine.objectContaining(&#123; role: <span class="str">'admin'</span> &#125;)
    );
  &#125;);
&#125;);
</pre>
    <div class="spy-table">
      <div class="spy-row header-row">
        <span>Spy API</span><span>Use</span>
      </div>
      <div class="spy-row">
        <code>spyOn(obj, 'method')</code>
        <span>Existing object method-a spy pannrom</span>
      </div>
      <div class="spy-row">
        <code>jasmine.createSpyObj('Name', ['m1','m2'])</code>
        <span>Full mock object create pannrom</span>
      </div>
      <div class="spy-row">
        <code>.and.returnValue(val)</code>
        <span>Spy return value fix pannrom</span>
      </div>
      <div class="spy-row">
        <code>.and.callFake(fn)</code>
        <span>Custom implementation kudukkunom</span>
      </div>
      <div class="spy-row">
        <code>.and.throwError('msg')</code>
        <span>Error throw pannuvoam</span>
      </div>
      <div class="spy-row">
        <code>toHaveBeenCalled()</code>
        <span>Method call aagindha-nu check</span>
      </div>
      <div class="spy-row">
        <code>toHaveBeenCalledWith(args)</code>
        <span>Correct args-ooda call aagindha-nu check</span>
      </div>
      <div class="spy-row">
        <code>toHaveBeenCalledTimes(n)</code>
        <span>Exactly n times call aagindha-nu check</span>
      </div>
    </div>
  </section>

  <!-- ── Section 8: HttpClient Testing ─────────────────────── -->
  <section class="card">
    <h3>8. HttpClient Testing — HttpClientTestingModule</h3>
    <pre class="code-block">
<span class="kw">import</span> &#123; HttpClientTestingModule, HttpTestingController &#125;
  <span class="kw">from</span> <span class="str">'&#64;angular/common/http/testing'</span>;

<span class="kw">describe</span>(<span class="str">'ApiService'</span>, () => &#123;
  <span class="kw">let</span> service:    ApiService;
  <span class="kw">let</span> httpMock:   HttpTestingController;

  <span class="kw">beforeEach</span>(() => &#123;
    TestBed.configureTestingModule(&#123;
      imports:   [HttpClientTestingModule],  <span class="cm">// real HTTP poga vendaam</span>
      providers: [ApiService]
    &#125;);
    service  = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  &#125;);

  <span class="kw">afterEach</span>(() => &#123;
    httpMock.verify();  <span class="cm">// unexpected requests illai-nu confirm pannum</span>
  &#125;);

  <span class="kw">it</span>(<span class="str">'should GET todos'</span>, () => &#123;
    <span class="kw">const</span> mockData = [&#123; id: 1, title: <span class="str">'Test todo'</span>, completed: false &#125;];

    service.getTodos(1).subscribe(data => &#123;
      <span class="kw">expect</span>(data.length).toBe(1);
      <span class="kw">expect</span>(data[0].title).toBe(<span class="str">'Test todo'</span>);
    &#125;);

    <span class="cm">// Pending request intercept pannrom</span>
    <span class="kw">const</span> req = httpMock.expectOne(r => r.url.includes(<span class="str">'todos'</span>));
    <span class="kw">expect</span>(req.request.method).toBe(<span class="str">'GET'</span>);
    req.flush(mockData);   <span class="cm">// Fake response inject pannrom</span>
  &#125;);

  <span class="kw">it</span>(<span class="str">'should handle 404 error'</span>, () => &#123;
    service.getTodoById(999).subscribe(&#123;
      error: (err) => &#123;
        <span class="kw">expect</span>(err.status).toBe(404);
      &#125;
    &#125;);

    <span class="kw">const</span> req = httpMock.expectOne(<span class="kw">req</span> => <span class="kw">req</span>.url.includes(<span class="str">'999'</span>));
    req.flush(<span class="str">'Not found'</span>, &#123; status: 404, statusText: <span class="str">'Not Found'</span> &#125;);
  &#125;);
&#125;);
</pre>
  </section>

  <!-- ── Section 9: ng test command ──────────────────────────── -->
  <section class="card">
    <h3>9. Running Tests — ng test Commands</h3>
    <div class="cmd-grid">
      <div class="cmd-card">
        <code>ng test</code>
        <p>Karma open pannrom — watch mode, auto re-run on file change</p>
      </div>
      <div class="cmd-card">
        <code>ng test --no-watch</code>
        <p>One-time run — CI/CD la use panrom</p>
      </div>
      <div class="cmd-card">
        <code>ng test --code-coverage</code>
        <p>Coverage report generate pannum — coverage/index.html</p>
      </div>
      <div class="cmd-card">
        <code>ng test --include=**/topic20/**</code>
        <p>Specific folder tests only run pannom</p>
      </div>
      <div class="cmd-card">
        <code>fdescribe / fit</code>
        <p>"focused" — only this suite/spec run aagum (debug-ku)</p>
      </div>
      <div class="cmd-card">
        <code>xdescribe / xit</code>
        <p>"excluded" — skip this suite/spec (pending)</p>
      </div>
    </div>

    <h4 style="margin-top:16px; color:#3f51b5;">Code Coverage Report</h4>
    <div class="coverage-bar-wrap">
      <div class="cov-row"><span>Statements</span><div class="cov-bar"><div class="cov-fill" style="width:87%; background:#43a047">87%</div></div></div>
      <div class="cov-row"><span>Branches</span>  <div class="cov-bar"><div class="cov-fill" style="width:72%; background:#fb8c00">72%</div></div></div>
      <div class="cov-row"><span>Functions</span> <div class="cov-bar"><div class="cov-fill" style="width:91%; background:#43a047">91%</div></div></div>
      <div class="cov-row"><span>Lines</span>     <div class="cov-bar"><div class="cov-fill" style="width:85%; background:#43a047">85%</div></div></div>
    </div>
  </section>

  <!-- ── Section 10: Common Mistakes ────────────────────────── -->
  <section class="card">
    <h3>10. Common Mistakes &amp; Fixes</h3>
    <div class="mistakes">
      <div class="mistake-row">
        <div class="wrong">
          <span class="tag err">WRONG</span>
          fixture.detectChanges() call pannaama template check pannrom
        </div>
        <div class="right">
          <span class="tag ok">FIX</span>
          State change panna always fixture.detectChanges() call pannom — template update trigger aagum
        </div>
      </div>
      <div class="mistake-row">
        <div class="wrong">
          <span class="tag err">WRONG</span>
          Real HTTP calls in tests — network dependent, slow, unreliable
        </div>
        <div class="right">
          <span class="tag ok">FIX</span>
          HttpClientTestingModule use pannom — HttpTestingController-a fake response inject pannuvoam
        </div>
      </div>
      <div class="mistake-row">
        <div class="wrong">
          <span class="tag err">WRONG</span>
          beforeEach-la service create pannaama, it()-la new-a create pannrom — state leak aagum
        </div>
        <div class="right">
          <span class="tag ok">FIX</span>
          Always beforeEach-la fresh instance create pannuvoam — isolated tests
        </div>
      </div>
      <div class="mistake-row">
        <div class="wrong">
          <span class="tag err">WRONG</span>
          toBe() use panni object compare pannrom — reference check aagum, fail aagum
        </div>
        <div class="right">
          <span class="tag ok">FIX</span>
          Objects/Arrays-ku toEqual() use pannom — deep value comparison
        </div>
      </div>
      <div class="mistake-row">
        <div class="wrong">
          <span class="tag err">WRONG</span>
          httpMock.verify() call pannaama leave pannrom — unexpected request leak track aagaadu
        </div>
        <div class="right">
          <span class="tag ok">FIX</span>
          afterEach-la httpMock.verify() always call pannuvoam
        </div>
      </div>
    </div>
  </section>

  <!-- ── Section 11: Quick Reference ───────────────────────── -->
  <section class="card">
    <h3>11. Quick Reference Table</h3>
    <div class="ref-table">
      <div class="ref-row header-row"><span>Concept</span><span>API</span><span>Use Case</span></div>
      <div class="ref-row"><span>Test Suite</span><span><code>describe()</code></span><span>Group related tests</span></div>
      <div class="ref-row"><span>Test Spec</span><span><code>it()</code></span><span>Single test case</span></div>
      <div class="ref-row"><span>Setup</span><span><code>beforeEach()</code></span><span>Fresh state for each test</span></div>
      <div class="ref-row"><span>Teardown</span><span><code>afterEach()</code></span><span>Cleanup after each test</span></div>
      <div class="ref-row"><span>Assertion</span><span><code>expect().toBe()</code></span><span>Value check</span></div>
      <div class="ref-row"><span>Mock Service</span><span><code>createSpyObj()</code></span><span>Fake dependency</span></div>
      <div class="ref-row"><span>Spy Method</span><span><code>spyOn()</code></span><span>Track method calls</span></div>
      <div class="ref-row"><span>Component Test</span><span><code>TestBed + fixture</code></span><span>DOM + class together</span></div>
      <div class="ref-row"><span>HTTP Mock</span><span><code>HttpTestingController</code></span><span>Fake HTTP responses</span></div>
      <div class="ref-row"><span>Focus</span><span><code>fdescribe / fit</code></span><span>Debug one test</span></div>
      <div class="ref-row"><span>Skip</span><span><code>xdescribe / xit</code></span><span>Pending test</span></div>
    </div>
  </section>

</div>
  `,
  styles: [`
    .t20 { font-family: 'Segoe UI', Arial, sans-serif; color: #212121; }

    .t20-header { background: linear-gradient(135deg, #1a237e, #3f51b5);
      color: white; padding: 20px 24px; border-radius: 10px; margin-bottom: 20px; }
    .t20-header .badge { background: rgba(255,255,255,0.2); padding: 2px 10px;
      border-radius: 12px; font-size: 11px; font-weight: bold; margin-bottom: 8px; display: inline-block; }
    .t20-header h2 { font-size: 20px; margin: 6px 0 4px; }
    .t20-header p  { font-size: 13px; opacity: 0.85; }

    .card { background: white; border-radius: 10px; padding: 20px;
      margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .card h3 { font-size: 15px; color: #3f51b5; margin-bottom: 14px;
      padding-bottom: 8px; border-bottom: 2px solid #e8eaf6; }
    .card h4 { font-size: 13px; margin-bottom: 10px; }
    .hint { font-size: 11px; color: #757575; margin-bottom: 10px; font-style: italic; }

    /* Pyramid */
    .pyramid { display: flex; flex-direction: column-reverse; gap: 4px; margin-bottom: 16px; }
    .pyr-row { padding: 10px 16px; border-radius: 6px; color: white;
      display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
    .pyr-note { font-size: 11px; opacity: 0.85; }

    /* Info row */
    .info-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 12px; }
    .info-box { padding: 12px; border-radius: 8px; font-size: 12px; line-height: 1.5; }
    .info-box code { display: block; margin-top: 6px; font-size: 11px;
      background: rgba(0,0,0,0.1); padding: 3px 6px; border-radius: 4px; }
    .info-box.blue   { background: #e3f2fd; border-left: 3px solid #1565c0; }
    .info-box.purple { background: #f3e5f5; border-left: 3px solid #7b1fa2; }

    /* Code block */
    .code-block { background: #1e1e2e; color: #cdd6f4; font-family: 'Courier New', monospace;
      font-size: 12px; padding: 16px; border-radius: 8px; overflow-x: auto;
      white-space: pre; line-height: 1.7; margin: 0 0 12px; }
    .code-block .kw  { color: #89b4fa; }
    .code-block .str { color: #a6e3a1; }
    .code-block .cm  { color: #6c7086; font-style: italic; }

    /* Anatomy */
    .anatomy { display: flex; flex-direction: column; gap: 4px; }
    .anatomy-row { display: flex; align-items: baseline; gap: 10px; padding: 6px 10px;
      background: #f5f5f5; border-radius: 6px; font-size: 12px; }
    .akey { font-family: monospace; font-weight: bold; color: #1565c0; min-width: 180px; white-space: nowrap; }
    .aval { color: #424242; }

    /* Spec Runner */
    .spec-runner { border: 2px solid #c5cae9; border-radius: 8px; overflow: hidden; }
    .runner-header { background: #3f51b5; color: white; padding: 10px 14px;
      display: flex; justify-content: space-between; align-items: center; }
    .suite-name { font-size: 13px; font-family: monospace; }
    .run-btn { background: white; color: #3f51b5; padding: 4px 14px;
      border-radius: 20px; cursor: pointer; font-size: 12px; font-weight: bold; }
    .run-btn:hover { background: #e8eaf6; }
    .spec-row { display: flex; align-items: flex-start; gap: 10px; padding: 10px 14px;
      border-bottom: 1px solid #e8eaf6; }
    .spec-row.pass { background: #f1f8e9; }
    .spec-row.fail { background: #fce4ec; }
    .spec-icon { font-size: 16px; margin-top: 2px; }
    .spec-row.pass .spec-icon { color: #2e7d32; }
    .spec-row.fail .spec-icon { color: #c62828; }
    .spec-detail { display: flex; flex-direction: column; gap: 3px; }
    .spec-desc { font-size: 13px; font-weight: 500; }
    .spec-code { font-size: 11px; color: #5c6bc0; font-family: monospace; }
    .spec-vals { font-size: 11px; color: #757575; }
    .runner-summary { padding: 10px 14px; background: #f5f5f5; font-size: 12px; display: flex; gap: 16px; }
    .pass-count { color: #2e7d32; font-weight: bold; }
    .fail-count { color: #c62828; font-weight: bold; }

    /* Flow boxes */
    .flow-boxes { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; margin-top: 12px; }
    .flow-box { padding: 6px 12px; border-radius: 6px; color: white; font-size: 11px; font-weight: bold; }
    .flow-box.orange { background: #fb8c00; }
    .flow-box.green  { background: #43a047; }
    .flow-box.blue   { background: #1565c0; }
    .flow-arrow { color: #757575; font-size: 18px; }

    /* Key concepts */
    .key-concepts { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
    .kc-item { display: flex; align-items: baseline; gap: 10px; background: #e8eaf6;
      padding: 8px 12px; border-radius: 6px; font-size: 12px; }
    .kc-term { font-family: monospace; font-weight: bold; color: #1a237e; min-width: 120px; }
    .kc-def  { color: #424242; }

    /* Spy table */
    .spy-table { display: flex; flex-direction: column; gap: 0; border-radius: 8px; overflow: hidden;
      border: 1px solid #e0e0e0; margin-top: 12px; }
    .spy-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0;
      padding: 8px 12px; font-size: 12px; border-bottom: 1px solid #eeeeee; }
    .spy-row.header-row { background: #3f51b5; color: white; font-weight: bold; font-size: 12px; }
    .spy-row:not(.header-row):nth-child(even) { background: #f5f5f5; }
    .spy-row code { font-size: 11px; color: #1a237e; }

    /* Cmd grid */
    .cmd-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .cmd-card { background: #f3e5f5; border-radius: 8px; padding: 12px;
      border-left: 3px solid #7b1fa2; }
    .cmd-card code { display: block; font-size: 13px; color: #4a148c;
      font-weight: bold; margin-bottom: 6px; }
    .cmd-card p { font-size: 11px; color: #424242; margin: 0; }

    /* Coverage bars */
    .coverage-bar-wrap { display: flex; flex-direction: column; gap: 8px; }
    .cov-row { display: flex; align-items: center; gap: 12px; font-size: 12px; }
    .cov-row span { min-width: 90px; }
    .cov-bar { flex: 1; height: 18px; background: #e0e0e0; border-radius: 9px; overflow: hidden; }
    .cov-fill { height: 100%; border-radius: 9px; display: flex; align-items: center;
      padding-left: 8px; font-size: 11px; color: white; font-weight: bold; }

    /* Mistakes */
    .mistakes { display: flex; flex-direction: column; gap: 10px; }
    .mistake-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .wrong, .right { padding: 10px 12px; border-radius: 8px; font-size: 12px; }
    .wrong { background: #fce4ec; border-left: 3px solid #e53935; }
    .right { background: #f1f8e9; border-left: 3px solid #43a047; }
    .tag { font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px;
      margin-right: 6px; }
    .tag.err { background: #e53935; color: white; }
    .tag.ok  { background: #43a047; color: white; }

    /* Ref table */
    .ref-table { display: flex; flex-direction: column; border-radius: 8px; overflow: hidden;
      border: 1px solid #e0e0e0; }
    .ref-row { display: grid; grid-template-columns: 130px 200px 1fr; padding: 8px 12px;
      font-size: 12px; border-bottom: 1px solid #eeeeee; }
    .ref-row.header-row { background: #1a237e; color: white; font-weight: bold; }
    .ref-row:not(.header-row):nth-child(even) { background: #f5f5f5; }
    .ref-row code { font-size: 11px; color: #1565c0; }
  `]
})
export class Topic20Component {

  testResults = signal<TestCase[]>([]);

  passCount = computed(() => this.testResults().filter(t => t.result).length);
  failCount = computed(() => this.testResults().filter(t => !t.result).length);

  runTests() {
    const cases: TestCase[] = [
      {
        desc: 'add(2, 3) should equal 5',
        code: "expect(add(2, 3)).toBe(5)",
        result: add(2, 3) === 5,
        actual: String(add(2, 3)),
        expected: '5'
      },
      {
        desc: 'isEven(4) should be truthy',
        code: "expect(isEven(4)).toBeTruthy()",
        result: isEven(4) === true,
        actual: String(isEven(4)),
        expected: 'true'
      },
      {
        desc: 'isEven(7) should be falsy',
        code: "expect(isEven(7)).toBeFalsy()",
        result: isEven(7) === false,
        actual: String(isEven(7)),
        expected: 'false'
      },
      {
        desc: "capitalize('angular') should be 'Angular'",
        code: "expect(capitalize('angular')).toBe('Angular')",
        result: capitalize('angular') === 'Angular',
        actual: capitalize('angular'),
        expected: 'Angular'
      },
      {
        desc: "capitalize('') should return ''",
        code: "expect(capitalize('')).toBe('')",
        result: capitalize('') === '',
        actual: `'${capitalize('')}'`,
        expected: "''"
      },
      {
        desc: 'factorial(5) should equal 120',
        code: "expect(factorial(5)).toBe(120)",
        result: factorial(5) === 120,
        actual: String(factorial(5)),
        expected: '120'
      },
      {
        desc: 'add(-1, 1) should be 0',
        code: "expect(add(-1, 1)).toBe(0)",
        result: add(-1, 1) === 0,
        actual: String(add(-1, 1)),
        expected: '0'
      },
    ];
    this.testResults.set(cases);
  }
}
