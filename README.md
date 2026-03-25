# Citizen Copilot

Citizen Copilot is a goal-driven AI case worker for public-service navigation. This repository now contains a working hackathon MVP with a multi-agent backend, shared case memory, and a demo dashboard served by the API.

## What Is Implemented

- Goal intake for public-service cases
- Shared case memory with requirements, workflow plan, uploaded documents, approvals, feedback, recovery options, and timeline
- Multi-agent pipeline:
  - Intent Agent
  - Policy Agent
  - Planning Agent
  - Verification Agent
  - Recovery Agent
  - Action Agent
- Demo workflow for small business registration / coffee shop setup
- Document verification using document metadata and extracted fields
- Next-best-action generation, blocker tracking, and progress updates
- Demo web UI served directly by the API at `/`

## Architecture

- System shape: modular monolith
- Internal style: hexagonal architecture
- Slice organization: vertical modules
- Agent coordination: orchestrator + shared case file
- Workflow model: explicit workflow asset plus recomputed step state
- Frontend delivery: static dashboard served by the API for zero-dependency demo setup

## Repo Layout

```text
apps/
  api/
    public/                 Demo dashboard
    src/
      modules/cases/
        application/        Use cases and pipeline service
        domain/             Ports
        infrastructure/     Repository adapter
        interface/http/     HTTP routes
packages/
  agents/                   Agent orchestration and pipeline helpers
  domain/                   Core case and workflow models
  shared/                   Shared contracts
  workflows/                Workflow assets
```

## Run It

```bash
pnpm install
pnpm build
node apps/api/dist/index.js
```

Open `http://127.0.0.1:3000`.

For development:

```bash
pnpm dev
```

## Demo Flow

1. Create a case with the default coffee-shop goal.
2. Upload sample documents from the dashboard.
3. Send feedback such as `I do not have proof of address yet`.
4. Watch the timeline, blockers, recovery options, and next-best action update.
5. Approve the final checklist when the required evidence is satisfied.

## Notes

- The policy retrieval, OCR, and external tool layers are currently deterministic in-repo mocks so the demo is stable.
- The architecture is ready for real adapters behind the current ports and agent boundaries.

See [docs/architecture.md](/mnt/mmlab2024nas/vund/.svn/envs/gdgoc/docs/architecture.md) and [docs/roadmap.md](/mnt/mmlab2024nas/vund/.svn/envs/gdgoc/docs/roadmap.md).
