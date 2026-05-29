# LoomiCode AI

Autonomous GitHub PR code reviewer powered by **n8n**, **Claude (Anthropic)**, and the **GitHub API**.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Stack](https://img.shields.io/badge/stack-n8n%20%7C%20Claude%20%7C%20GitHub-blue)
![n8n](https://img.shields.io/badge/n8n-2.21.7-orange)

## What it does

When a pull request is opened or updated on a monitored GitHub repository, LoomiCode AI automatically:

1. Receives the PR event via GitHub webhook → n8n
2. Fetches all changed files and diffs from the GitHub API
3. Filters to code files only (`.js`, `.ts`, `.py`, `.go`, etc.)
4. Sends the diff to Claude for deep code analysis
5. Posts a structured review comment directly on the PR — within 30 seconds

No human needs to trigger it. It runs continuously as long as n8n is active.

## Live Demo

> Workflow 1 (PR Code Review) is live and tested end-to-end.

**Demo video / recording:** [Watch on Loom](https://www.loom.com/share/dfd5b0080ead4e48a3277589c4336398)

**Live PR example:** _<!-- TODO: paste GitHub PR URL that shows the AI review comment -->_

Any pull request on this repo that touches a code file will automatically receive a structured AI review comment within ~30 seconds:

```
## 🤖 LoomiCode AI Review

### 🔴 Critical Issues
SQL injection vulnerability in /users endpoint — user input concatenated
directly into query string. Use parameterised queries.

### 🟡 Warnings
- Unhandled promise rejection in DELETE /user/:id — missing try/catch.
- Error stack trace exposed to client in /admin/config.

### ✅ What's Good
Route handlers are cleanly separated and the overall structure is readable.

### 💡 Suggestions
- Replace callback-based getUserOrders with async/await for clarity.
- Extract magic numbers (0.9, 0.8, 0.95) into named discount constants.

---
*Reviewed by LoomiCode AI*
```

## Architecture

```
Developer opens / updates a PR on GitHub
        │
        ▼  webhook (X-Hub-Signature-256 verified)
┌─────────────────────────────────────────────┐
│  n8n  (self-hosted, Docker, port 5678)      │
│                                             │
│  1. Github Trigger                          │
│     └─ receives pull_request event          │
│  2. Get PR Files  (GitHub API)              │
│     └─ GET /repos/:owner/:repo/pulls/:n/files│
│  3. Parse Diff  (Code node)                 │
│     └─ filter code files, build patch text  │
│  4. Claude Review  (Anthropic)              │
│     └─ POST /v1/messages → review markdown  │
│  5. Format Comment  (Code node)             │
│     └─ extract text, attach PR metadata     │
│  6. Post PR Comment  (GitHub API)           │
│     └─ POST /repos/:owner/:repo/issues/:n/comments│
└─────────────────────────────────────────────┘
        │
        ▼
PR receives structured AI review comment
```

## Tech stack

| Tool | Version | Role |
|------|---------|------|
| [n8n](https://n8n.io) | 2.21.7 | Workflow orchestration & webhooks |
| [Claude](https://anthropic.com) (Anthropic) | claude-sonnet-4 | Code review reasoning |
| [GitHub API](https://docs.github.com/en/rest) | REST v3 | PR diffs & comment posting |
| [Docker Compose](https://docs.docker.com/compose/) | v2 | Local n8n runtime |
| [ngrok](https://ngrok.com) | 3.x | Expose local n8n to GitHub |

## Project structure

```
loomicode-ai/
├── docker-compose.yml                  # Spin up n8n locally
├── .env.example                        # Environment variable template (copy → .env)
├── README.md                           # This file
├── n8n/
│   ├── workflows/
│   │   └── LoomiCode_PR_Review.json    # Final working workflow — import directly into n8n
│   └── credentials-template/
│       └── credentials.example.json   # Shows credential shape (no secrets)
├── prompts/
│   ├── code_review.txt                 # Claude prompt for PR code review
│   ├── docs_update.txt                 # Claude prompt for README auto-update (Workflow 2)
│   └── summarize_large_diff.txt        # Prompt for large/complex diffs
└── scripts/
    ├── demo-app.js                     # Demo Express app with intentional issues (triggers a rich review)
    └── test-webhook.js                 # Manually fire a test webhook event
```

**Not in git:** `.env`, `project.md`, `docs/`, `test-repo/`, n8n volume data.

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Docker Desktop | Latest | [docker.com](https://www.docker.com/products/docker-desktop) |
| Git | Any | [git-scm.com](https://git-scm.com) |
| ngrok | 3.x | [ngrok.com](https://ngrok.com) |
| Node.js | 18+ | [nodejs.org](https://nodejs.org) (for test script) |
| Anthropic API key | — | [console.anthropic.com](https://console.anthropic.com) |
| GitHub PAT | — | [github.com/settings/tokens](https://github.com/settings/tokens) — scopes: `repo`, `workflow`, `write:discussion` |

## Local setup

### Step 1 — Clone and configure

```bash
git clone https://github.com/DevAsadYasin/loomicode-ai.git
cd loomicode-ai
cp .env.example .env
```

Edit `.env`:

```env
ANTHROPIC_API_KEY=sk-ant-...        # from console.anthropic.com
GITHUB_TOKEN=ghp_...                # your GitHub PAT
GITHUB_REPO_OWNER=your-username
GITHUB_REPO_NAME=your-repo
N8N_BASIC_AUTH_ACTIVE=false         # keep false when using ngrok
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=changeme123
N8N_WEBHOOK_URL=http://localhost:5678   # update to ngrok URL after step 3
```

### Step 2 — Start n8n

```bash
docker compose up -d
docker compose ps       # STATUS column should show "Up"
```

First run pulls the n8n image (~300 MB). Subsequent starts take ~5 seconds.

Open the dashboard: **http://localhost:5678**

### Step 3 — Expose n8n for GitHub webhooks (ngrok)

GitHub must reach your local n8n. In a second terminal:

```bash
ngrok http 5678
```

Copy the HTTPS URL (e.g. `https://e897-xxx.ngrok-free.app`).

Update `.env`:

```env
N8N_WEBHOOK_URL=https://e897-xxx.ngrok-free.app
```

Restart n8n to pick up the new URL:

```bash
docker compose down && docker compose up -d
```

> Every time you restart ngrok the subdomain changes (free plan). Update `.env`, restart n8n, deactivate → reactivate the workflow, and update the GitHub webhook URL.

### Step 4 — Add credentials in n8n

Open **http://localhost:5678 → Credentials → Add credential**

**Anthropic:**

1. Search **Anthropic**
2. Paste your `ANTHROPIC_API_KEY`
3. Save → name it `Anthropic account`

**GitHub:**

1. Search **GitHub API**
2. Auth type: **Personal Access Token**
3. Paste your `ghp_` token
4. Save & Test → name it `GitHub account`

### Step 5 — Import the workflow

1. In n8n: **Workflows → Import from File**
2. Select `n8n/workflows/LoomiCode_PR_Review.json`
3. Open each node and attach credentials:
   - **Github Trigger** → GitHub account
   - **Get PR Files** → GitHub account
   - **Claude Review** → Anthropic account
   - **Post PR Comment** → GitHub account
4. In the **Github Trigger** node:
   - Owner: `your-github-username`
   - Repository: `your-repo-name`
   - Events: **Pull request** → opened, synchronize
5. **Save** → toggle **Active** (top right)

Copy the **Production Webhook URL** from the Github Trigger node — you need it in Step 6.

> If importing fails, build manually — see [Workflow node reference](#workflow-node-reference) below.

### Step 6 — Configure GitHub webhook

In the GitHub repo you want to monitor:

**Settings → Webhooks → Add webhook**

| Field | Value |
|-------|-------|
| Payload URL | Production URL from n8n Github Trigger node |
| Content type | `application/json` |
| Events | Pull requests |
| Active | ✅ |

Click **Add webhook**. GitHub fires a ping — your n8n should respond **200 OK**.

### Step 7 — Test end-to-end

Create a branch, add or edit a `.js` / `.py` / `.ts` file, push, and open a Pull Request.

Within 30 seconds you should see a **LoomiCode AI Review** comment on the PR.

To test without a real PR:

```bash
node scripts/test-webhook.js
```

---

## Workflow node reference

Build manually in n8n if import fails:

### Node 1 — Github Trigger

| Field | Value |
|-------|-------|
| Credential | GitHub account |
| Events | Pull request → opened, synchronize |
| Owner | `DevAsadYasin` |
| Repository | target repo name |

### Node 2 — Get PR Files (HTTP Request)

| Field | Value |
|-------|-------|
| Method | GET |
| URL | `https://api.github.com/repos/{{ $('Github Trigger').item.json.body.repository.full_name }}/pulls/{{ $('Github Trigger').item.json.body.number }}/files` |
| Credential | GitHub account |
| Header — Accept | `application/vnd.github.v3+json` |

### Node 3 — Parse Diff (Code)

Filters the file list to code extensions, builds the diff text, and extracts PR metadata from the trigger payload. See `prompts/code_review.txt` for the template variables used downstream.

```javascript
const trigger = $('Github Trigger').first().json;
const root = trigger.body;
const pr = root.pull_request || {};
const repo = root.repository || {};

const prNumber = root.number;
const prTitle = pr.title || 'PR';
const prAuthor = pr.user?.login || 'unknown';
const repoFullName = repo.full_name;

const inputItems = $input.all();
let fileList = inputItems.length > 1
  ? inputItems.map((i) => i.json)
  : Array.isArray(inputItems[0]?.json)
    ? inputItems[0].json
    : inputItems[0]?.json?.filename
      ? [inputItems[0].json]
      : [];

const ignoredPaths = ['node_modules', 'dist/', 'build/', '.lock', 'package-lock'];
const codeExtensions = ['.js', '.ts', '.jsx', '.tsx', '.py', '.go', '.java', '.rb', '.php'];

const codeFiles = fileList.filter((f) => {
  const fn = f.filename || '';
  return !ignoredPaths.some((p) => fn.includes(p)) &&
    codeExtensions.some((ext) => fn.endsWith(ext));
});

let diffContent = '';
let totalAdditions = 0;
let totalDeletions = 0;

for (const f of codeFiles) {
  totalAdditions += f.additions || 0;
  totalDeletions += f.deletions || 0;
  diffContent += `\n### File: ${f.filename}\nStatus: ${f.status} | +${f.additions || 0} -${f.deletions || 0}\n`;
  if (f.patch) {
    const patch = f.patch.length > 3000 ? f.patch.substring(0, 3000) + '\n...[truncated]' : f.patch;
    diffContent += '```diff\n' + patch + '\n```\n';
  }
}

return [{ json: { prNumber, prTitle, prAuthor, repoFullName, filesChanged: codeFiles.length, totalAdditions, totalDeletions, diffContent: diffContent.trim() || 'No code file changes detected.', rawFiles: codeFiles.map((f) => f.filename) } }];
```

### Node 4 — Claude Review (Anthropic)

| Field | Value |
|-------|-------|
| Credential | Anthropic account |
| Resource | Text Actions |
| Operation | Message a Model |
| Model | `claude-sonnet-4-20250514` |
| Max Tokens | `1500` |
| Prompt | See `prompts/code_review.txt` with `{{ $json.prTitle }}`, `{{ $json.diffContent }}`, etc. |

### Node 5 — Format Comment (Code)

```javascript
const claudeResponse = $input.first().json;
const reviewText = claudeResponse.content[0].text;
const trigger = $('Github Trigger').first().json;
const root = trigger.body;

return [{ json: {
  comment_body: reviewText,
  prNumber: root.number,
  repoFullName: root.repository.full_name,
} }];
```

### Node 6 — Post PR Comment (HTTP Request)

| Field | Value |
|-------|-------|
| Method | POST |
| URL | `https://api.github.com/repos/{{ $json.repoFullName }}/issues/{{ $json.prNumber }}/comments` |
| Credential | GitHub account |
| Header — Accept | `application/vnd.github.v3+json` |
| Header — Content-Type | `application/json` |
| Body | `={{ JSON.stringify({ body: $json.comment_body }) }}` |

---

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Claude API key |
| `GITHUB_TOKEN` | Yes | GitHub PAT (scopes: `repo`, `workflow`, `write:discussion`) |
| `GITHUB_REPO_OWNER` | Reference | Your GitHub username |
| `GITHUB_REPO_NAME` | Reference | Repo being monitored |
| `N8N_BASIC_AUTH_ACTIVE` | Yes | `false` when using ngrok; `true` for non-webhook access |
| `N8N_BASIC_AUTH_USER` | Yes | n8n dashboard login |
| `N8N_BASIC_AUTH_PASSWORD` | Yes | n8n dashboard password |
| `N8N_WEBHOOK_URL` | Yes | ngrok HTTPS base URL (no trailing slash or path) |

## Daily commands

```bash
docker compose up -d              # start n8n in background
docker compose ps                 # check container status
docker compose logs -f n8n        # tail logs
docker compose down               # stop n8n
docker compose down && docker compose up -d   # restart (after .env changes)
```

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Webhook 404 "not registered" | Workflow not Active | Toggle Active in n8n |
| Webhook 401 Unauthorized | Signature mismatch | Deactivate → Activate workflow (re-registers secret) |
| `ERR_NGROK_3200` | Old ngrok URL in GitHub | Update GitHub webhook URL |
| `X-Forwarded-For` error in logs | Trust proxy not set | Already fixed: `N8N_PROXY_HOPS=1` in docker-compose |
| `access to env vars denied` | Env access blocked | Already fixed: `N8N_BLOCK_ENV_ACCESS_IN_NODE=false` |
| Claude API 401 | Bad/missing key | Re-save Anthropic credential; check billing |
| Post comment 422 | Body not JSON | Use `={{ JSON.stringify({ body: $json.comment_body }) }}` |
| `filesChanged: 0` | No code files in PR | Add a `.js`/`.py` file to the PR |

## Project status

| Area | Status |
|------|--------|
| Repo layout & Docker setup | Done |
| n8n running locally (`localhost:5678`) | Done |
| ngrok + GitHub webhook | Done |
| n8n credentials (GitHub + Anthropic) | Done |
| Workflow 1 — PR code review | Done — tested end-to-end |
| Prompt templates | Done |
| Test script (`scripts/test-webhook.js`) | Done |
| Demo file (`scripts/demo-app.js`) | Done — triggers a rich multi-category review |
| Workflow JSON export (`n8n/workflows/`) | Done |
| Demo recording / URL | TODO — record and add link above |
| Workflow 2 — docs auto-update | Planned |

## Roadmap

- [x] Workflow 1 — automated PR code review
- [x] Export workflow JSON → `n8n/workflows/LoomiCode_PR_Review.json`
- [x] Demo app file with intentional issues
- [ ] Record demo and add URL to README
- [ ] Workflow 2 — auto-update README on merge

## Author

[DevAsadYasin](https://github.com/DevAsadYasin) — Andela AI Engineering Capstone
