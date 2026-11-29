# Chatbot Response Review

**How do you resolve a split decision on an AI response?**

[![Open live demo](https://img.shields.io/badge/Open-live%20demo-1E624C?style=for-the-badge)](https://meylis-durdyyev.github.io/Chatbot-Response-Review/)
[![Build and publish](https://github.com/meylis-durdyyev/Chatbot-Response-Review/actions/workflows/verify.yml/badge.svg)](https://github.com/meylis-durdyyev/Chatbot-Response-Review/actions/workflows/verify.yml)

A React and TypeScript workbench for comparing chatbot responses and resolving reviewer disagreements.

## Try it in 60 seconds

[Launch the browser demo](https://meylis-durdyyev.github.io/Chatbot-Response-Review/).

1. Select **Disputed** to see cases where two fictional reviewers voted differently.
2. Compare the responses with the reference policy and record a final decision with an explanation.
3. Switch to **Reviewed** to inspect saved decisions, or use **Download decisions** to export them with the original votes.

Reviews are stored in the browser. The examples are bundled with the demo.

## Run locally

Use Node 24 and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```
