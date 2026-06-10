# Hook: Before Commit

This hook runs automatically before every git commit to enforce code quality standards. All checks must pass — if any fail, the commit is blocked until fixed.

---

## Hook Definition (Husky + lint-staged)

```json
// package.json
{
  "scripts": {
    "prepare": "husky"
  },
  "lint-staged": {
    "src/**/*.ts": [
      "eslint --fix --max-warnings=0",
      "prettier --write"
    ],
    "src/**/*.html": [
      "eslint --fix --max-warnings=0",
      "prettier --write"
    ],
    "src/**/*.scss": [
      "stylelint --fix",
      "prettier --write"
    ]
  }
}
```

```bash
# .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

echo "🔍 Running pre-commit checks..."

# Step 1: Lint staged files
npx lint-staged || exit 1

# Step 2: TypeScript type check (full project)
npx tsc --noEmit || exit 1

# Step 3: Unit tests for changed files only
npx ng test --watch=false --browsers=ChromeHeadless \
  --include="$(git diff --cached --name-only --diff-filter=ACMR | grep '\.ts$' | sed 's/\.ts$/.spec.ts/' | tr '\n' ',')" \
  || exit 1

echo "✅ All pre-commit checks passed"
```

```bash
# .husky/pre-push
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

echo "🚀 Running pre-push checks (full suite)..."

# Full test suite with coverage
npx ng test --watch=false --browsers=ChromeHeadless --code-coverage || exit 1

# Production build
npx ng build --configuration=production || exit 1

echo "✅ Pre-push checks passed — ready to push"
```

---

## Step 1 — Lint

```bash
# ESLint for TypeScript and Angular templates
ng lint

# Zero tolerance — any warning is treated as an error
ng lint --max-warnings=0

# Auto-fix what can be auto-fixed
ng lint --fix

# Key rules enforced:
# @angular-eslint/no-any              — no `any` type
# @angular-eslint/prefer-on-push-*   — OnPush detection required
# @typescript-eslint/no-unused-vars  — no dead variables
# @typescript-eslint/strict-boolean-expressions
# no-console                          — no console.log in production code
# import/no-circular-imports          — no circular dependencies
```

**If lint fails:**
- Fix all errors and warnings before committing.
- Never use `// eslint-disable` without a comment explaining why.
- Never use `// eslint-disable-next-line` in new code.

---

## Step 2 — Unit Tests

```bash
# Run tests for changed files
ng test --watch=false --browsers=ChromeHeadless

# For CI — with JUnit report
ng test --watch=false --browsers=ChromeHeadless \
  --reporters=junit,kjhtml \
  --coverage

# Coverage thresholds (enforced — build fails if below)
# Configured in karma.conf.js:
coverageReporter: {
  thresholds: {
    global: {
      statements: 90,
      branches: 85,
      functions: 95,
      lines: 90
    }
  }
}
```

**If tests fail:**
- Fix the failing tests before committing.
- Never use `xit()` or `xdescribe()` to skip tests — fix them or create a Jira ticket and comment with the ticket number.
- Never lower coverage thresholds to make the build pass.

---

## Step 3 — Type Check

```bash
# Full strict TypeScript check — no emit
npx tsc --noEmit

# This catches:
# - Type mismatches not caught by the Angular compiler
# - Missing return types
# - Implicit any in strict mode
# - Unused variables and parameters
# - Non-null assertion issues
```

**If type check fails:**
- Fix all TypeScript errors — no `as any` or `// @ts-ignore` shortcuts.
- If a third-party library lacks types, add a declaration file in `src/types/`.

---

## Step 4 — Build Validation

```bash
# Ensure the production build succeeds
ng build --configuration=production

# This catches:
# - AOT compilation errors
# - Template type errors
# - Bundle budget violations
# - Missing environment variables
# - Circular dependency warnings (treated as errors)
```

**If build fails:**
- Never commit code that does not build.
- Budget violations: optimize the bundle before committing.
- Template errors: these are often different from IDE errors — fix them.

---

## Commit Message Validation

```bash
# .husky/commit-msg
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

# Enforce Conventional Commits format
npx commitlint --edit "$1"
```

```js
// commitlint.config.js
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', [
      'feat',     // new feature
      'fix',      // bug fix
      'refactor', // code change without feature or fix
      'test',     // adding or updating tests
      'docs',     // documentation only
      'chore',    // build process, dependency updates
      'perf',     // performance improvement
      'ci',       // CI configuration
      'revert'    // revert a previous commit
    ]],
    'subject-max-length': [2, 'always', 72],
    'subject-case': [2, 'always', 'lower-case'],
    'body-max-line-length': [2, 'always', 100]
  }
};
```

**Valid commit messages:**
```
feat: add user profile photo upload with progress indicator
fix: resolve null pointer in UserService when token expires
refactor: migrate UserListComponent to standalone architecture
test: add regression tests for PROJ-1234 session expiry bug
chore: update angular to 18.2.1
```

---

## Installation

```bash
# Install Husky and lint-staged
npm install --save-dev husky lint-staged @commitlint/cli @commitlint/config-conventional

# Initialize Husky
npx husky init

# Copy hook files from this repository into .husky/
# Then make them executable:
chmod +x .husky/pre-commit .husky/pre-push .husky/commit-msg

# Verify hooks are registered
git config core.hooksPath
```
