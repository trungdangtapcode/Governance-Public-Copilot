# Citizen Copilot

Citizen Copilot is a goal-driven AI case worker for public-service navigation. The scaffold in this repository translates the proposal into a project baseline with explicit architecture, module boundaries, workflow assets, and agent contracts.

## Step 1: Choose The System Shape

Start as a modular monolith in a TypeScript workspace.

Why:

- The product is still learning its real boundaries.
- Workflow correctness matters more than early scale.
- We can move quickly without introducing distributed-system overhead.

## Step 2: Pick The Architectural Patterns

- Architecture: modular monolith
- Internal style: hexagonal architecture
- Organization: vertical slices by bounded context
- Agent coordination: orchestrator + handoff pipeline
- Workflow engine: explicit state machine with recovery branches
- Shared state: blackboard-style case file

## Step 3: Define The Bounded Contexts

- `apps/api`: transport and composition root
- `packages/domain`: core case model and workflow abstractions
- `packages/agents`: specialized agents and orchestration contracts
- `packages/workflows`: product-owned workflow definitions
- `packages/shared`: cross-cutting contracts such as requirements, citations, actions, and trace events

Inside `apps/api`, each module should follow:

```text
modules/<slice>/
  application/      use cases
  domain/           ports and domain-facing contracts
  infrastructure/   adapters
  interface/http/   route handlers and request mapping
```

## Step 4: Adopt The Core Principles

- Keep the case file as the source of truth, not chat history.
- Make workflow progression explicit and inspectable.
- Put all LLM, OCR, browser, and MCP integrations behind ports.
- Require citations for requirements and approval for high-risk actions.
- Separate facts, pending actions, and recovery options in the shared state.

## Step 5: Build In This Order

1. Finish the hero workflow for small business registration.
2. Add policy retrieval adapters and requirement normalization.
3. Add document intake, extraction, and verification adapters.
4. Add approval checkpoints and user timeline APIs.
5. Add eval fixtures for requirement accuracy and recovery handling.

See [docs/architecture.md](/mnt/mmlab2024nas/vund/.svn/envs/gdgoc/docs/architecture.md) and [docs/roadmap.md](/mnt/mmlab2024nas/vund/.svn/envs/gdgoc/docs/roadmap.md).
