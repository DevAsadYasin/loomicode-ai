#!/usr/bin/env node
/**
 * test-webhook.js
 *
 * Manually fires a simulated GitHub "pull_request" event against your local
 * n8n webhook — useful for testing without opening a real PR.
 *
 * Usage:
 *   node scripts/test-webhook.js
 *
 * Prerequisites:
 *   - n8n running:  docker compose up -d
 *   - Workflow active in n8n
 *   - Copy the Production Webhook URL from the Github Trigger node and set
 *     N8N_WEBHOOK_URL below (or in your .env)
 *
 * Install deps once:
 *   npm install node-fetch dotenv
 */

require('dotenv').config();

const WEBHOOK_URL =
  process.env.N8N_WEBHOOK_URL
    ? `${process.env.N8N_WEBHOOK_URL}/webhook/loomicode-pr-review`
    : 'http://localhost:5678/webhook/loomicode-pr-review';

const payload = {
  action: 'opened',
  number: 99,
  pull_request: {
    title: '[Test] Manual webhook trigger',
    number: 99,
    state: 'open',
    user: { login: 'test-user' },
    html_url: 'https://github.com/DevAsadYasin/loomicode-ai/pull/99',
    head: { sha: 'abc123' },
  },
  repository: {
    full_name: process.env.GITHUB_REPO_OWNER
      ? `${process.env.GITHUB_REPO_OWNER}/${process.env.GITHUB_REPO_NAME}`
      : 'DevAsadYasin/loomicode-ai',
    name: process.env.GITHUB_REPO_NAME || 'loomicode-ai',
  },
  sender: { login: process.env.GITHUB_REPO_OWNER || 'DevAsadYasin' },
};

async function main() {
  console.log(`Sending test webhook to: ${WEBHOOK_URL}`);

  try {
    const fetch = (await import('node-fetch')).default;

    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Github-Event': 'pull_request' },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    console.log(`Status: ${res.status}`);
    console.log(`Response: ${text}`);

    if (res.ok) {
      console.log('✅ Webhook delivered — check n8n Executions tab');
    } else {
      console.log('❌ Webhook failed — check n8n logs');
    }
  } catch (err) {
    console.error('Error sending webhook:', err.message);
    console.log('Make sure n8n is running: docker compose up -d');
  }
}

main();
