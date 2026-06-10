# Skill: Testing

## Purpose
Provides testing patterns, utilities, and standards for Jasmine/Karma unit tests, Jest, and Playwright E2E tests in this Angular project.

---

## Jasmine / Karma — TestBed Setup

### Component Under Test
```typescript
describe('UserCardComponent', () => {
  let fixture: ComponentFixture<UserCardComponent>;
  let component: UserCardComponent;

  const mockUser: User = {
    id: '1',
    name: 'Alice Smith',
    email: 'alice@example.com',
    role: UserRole.Admin
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UserCardComponent,           // standalone component
        RouterTestingModule,         // if template has routerLink
        HttpClientTestingModule      // if component indirectly needs HTTP
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('user', mockUser); // typed input setter
    fixture.detectChanges();
  });

  it('should render user name', () => {
    const el = fixture.debugElement.query(By.css('[data-testid="user-name"]'));
    expect(el.nativeElement.textContent.trim())
      .withContext('user name should be displayed')
      .toBe('Alice Smith');
  });

  it('should emit selected event when card is clicked', () => {
    const selectedSpy = jasmine.createSpy('selected');
    component.selected.subscribe(selectedSpy);

    fixture.debugElement.query(By.css('[data-testid="user-card"]'))
      .triggerEventHandler('click', null);

    expect(selectedSpy).toHaveBeenCalledOnceWith(mockUser);
  });
});
```

### Service Under Test
```typescript
describe('UserService', () => {
  let service: UserService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService]
    });
    service = TestBed.inject(UserService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify()); // ensures no unexpected requests

  it('should return mapped users on success', () => {
    const rawDto: UserDTO[] = [{ id: '1', first_name: 'Alice', last_name: 'Smith', email: 'alice@example.com' }];
    const expected: User[] = [{ id: '1', name: 'Alice Smith', email: 'alice@example.com', role: UserRole.Viewer }];

    let result: User[] | undefined;
    service.getUsers().subscribe(users => result = users);

    const req = httpController.expectOne('/api/users');
    expect(req.request.method).toBe('GET');
    req.flush(rawDto);

    expect(result).toEqual(expected);
  });

  it('should throw AppError on HTTP 500', () => {
    let error: AppError | undefined;
    service.getUsers().subscribe({ error: e => error = e });

    httpController.expectOne('/api/users').flush('Server Error', {
      status: 500, statusText: 'Internal Server Error'
    });

    expect(error).toBeInstanceOf(AppError);
    expect(error?.message).toBe('Failed to load users');
  });
});
```

---

## Test Doubles Reference

```typescript
// SPY on existing object method
spyOn(component, 'loadData').and.returnValue(undefined);

// SPY OBJECT — full mock
const userServiceSpy = jasmine.createSpyObj<UserService>('UserService', {
  getUsers: of([mockUser]),
  getUserById: of(mockUser),
  deleteUser: of(void 0)
});

// Provide in TestBed
providers: [{ provide: UserService, useValue: userServiceSpy }]

// Verify calls
expect(userServiceSpy.deleteUser).toHaveBeenCalledOnceWith('1');
expect(userServiceSpy.getUsers).toHaveBeenCalledTimes(1);

// Return different values per call
userServiceSpy.getUsers
  .and.returnValues(of([mockUser]), throwError(() => new Error('fail')));
```

---

## Async Testing

```typescript
// Pattern 1 — fakeAsync + tick (for Observables with delays)
it('should debounce search', fakeAsync(() => {
  component.searchControl.setValue('ang');
  tick(299); // before debounce threshold
  expect(serviceSpy.search).not.toHaveBeenCalled();
  tick(1);   // crosses 300ms threshold
  expect(serviceSpy.search).toHaveBeenCalledWith('ang');
  discardPeriodicTasks();
}));

// Pattern 2 — done callback (for Promise-based code)
it('should resolve', (done) => {
  service.loadAsync().then(result => {
    expect(result).toBeDefined();
    done();
  });
});

// Pattern 3 — async/await with firstValueFrom
it('should resolve with async', async () => {
  const result = await firstValueFrom(service.getUsers());
  expect(result.length).toBeGreaterThan(0);
});
```

---

## Jest Configuration (if project uses Jest)

```typescript
// jest.config.ts
export default {
  preset: 'jest-preset-angular',
  setupFilesAfterFramework: ['<rootDir>/setup-jest.ts'],
  testPathPattern: '.*\\.spec\\.ts$',
  coverageThreshold: {
    global: {
      statements: 90,
      branches: 85,
      functions: 95,
      lines: 90
    }
  }
};

// setup-jest.ts
import 'jest-preset-angular/setup-jest';

// Jest-specific matchers
expect(component.users()).toHaveLength(3);
expect(service.save).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }));
```

---

## Test Data Builders

```typescript
// Use builder pattern for test data — never duplicate object literals
class UserBuilder {
  private user: User = {
    id: crypto.randomUUID(),
    name: 'Test User',
    email: 'test@example.com',
    role: UserRole.Viewer
  };

  withId(id: string): this { this.user = { ...this.user, id }; return this; }
  withName(name: string): this { this.user = { ...this.user, name }; return this; }
  withRole(role: UserRole): this { this.user = { ...this.user, role }; return this; }
  asAdmin(): this { return this.withRole(UserRole.Admin); }
  build(): User { return { ...this.user }; }
  buildList(count: number): User[] { return Array.from({ length: count }, () => this.build()); }
}

// Usage
const admin = new UserBuilder().withName('Alice').asAdmin().build();
const users = new UserBuilder().buildList(5);
```

---

## Mocking Patterns

```typescript
// Mock ActivatedRoute
providers: [
  {
    provide: ActivatedRoute,
    useValue: {
      snapshot: { params: { id: '42' }, queryParams: {} },
      params: of({ id: '42' }),
      queryParams: of({})
    }
  }
]

// Mock Router
const routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate', 'createUrlTree']);
routerSpy.navigate.and.returnValue(Promise.resolve(true));

// Mock signal input (Angular 18+)
fixture.componentRef.setInput('userId', '42');

// Mock environment
providers: [
  { provide: ENVIRONMENT, useValue: { apiUrl: 'http://localhost:3000', production: false } }
]
```
