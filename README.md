# Sentinel — Human-in-the-Loop AI Agent Approval Dashboard

A responsive, framework-free UI template (HTML5, CSS3, vanilla JS) for a university UI Template Collection Hackathon.
**This is a frontend demonstration. All data is simulated; no AI model or backend is connected.**

## Overview
An "AI Agent Control Center" where a human reviewer monitors agents, inspects proposed actions and approves or rejects sensitive operations. Sections: Overview, Approval Center, Agents (+ details), Activity Timeline, Execution History.

## What is a Human-in-the-Loop (HITL) AI interface?
A UI pattern where an autonomous system pauses before consequential steps and asks a person to approve, reject or modify them. The human keeps final authority.

## Where it is used
Agent platforms and copilots (sending email, deleting data, changing settings), content moderation, finance and compliance workflows, healthcare decision support, and DevOps change approvals.

## Why it matters
As agents gain permissions to act, oversight, auditability and the ability to stop or undo actions become core product requirements, not extras.

## Design patterns (our own observations)
We did not conduct a formal study. The following sources are listed as starting references; browse them yourself and note what you find:
- https://kombai.com/gallery/web/
- https://dribbble.com/tags/ui
- https://mui.com/material-ui/getting-started/templates/
- https://themeforest.net/category/site-templates

Patterns used in this design: card-based review queues, colour-coded risk badges, confirmation dialogs for risky actions, timelines for auditability, status pills, and a persistent "simulated data" notice.

## Unique features
- Risk-aware confirmation: low-risk approvals go straight through; medium/high-risk approvals and all rejections ask for confirmation.
- Approvals instantly update metrics, agent status, timeline, notifications and statistics.
- Agent pause/enable, per-agent history shortcut, live-ticking metric, reset button, light/dark theme (remembered).
- Accessible: semantic landmarks, native `<dialog>`, focus rings, ARIA on menus, reduced-motion support.

## Technologies
HTML5, CSS3 (custom properties, grid, flexbox), vanilla JavaScript (ES6). No dependencies.

## Structure
```
human-in-the-loop-dashboard/
├── index.html
├── style.css
├── script.js
├── assets/icons/favicon.svg
├── screenshots/        # add your own screenshots here
└── README.md
```

## Run locally
1. Open the folder in VS Code.
2. Install the "Live Server" extension, right-click `index.html` → **Open with Live Server** (or just double-click `index.html`).

## Screenshots
Add your captures to `screenshots/` and link them, e.g. `![Approval Center](screenshots/approvals.png)`.

## Limitations and future work
Mock data only; no persistence beyond theme; no authentication; history is generated; no editing of proposed actions; add i18n, keyboard shortcuts, audit export and a real API.

## Contributing via feature branch and Pull Request
```bash
git checkout main && git pull
git checkout -b feature/hitl-approval-dashboard
git add . && git commit -m "Add human-in-the-loop approval dashboard template"
git push -u origin feature/hitl-approval-dashboard
```
Then open a Pull Request on GitHub from your branch into `main` and wait for review. Never commit directly to `main`.
