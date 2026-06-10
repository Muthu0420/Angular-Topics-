# MCP (Model Context Protocol) Setup Guide

## What is MCP?

The **Model Context Protocol (MCP)** is an open standard developed by Anthropic that allows AI assistants (like GitHub Copilot) to connect to external tools, services, and data sources through a standardized interface. Think of it as a USB-C port for AI — a universal connector that lets the AI communicate with any compatible service.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  GitHub Copilot                      │
│              (MCP Client / Host)                     │
└──────────────────────┬──────────────────────────────┘
                       │ MCP Protocol (JSON-RPC over stdio/HTTP)
          ┌────────────┼────────────────┐
          ▼            ▼                ▼
   ┌──────────┐  ┌──────────┐   ┌──────────────┐
   │  Jira    │  │  GitHub  │   │  Filesystem  │
   │  MCP     │  │  MCP     │   │  MCP Server  │
   │  Server  │  │  Server  │   │              │
   └────┬─────┘  └────┬─────┘   └──────┬───────┘
        │              │                │
        ▼              ▼                ▼
   Jira REST      GitHub REST      Local Files
      API             API
```

### How It Works
1. Copilot sends a **tool call** request to an MCP Server.
2. The MCP Server translates the request to the target API.
3. The API returns data.
4. The MCP Server returns structured results to Copilot.
5. Copilot uses the data in its response.

---

## Benefits for Angular Enterprise Development

| Without MCP | With MCP |
|-------------|----------|
| Manually copy-paste Jira ticket details | Copilot reads the ticket directly |
| Manually check GitHub PR status | Copilot monitors CI and PR reviews |
| Manually navigate the codebase | Copilot reads relevant files automatically |
| Manually run Playwright tests | Copilot triggers and reads test results |
| Context window limited to open files | Copilot can read entire project structure |

---

## Global MCP Configuration

MCP servers are configured in VS Code's `settings.json` or `mcp.json`:

```json
// .vscode/mcp.json  (project-level — commit this for team sharing)
{
  "servers": {
    "jira": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-server-jira"],
      "env": {
        "JIRA_URL": "${env:JIRA_URL}",
        "JIRA_EMAIL": "${env:JIRA_EMAIL}",
        "JIRA_API_TOKEN": "${env:JIRA_API_TOKEN}"
      }
    },
    "github": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${env:GITHUB_TOKEN}"
      }
    },
    "filesystem": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"],
      "env": {}
    },
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@executeautomation/playwright-mcp-server"],
      "env": {}
    }
  }
}
```

```bash
# .env.local  (never commit — add to .gitignore)
JIRA_URL=https://yourcompany.atlassian.net
JIRA_EMAIL=you@yourcompany.com
JIRA_API_TOKEN=your_jira_api_token_here
GITHUB_TOKEN=your_github_pat_here
```

---

## MCP Server 1 — Filesystem MCP

### Purpose
Gives Copilot the ability to read, search, and navigate the project files — extending beyond the currently open editor tabs.

### Installation
```bash
npm install -g @modelcontextprotocol/server-filesystem
```

### Configuration
```json
{
  "filesystem": {
    "type": "stdio",
    "command": "npx",
    "args": [
      "-y",
      "@modelcontextprotocol/server-filesystem",
      "./src",           // allowed root — Copilot can only read inside this path
      "./e2e"
    ]
  }
}
```

### Use Cases
```
# Read entire feature folder context
"Read all files in src/app/features/users/ and analyze the current implementation"

# Find usages
"Find all components that inject UserService"

# Codebase-wide search
"Find all places where we call the /api/orders endpoint"

# Dependency analysis
"Find all files that import from the shared barrel index"
```

### Best Practices
- Restrict `args` to `./src` — never allow access to `node_modules` or `.env` files.
- Combine with the Before Code Generation hook to automate the reuse analysis.

---

## MCP Server 2 — GitHub MCP

### Purpose
Allows Copilot to read and create GitHub issues, pull requests, comments, and CI status — directly from the chat.

### Installation
```bash
npm install -g @modelcontextprotocol/server-github
```

### Authentication
1. Create a GitHub Personal Access Token (PAT) at: `GitHub → Settings → Developer Settings → Personal Access Tokens → Fine-grained tokens`
2. Required scopes: `repo`, `pull_requests:write`, `issues:write`
3. Store in `.env.local` as `GITHUB_TOKEN`

### Configuration
```json
{
  "github": {
    "type": "stdio",
    "command": "npx",
    "args": ["-y", "@modelcontextprotocol/server-github"],
    "env": {
      "GITHUB_PERSONAL_ACCESS_TOKEN": "${env:GITHUB_TOKEN}"
    }
  }
}
```

### Use Cases
```
# Create a PR
"Create a PR for my current branch targeting main.
 Title: feat: add user profile photo upload (PROJ-1234)
 Description should include: changes made, test evidence, and link to Jira ticket PROJ-1234"

# Review a PR
"Review PR #456 and check for Angular best practices violations"

# Check CI status
"What is the CI status of PR #456? Are there any failing checks?"

# Create an issue from a code finding
"Create a GitHub issue for the memory leak I found in OrderService.
 Label it: bug, performance. Assign to @john-doe"
```

---

## MCP Server 3 — Jira MCP

### Installation
```bash
npm install -g @anthropic-ai/mcp-server-jira
# or
npm install -g mcp-jira
```

### Authentication
1. Create a Jira API token at: `Atlassian Account Settings → Security → API tokens`
2. Store in `.env.local`

### Configuration
```json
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
```

### Use Cases (see jira-workflow.md for full details)

---

## MCP Server 4 — Playwright MCP

### Installation
```bash
npm install -g @executeautomation/playwright-mcp-server
# Install Playwright browsers
npx playwright install chromium
```

### Configuration
```json
{
  "playwright": {
    "type": "stdio",
    "command": "npx",
    "args": ["-y", "@executeautomation/playwright-mcp-server"],
    "env": {
      "PLAYWRIGHT_BASE_URL": "http://localhost:4200"
    }
  }
}
```

### Use Cases (see playwright-mcp.md for full details)

---

## Security Guidelines for MCP

```
1. API tokens belong in .env.local — never in mcp.json or settings.json
2. .env.local must be in .gitignore — verify this before the first commit
3. Use fine-grained GitHub PATs scoped to the minimum required permissions
4. Rotate API tokens every 90 days
5. Never allow filesystem MCP access to: .env*, node_modules/, dist/, .git/
6. Review all MCP tool calls in Copilot Chat before approving — they execute real actions
7. Jira MCP write operations (create/update tickets) require explicit confirmation
8. GitHub MCP PR creation requires explicit confirmation — it's a real PR
```
