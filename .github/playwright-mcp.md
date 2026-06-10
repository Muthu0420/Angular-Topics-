# Playwright MCP Workflow Guide

## Overview

The Playwright MCP Server enables GitHub Copilot to execute end-to-end tests, capture screenshots, record interactions, and generate test reports — all from the editor. This closes the loop between writing code and verifying it works in a real browser.

---

## Setup

```bash
# Install Playwright MCP Server
npm install -g @executeautomation/playwright-mcp-server

# Install Playwright browsers
npx playwright install chromium firefox webkit

# Install Playwright for E2E tests in the project
npm install --save-dev @playwright/test

# Initialize Playwright config
npx playwright init
```

### Configuration

```json
// .vscode/mcp.json
{
  "playwright": {
    "type": "stdio",
    "command": "npx",
    "args": ["-y", "@executeautomation/playwright-mcp-server"],
    "env": {
      "PLAYWRIGHT_BASE_URL": "http://localhost:4200",
      "PLAYWRIGHT_HEADLESS": "true",
      "PLAYWRIGHT_BROWSER": "chromium"
    }
  }
}
```

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  workers: process.env['CI'] ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'playwright-results.xml' }],
    ['list']
  ],
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    command: 'ng serve',
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env['CI'],
  },
});
```

---

## Workflow 1 — Execute E2E Tests

```
# Run all E2E tests via Copilot:
"Run the Playwright E2E test suite and report results.
For any failing tests, show:
1. The test name
2. The error message
3. The screenshot at point of failure
4. Suggested fix"

# Run a specific test file:
"Run the E2E tests in e2e/user-profile.spec.ts and show results"

# Run tests for a specific feature:
"Run all Playwright tests tagged @user-management and report pass/fail"
```

---

## Workflow 2 — Capture Screenshots

```
# Take a screenshot of a page:
"Navigate to http://localhost:4200/dashboard and take a screenshot.
Show me what the current state of the dashboard looks like."

# Screenshot for visual regression:
"Take screenshots of these pages at desktop (1440px) and mobile (375px):
1. /login
2. /dashboard
3. /users/profile
Save them as baseline images in e2e/screenshots/baseline/"

# Before/after comparison:
"Take a screenshot of the products page before and after applying the
'High priority' filter. Show the before/after comparison."
```

---

## Workflow 3 — Record Test Videos

```
# Record an interaction:
"Record a video of the user login flow:
1. Navigate to /login
2. Enter email: test@example.com, password: Test1234!
3. Click the login button
4. Wait for the dashboard to load
5. Verify the welcome message shows the user's name

Save the recording as e2e/recordings/login-flow.webm"

# Record a bug reproduction:
"Record a video of this bug:
1. Navigate to /orders
2. Click on any order
3. Click the 'Cancel Order' button
4. Observe the error that appears

This will be attached to the Jira bug ticket."
```

---

## Workflow 4 — Generate Test Reports

```
# After running tests:
"Generate a Playwright HTML test report and summarize:
1. Total tests: pass / fail / skipped
2. Failing test names with error messages
3. Slowest tests (> 5 seconds) — these need optimization
4. Flaky tests (passed on retry) — these need investigation
5. Browser-specific failures

Open the HTML report at playwright-report/index.html"

# Coverage report:
"Run all E2E tests and generate a coverage report.
Which user journeys are covered by E2E tests?
Which major flows are missing E2E coverage?"
```

---

## Page Object Model (POM) Pattern

```typescript
// e2e/pages/login.page.ts
import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  readonly rememberMeCheckbox: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByTestId('email-input');
    this.passwordInput = page.getByTestId('password-input');
    this.submitButton = page.getByTestId('login-submit');
    this.errorMessage = page.getByTestId('login-error');
    this.rememberMeCheckbox = page.getByTestId('remember-me');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
    await expect(this.page).toHaveTitle(/Login/);
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async expectErrorMessage(message: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toHaveText(message);
  }
}
```

---

## E2E Test Examples

### Happy Path
```typescript
// e2e/user-login.spec.ts
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/login.page';
import { DashboardPage } from './pages/dashboard.page';

test.describe('User Login', () => {
  test('should log in successfully with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    await loginPage.goto();
    await loginPage.login('alice@example.com', 'SecurePass123!');

    await expect(page).toHaveURL('/dashboard');
    await dashboardPage.expectWelcomeMessage('Alice Smith');
  });

  test('should show error with invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('wrong@example.com', 'wrongpassword');

    await loginPage.expectErrorMessage('Invalid email or password');
    await expect(page).toHaveURL('/login');
  });

  test('should redirect to login when accessing protected route unauthenticated', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('should be accessible by keyboard only', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    // Tab to email, type, Tab to password, type, Tab to submit, Enter
    await page.keyboard.press('Tab');
    await expect(loginPage.emailInput).toBeFocused();
    await page.keyboard.type('alice@example.com');

    await page.keyboard.press('Tab');
    await expect(loginPage.passwordInput).toBeFocused();
    await page.keyboard.type('SecurePass123!');

    await page.keyboard.press('Tab');
    await expect(loginPage.submitButton).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL('/dashboard');
  });
});
```

### API Mocking
```typescript
// Mock API responses for reliable E2E tests
test('should display empty state when no users exist', async ({ page }) => {
  await page.route('**/api/users', route =>
    route.fulfill({ status: 200, body: JSON.stringify([]) })
  );

  await page.goto('/users');
  await expect(page.getByTestId('empty-state')).toBeVisible();
  await expect(page.getByTestId('empty-state')).toHaveText('No users found');
});

test('should show error banner when API fails', async ({ page }) => {
  await page.route('**/api/users', route =>
    route.fulfill({ status: 500, body: 'Internal Server Error' })
  );

  await page.goto('/users');
  await expect(page.getByTestId('error-banner')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});
```

---

## CI Integration

```yaml
# .github/workflows/e2e.yml
name: E2E Tests

on: [push, pull_request]

jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: ng build --configuration=production
      - run: npx ng serve &
      - run: npx playwright test --reporter=html,junit
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```
