# LoomiCode AI

Autonomous GitHub PR code reviewer powered by **n8n**, **Claude (Anthropic)**, and the **GitHub API**.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Stack](https://img.shields.io/badge/stack-n8n%20%7C%20Claude%20%7C%20GitHub-blue)

## What it does

When a pull request is opened or updated on a monitored repo, LoomiCode AI:

1. Receives the event via GitHub webhook → n8n
2. Fetches the PR file diff from GitHub
3. Sends relevant code changes to Claude for review
4. Posts a structured review comment on the PR

Planned: auto-update README / docs on merge (Workflow 2).

## Project status

| Area | Status |
|------|--------|
| Repo layout & Docker setup | Done |
| n8n running locally (`localhost:5678`) | Done |
| `.env` / API keys configured | **You** — add real keys |
| n8n credentials (GitHub + Claude) | Not started |
| Workflow 1 — PR code review | Not started |
| Workflow 2 — docs generator | Not started |
| ngrok + GitHub webhook | Not started |
| End-to-end PR test | Not started |
| Workflow JSON exports in `n8n/workflows/` | Not started |

## Architecture

```
Developer opens/updates PR on GitHub
        │
        ▼ webhook
┌───────────────────────────────────┐
│  n8n (Docker, port 5678)          │
│  · GitHub trigger                 │
│  · Fetch PR files (GitHub API)    │
│  · Parse diff (Code node)         │
│  · Review (Claude API)            │
│  · Post PR comment (GitHub API)   │
└───────────────────────────────────┘
        │
        ▼
PR receives structured AI review comment
```

## Tech stack

| Tool | Role |
|------|------|
| [n8n](https://n8n.io) | Workflow orchestration & webhooks |
| Claude API (Anthropic) | Code review reasoning |
| GitHub API | PR diffs & comments |
| Docker Compose | Local n8n runtime |

## Project structure

```
loomicode-ai/
├── docker-compose.yml       # Start n8n
├── .env.example             # Copy to .env (not committed)
├── README.md                # Setup & status (this file)
├── n8n/
│   ├── workflows/           # Export workflow JSON here
│   └── credentials-template/
│       └── credentials.example.json
├── prompts/                 # Claude prompt templates (.txt)
└── scripts/                 # Helper scripts (optional)
```

**Not in git** (see `.gitignore`): `.env`, `project.md`, `docs/`, `test-repo/`, n8n volume data.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) (running)
- [Git](https://git-scm.com)
- [ngrok](https://ngrok.com) — required for GitHub webhooks to reach local n8n
- [Anthropic API key](https://console.anthropic.com)
- GitHub [personal access token](https://github.com/settings/tokens) — scopes: `repo`, `workflow`, `write:discussion`

## Local setup

### 1. Clone and configure env

```bash
git clone https://github.com/DevAsadYasin/loomicode-ai.git
cd loomicode-ai
cp .env.example .env
```

Edit `.env` with your real `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`, and repo settings.

### 2. Start n8n

```bash
docker compose up -d
docker compose ps    # STATUS should be "Up"
```

First run may take several minutes while Docker pulls the n8n image.

### 3. Open the dashboard

| | |
|---|---|
| URL | http://localhost:5678 |
| User | `admin` (or `N8N_BASIC_AUTH_USER` from `.env`) |
| Password | value of `N8N_BASIC_AUTH_PASSWORD` in `.env` |

Restart after changing `.env`:

```bash
docker compose down && docker compose up -d
```

### 4. Add credentials in n8n

**Credentials → Add credential**

1. **Header Auth** — name `Claude API`  
   - Header `x-api-key` → your Anthropic key  
   - Header `anthropic-version` → `2023-06-01`

2. **GitHub** — Personal Access Token → your `ghp_` token → Save & test

### 5. Build Workflow 1 (in n8n UI)

Create workflow **LoomiCode - PR Code Review** with:

1. GitHub Trigger — PR `opened` + `synchronize`
2. HTTP Request — GET PR files
3. Code — parse/filter diff
4. HTTP Request — POST `https://api.anthropic.com/v1/messages`
5. Code — format comment
6. HTTP Request — POST issue comment on PR

Save, then toggle **Active**.

After it works, export JSON: workflow menu → Download → save under `n8n/workflows/`.

### 6. Expose n8n for GitHub (ngrok)

```bash
ngrok http 5678
```

Set `N8N_WEBHOOK_URL` in `.env` to the ngrok HTTPS URL, restart n8n, then use the **webhook URL from the GitHub Trigger node** in your test repo’s GitHub webhook (event: Pull requests).

### 7. Test

Create a test repo (e.g. `loomicode-test`), open a PR with sample code changes, and confirm the AI review comment appears within ~30 seconds.

## Environment variables

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Claude API key |
| `GITHUB_TOKEN` | GitHub PAT |
| `GITHUB_REPO_OWNER` | GitHub username for test repo |
| `GITHUB_REPO_NAME` | Test repo name (e.g. `loomicode-test`) |
| `N8N_BASIC_AUTH_ACTIVE` | `true` to protect n8n UI |
| `N8N_BASIC_AUTH_USER` | n8n login username |
| `N8N_BASIC_AUTH_PASSWORD` | n8n login password |
| `N8N_WEBHOOK_URL` | `http://localhost:5678` locally; ngrok URL when testing webhooks |

## Daily commands

```bash
docker compose up -d          # start
docker compose ps             # status
docker compose logs -f n8n    # logs
docker compose down           # stop
```

## Roadmap

- [ ] Workflow 1 — PR code review (active + exported JSON)
- [ ] Workflow 2 — README / docs auto-update
- [ ] Prompt files under `prompts/`
- [ ] Demo screenshot & submission evidence (kept locally, not in repo)

## Author

[DevAsadYasin](https://github.com/DevAsadYasin) — Andela AI Engineering Capstone
