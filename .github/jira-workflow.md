# Jira MCP Workflow Guide

## Overview

The Jira MCP Server connects GitHub Copilot to your Jira project, enabling you to read ticket details, create sub-tasks, update ticket status, and generate release notes — without leaving your editor.

---

## Setup

```bash
# Install
npm install -g mcp-jira

# Configure in .vscode/mcp.json
{
  "jira": {
    "type": "stdio",
    "command": "npx",
    "args": ["-y", "mcp-jira"],
    "env": {
      "JIRA_BASE_URL": "${env:JIRA_URL}",
      "JIRA_USER_EMAIL": "${env:JIRA_EMAIL}",
      "JIRA_API_TOKEN": "${env:JIRA_API_TOKEN}"
    }
  }
}

# Create API token
# 1. Go to: https://id.atlassian.com/manage/api-tokens
# 2. Click "Create API token"
# 3. Name: "GitHub Copilot MCP"
# 4. Copy the token
# 5. Add to .env.local: JIRA_API_TOKEN=your_token_here
```

---

## Workflow 1 — Reading a Ticket Before Starting Work

```
# In Copilot Chat:
"Read Jira ticket PROJ-1234 and give me:
1. The full acceptance criteria
2. Any linked tickets (dependencies, blockers)
3. QA notes or comments from the last sprint
4. The story point estimate
5. The assigned components/labels"

# Copilot reads the ticket via Jira MCP and provides a structured summary
# This replaces manually copying from the browser
```

---

## Workflow 2 — Creating a Ticket

```
# Create a bug report from a code finding:
"Create a Jira bug ticket with these details:
- Project: PROJ
- Type: Bug
- Priority: High
- Title: Memory leak in OrderService — subscriptions not cleaned up
- Description:
  The OrderService.getOrders() method creates an interval observable that is
  never unsubscribed when the consuming component is destroyed.
  Reproduce: navigate to Orders list → navigate away → repeat 10x → check memory in DevTools
- Labels: performance, memory-leak
- Component: Orders
- Fix version: Sprint 42
- Assign to: @current-user"
```

---

## Workflow 3 — Updating Ticket Status

```
# Move ticket through workflow:
"Update Jira ticket PROJ-1234:
- Status: In Progress
- Add comment: 'Implementation started. Branch: feature/PROJ-1234-user-profile-photo-upload'
- Add time log: 2h"

"Update Jira ticket PROJ-1234:
- Status: In Review
- Add comment: 'PR #456 created. Waiting for code review and QA sign-off.'
- Link to PR: https://github.com/org/repo/pull/456"

"Update Jira ticket PROJ-1234:
- Status: Done
- Add comment: 'Merged to main. Deployed to staging. Release: v2.4.0'"
- Resolution: Fixed"
```

---

## Workflow 4 — Reading Comments and QA Notes

```
"Fetch all comments on PROJ-1234 and summarize:
1. Open questions that need answers
2. QA test scenarios identified by the QA team
3. Architecture feedback from the tech lead
4. Any blockers mentioned"
```

---

## Workflow 5 — Sprint Planning

```
"Get all tickets in the current sprint for project PROJ.
Group by:
1. In Progress (who is working on what)
2. Ready for Development (not started)
3. Blocked (what is blocking them)
4. In Review (awaiting PR review or QA)
5. Done

For the 'Ready for Development' tickets, estimate total story points
and flag any tickets missing acceptance criteria."
```

---

## Workflow 6 — Generating Release Notes

```
"Generate release notes for version 2.4.0.

Source: all Jira tickets in the PROJ project with:
- Fix version: 2.4.0
- Status: Done

Format the release notes as:

## Version 2.4.0 — Release Notes

### New Features
- [PROJ-XXXX] Feature title — brief description

### Bug Fixes
- [PROJ-XXXX] Bug title — what was fixed

### Performance Improvements
- [PROJ-XXXX] Improvement title

### Security
- [PROJ-XXXX] Security fix description

### Breaking Changes
- [PROJ-XXXX] What changed and migration steps

### Known Issues
- [PROJ-XXXX] Known issue with workaround"
```

---

## Workflow 7 — Ticket-Driven Development (Full Flow)

```
# Step 1: Start the day
"Show me all Jira tickets assigned to me in the current sprint that are
not yet 'Done'. Sort by priority."

# Step 2: Pick a ticket
"Read PROJ-1234 in full. Extract the acceptance criteria as a numbered list."

# Step 3: Start development
"Create a git branch name for Jira ticket PROJ-1234:
Title: Add user profile photo upload
Format: feature/PROJ-1234-kebab-case-title"

# Step 4: Update status
"Move PROJ-1234 to In Progress and add my name as assignee."

# Step 5: Mid-implementation check
"Re-read PROJ-1234 acceptance criteria and check which items I've implemented so far."

# Step 6: Done
"Move PROJ-1234 to In Review.
Add comment: PR created at [url]. Coverage: 94%. All ACs met."

# Step 7: After merge
"Close PROJ-1234 as Done. Add comment: Merged to main in PR #456. Deployed to staging."
```

---

## Jira Field Reference

| Field | Copilot Reference | Notes |
|-------|-------------------|-------|
| Summary | "ticket title" | Max 255 chars |
| Description | "ticket description / acceptance criteria" | Jira wiki markup or markdown |
| Status | "ticket status" | Workflow: Backlog → Todo → In Progress → In Review → Done |
| Priority | "ticket priority" | Blocker / Critical / High / Medium / Low |
| Story Points | "story points / estimate" | Fibonacci: 1, 2, 3, 5, 8, 13 |
| Sprint | "current sprint / sprint name" | |
| Components | "components / affected area" | Match Angular feature modules |
| Labels | "labels / tags" | bug, feature, tech-debt, security, performance |
| Fix Version | "fix version / release" | Matches release tag |
| Linked Issues | "linked tickets / blocks / depends on" | |
