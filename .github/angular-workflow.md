# Angular Enterprise Development Workflow

## Overview

This document defines the end-to-end workflow for an Angular developer from receiving a Jira ticket to merging a production-ready PR. Every step integrates GitHub Copilot, MCP servers, and the prompts/agents defined in this repository.

---

## The 10-Step Workflow

```
Jira Ticket Assigned
       │
       ▼
Step 1: Analyze Ticket        ← Jira MCP
       │
       ▼
Step 2: Find Impacted Modules ← Filesystem MCP + Copilot
       │
       ▼
Step 3: Find Reusable Code    ← Before Code Generation Hook
       │
       ▼
Step 4: Design Solution       ← Angular Architect Agent
       │
       ▼
Step 5: Implementation Plan   ← Feature Development Prompt
       │
       ▼
Step 6: Generate Test Cases   ← QA Agent + Unit Test Prompt
       │
       ▼
Step 7: Implement             ← Angular Developer Agent + Angular Skill
       │
       ▼
Step 8: Run Tests             ← Playwright MCP + ng test
       │
       ▼
Step 9: Create PR             ← GitHub MCP + Before Commit Hook
       │
       ▼
Step 10: Generate Release Notes ← Jira MCP + GitHub MCP
```

---

## Step 1 — Analyze Ticket

**Tool:** Jira MCP

```
"Read Jira ticket [PROJ-XXXX] in full.

Provide a structured analysis:
1. What is the user story? (as a [user], I want [goal], so that [benefit])
2. Acceptance criteria — numbered list
3. Definition of done
4. Dependencies: any tickets this blocks or is blocked by
5. Technical notes from comments
6. Priority and deadline
7. Story points

Flag any ambiguities in the acceptance criteria that need clarification
before development starts."
```

**Output:** Clear, unambiguous requirements before a single line of code is written.

---

## Step 2 — Find Impacted Modules

**Tool:** Filesystem MCP + GitHub Copilot

```
"Based on the ticket PROJ-XXXX which involves [brief description],
identify all impacted modules in this Angular codebase:

1. Which feature folder(s) will contain the new code?
2. Which existing services will be called or modified?
3. Which existing components will be modified or extended?
4. Which routes will be added or changed?
5. Which shared components or pipes will be used?
6. Which models/interfaces will be added or modified?
7. Which interceptors, guards, or resolvers are relevant?
8. Which tests will need to be updated?

List each item with its file path."
```

**Output:** A complete impact map before changes begin.

---

## Step 3 — Find Reusable Code

**Tool:** Before Code Generation Hook + Filesystem MCP

```
# Trigger the before-code-generation hook:

"Run the code reuse analysis for:
New feature: [feature name]
Required: [component / service / model / pipe]

Search:
1. src/app/shared/components/ — reusable components
2. src/app/core/services/ — injectable services
3. src/app/core/models/ — interfaces and types
4. src/app/shared/pipes/ — transform pipes
5. src/app/shared/directives/ — directives

For each category, show what already exists and whether it can be reused."
```

**Output:** Reuse report — prevents duplicate code before it's written.

---

## Step 4 — Design Solution

**Tool:** Angular Architect Agent

```
"Using the Angular Architect agent, design the solution for PROJ-XXXX:

Requirements summary: [paste from Step 1]
Impacted modules: [paste from Step 2]
Reusable code available: [paste from Step 3]

Design:
1. Component hierarchy (parent → child tree)
2. State management approach (signals / service state / NgRx)
3. Data flow diagram (API → service → component → template)
4. New files to create with their purposes
5. Existing files to modify and why
6. Routing changes
7. API contract definition

Present as an Architecture Decision Record."
```

**Output:** ADR — architecture decision before implementation begins.

---

## Step 5 — Generate Implementation Plan

**Tool:** Feature Development Prompt

```
"Using the feature development prompt, generate a step-by-step
implementation plan for PROJ-XXXX.

Architecture from Step 4: [paste ADR]

Generate:
1. Ordered list of implementation steps
2. For each step: file to create/modify, what to implement, estimated complexity
3. Dependencies between steps (what must be done first)
4. Risk items and mitigations
5. Total estimated hours"
```

**Output:** An ordered implementation checklist to follow.

---

## Step 6 — Generate Test Cases

**Tool:** QA Agent + Unit Test Prompt

```
"Using the QA agent, generate a complete test plan for PROJ-XXXX.

Implementation plan: [paste from Step 5]

Generate:
1. Unit test cases for each component and service
2. Integration test scenarios
3. E2E test scenarios (Playwright)
4. Edge cases to cover
5. Error scenarios to cover
6. Accessibility test scenarios
7. Performance test checkpoints

Format as a checklist I can tick off as I implement."
```

**Output:** Test checklist to implement alongside the feature.

---

## Step 7 — Implement

**Tool:** Angular Developer Agent + Angular Skill + Security Skill

```
# For each step in the implementation plan:

"Implement Step N: [description]

Architecture context: [paste relevant section from ADR]
Implementation plan: [paste current step]

Rules:
- Follow the Angular standards in copilot-instructions.md
- Reuse these existing artifacts: [list from Step 3]
- Strict TypeScript — no any
- OnPush change detection
- Handle loading, error, and empty states
- data-testid on all interactive elements
- ARIA labels on all interactive elements

After generating, confirm:
1. Nothing in the existing codebase is broken
2. All public APIs are preserved
3. The code is production-ready"
```

**Output:** Production-quality code at each step.

---

## Step 8 — Run Tests

**Tool:** Playwright MCP + CLI

```bash
# Unit tests
ng test --watch=false --browsers=ChromeHeadless --code-coverage

# Lint
ng lint

# Type check
npx tsc --noEmit

# Production build
ng build --configuration=production

# E2E tests (via Playwright MCP or CLI)
npx playwright test

# If any test fails:
"The following test failed: [paste test name + error]
Analyze the failure and fix it:
1. Is this a test bug or a code bug?
2. What is the root cause?
3. Provide the fix."
```

**Output:** All checks green before creating the PR.

---

## Step 9 — Create PR

**Tool:** GitHub MCP + Before Commit Hook

```bash
# Pre-commit hook runs automatically on git commit
git add [files]
git commit -m "feat: [description] (PROJ-XXXX)"
# Hook: lint → type check → unit tests → build validation

# Push
git push -u origin feature/PROJ-XXXX-[slug]
```

```
# Create PR via GitHub MCP:
"Create a GitHub pull request for branch feature/PROJ-XXXX-[slug].

PR Details:
- Title: feat: [feature name] (PROJ-XXXX)
- Base: main
- Reviewers: @[tech-lead], @[qa-lead]
- Labels: feature, [component-name]
- Description: [generate from the PR template using ADR and test results]

Include:
1. Summary of changes
2. Link to PROJ-XXXX
3. List of impacted modules
4. Test coverage percentage
5. Screenshots (if UI change)
6. Rollback plan"
```

**Output:** PR ready for review.

---

## Step 10 — Generate Release Notes

**Tool:** Jira MCP + GitHub MCP

```
# After PR is merged:

"Update Jira ticket PROJ-XXXX:
- Status: Done
- Resolution: Fixed
- Comment: Merged to main in PR #[number]. Coverage: [X]%"

# If this is a release sprint:
"Generate release notes for version [X.Y.Z].
Fetch all Jira tickets with fix version [X.Y.Z] and status Done.
Format using the release notes template."
```

**Output:** Release notes ready for the release manager.

---

## Parallel Workflow (Multi-Developer)

When multiple developers work in the same sprint:

```
Developer A                    Developer B
     │                              │
     ▼                              ▼
PROJ-1234                      PROJ-1235
Feature: User Profile          Feature: Order History
     │                              │
     ▼                              ▼
Branch:                        Branch:
feature/PROJ-1234-...          feature/PROJ-1235-...
     │                              │
     ▼                              ▼
         ← Shared base: main →
     │                              │
     ▼                              ▼
PR #456                        PR #457
     │                              │
     ▼                              ▼
Review → Merge                 Review → Merge
     │                              │
     └──────────────┬───────────────┘
                    ▼
              Release v2.4.0
```

**Conflict prevention:**
- Developers work in separate feature branches.
- Shared services/models are modified only in dedicated refactor tickets.
- Daily sync on `main` — rebase feature branches every morning.
- Communicate in Jira when two tickets touch the same file.

---

## Hotfix Workflow

For production bugs requiring immediate fixes:

```
1. Create Jira ticket: type=Bug, priority=Critical, label=hotfix
2. Branch from main: hotfix/PROJ-XXXX-[description]
3. Apply the minimal fix (use Bug Fix Prompt)
4. Run unit tests and lint
5. Create PR targeting main
6. Request expedited review (> 1 approval required)
7. Merge and tag: v2.3.1
8. Deploy to production
9. Cherry-pick to any in-progress release branches
10. Update Jira ticket: Done. Add post-mortem notes.
```

---

## Daily Development Checklist

```
Morning:
[ ] git pull origin main && git rebase main (keep branch up to date)
[ ] Check Jira board — any new comments or blockers on my tickets?
[ ] Review overnight CI failures on my open PRs

During development:
[ ] Copilot: check for reusable code before creating anything new
[ ] Run ng test after each meaningful change
[ ] Commit often with descriptive Conventional Commit messages

Before end of day:
[ ] Push to remote (never leave uncommitted work overnight)
[ ] Update Jira ticket status
[ ] Comment on PR if waiting for review
[ ] Flag blockers in Jira
```
