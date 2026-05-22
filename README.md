# LoomiCode AI 🤖

> Autonomous GitHub PR code reviewer and documentation updater — powered by n8n + Claude API (Anthropic)

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Stack](https://img.shields.io/badge/stack-n8n%20%7C%20Claude%20API%20%7C%20GitHub%20API-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 📌 Table of Contents

- [What It Does](#-what-it-does)
- [Why It Exists](#-why-it-exists)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Local Setup](#-local-setup)
- [Environment Variables](#-environment-variables)
- [Workflows](#-workflows)
- [Prompt Engineering](#-prompt-engineering)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [Author](#-author)

---

## 🧠 What It Does

LoomiCode AI intercepts GitHub Pull Requests the moment they are opened or updated and autonomously:

- Analyzes code diffs for **logic errors, security vulnerabilities, and bad practices**
- Posts a **structured, actionable review comment** directly on the PR within seconds
- **Auto-generates or updates README and technical documentation** based on what changed in the code
- Logs every review with metadata for tracking cost, quality, and time saved

No human needs to trigger it. It runs 24/7 as long as n8n is active.

---

## 🎯 Why It Exists

Engineering teams lose thousands of hours every year on the repetitive first-pass of code reviews — checking for obvious bugs, missing error handling, SQL injection risks, hardcoded secrets, or documentation that hasn't been updated in months.

LoomiCode AI handles that first pass automatically so senior developers only spend time on what actually requires human judgment: architecture decisions, business logic debates, and edge cases that need context.

**Target outcomes:**
- ✅ 40% reduction in initial PR review time
- ✅ 100% documentation coverage maintained on every merged PR
- ✅ Zero stale README files across monitored repositories

---

## 🏗️ Architecture
┌─────────────────────────────────────────┐
│         Developer opens a PR            │
│         on GitHub                       │
└────────────────┬────────────────────────┘
│ Webhook Event
▼
┌─────────────────────────────────────────┐
│     n8n (self-hosted via Docker)        │
│                                         │
│  1. Receive GitHub webhook              │
│  2. Fetch PR diff via GitHub API        │
│  3. Parse & filter code files           │
│  4. Send diff to Claude API             │
│  5. Format structured review            │
│  6. Post comment back to GitHub PR      │
│  7. Fetch current README                │
│  8. Ask Claude to update docs           │
│  9. Commit updated README to branch     │
└─────────────────────────────────────────┘
│
▼
┌─────────────────────────────────────────┐
│   GitHub PR receives:                   │
│   - Structured AI review comment        │
│   - Updated README commit (if needed)   │
└─────────────────────────────────────────┘

---

## 🛠️ Tech Stack

| Tool | Version | Role |
|------|---------|------|
| **n8n** | Latest | Workflow orchestration, webhook handling, node logic |
| **Claude API** | claude-opus-4-6 | Deep code reasoning and security analysis |
| **Claude API** | claude-sonnet-4-6 | Fast documentation generation |
| **GitHub API** | REST v3 | Fetch PR diffs, post comments, commit files |
| **Docker** | Latest | Run n8n locally and in production |
| **JavaScript** | ES2020 | Custom transformation logic in n8n Code nodes |

---

## 📁 Project Structure
loomicode-ai/
│
├── docker-compose.yml              # Spins up n8n locally
├── .env.example                    # Environment variable template
├── .gitignore                      # Protects secrets and local data
├── README.md                       # You are here
│
├── n8n/
│   ├── workflows/
│   │   ├── PR_Code_Review.json     # Workflow 1: Code review on PR open
│   │   └── Docs_Generator.json    # Workflow 2: README auto-update
│   └── credentials-template/
│       └── credentials.example.json
│
├── prompts/
│   ├── code_review.txt             # Claude prompt for code analysis
│   ├── docs_update.txt             # Claude prompt for README generation
│   └── summarize_large_diff.txt   # Prompt for large PRs
│
├── docs/
│   ├── LOCAL_SETUP.md              # Detailed local setup walkthrough
│   ├── ARCHITECTURE.md             # Deep dive into workflow design
│   └── screenshots/               # Demo screenshots for submission
│
└── scripts/
└── test-webhook.js             # Script to manually trigger a test event

---

## 🚀 Local Setup

### Prerequisites

Make sure you have these installed:

- [Docker Desktop](https://www.docker.com/products/docker-desktop) — running
- [Git](https://git-scm.com)
- [ngrok](https://ngrok.com) — for exposing local n8n to GitHub webhooks
- GitHub Personal Access Token (scopes: `repo`, `workflow`)
- Anthropic API Key from [console.anthropic.com](https://console.anthropic.com)

---

### 1. Clone the Repository

```bash
git clone https://github.com/DevAsadYasin/loomicode-ai
cd loomicode-ai
```

---

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Open `.env` and fill in your real values:
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxx
GITHUB_TOKEN=ghp_xxxxxxxxxx
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=changeme123

> ⚠️ Never commit your `.env` file. It is already in `.gitignore`.

---

### 3. Start n8n with Docker

```bash
docker compose up -d
```

Check it is running:

```bash
docker compose ps
```

---

### 4. Open n8n Dashboard
URL:       http://localhost:5678
Username:  admin
Password:  changeme123

---

### 5. Import the Workflows

1. In n8n, go to **Workflows → Import from File**
2. Import `n8n/workflows/PR_Code_Review.json`
3. Import `n8n/workflows/Docs_Generator.json`
4. Add your credentials (GitHub token + Claude API key) inside each workflow
5. Toggle each workflow to **Active**

---

### 6. Expose n8n to the Internet with ngrok

GitHub needs a public URL to send webhook events to your local n8n.

```bash
ngrok http 5678
```

Copy the HTTPS URL ngrok gives you (e.g. `https://abc123.ngrok-free.app`)

### 7. Configure GitHub Webhook

In the GitHub repository you want to monitor:

1. Go to **Settings → Webhooks → Add webhook**
2. Fill in:
Payload URL:   https://YOUR_NGROK_URL/webhook/loomicode-pr-review
Content type:  application/json
Events:        Pull requests (opened, synchronize)
Active:        ✅
3. Click **Add webhook**

### 8. Test It

Create a new branch, make a code change, and open a Pull Request. Within 15–30 seconds you should see a review comment posted by LoomiCode AI on your PR. ✅

## 🔐 Environment Variables

| Variable | Description | Where to Get It |
|----------|-------------|-----------------|
| `ANTHROPIC_API_KEY` | Claude API authentication | [console.anthropic.com](https://console.anthropic.com) |
| `GITHUB_TOKEN` | GitHub REST API access | GitHub → Settings → Developer Settings → PAT |
| `N8N_BASIC_AUTH_USER` | n8n dashboard username | Set yourself |
| `N8N_BASIC_AUTH_PASSWORD` | n8n dashboard password | Set yourself |
| `N8N_WEBHOOK_URL` | Public URL for webhooks | Your ngrok URL |

# loomicode-ai
