# Architecture

## 1. System Shape

Citizen Copilot should begin as a modular monolith.

Why:

- The hard problem is trustworthy workflow execution, not service-to-service scale.
- The product boundaries are still emerging.
- The hackathon version needs fast iteration and low operational drag.

The monolith should still be internally modular so extraction later is mechanical rather than conceptual.

## 2. Primary Architectural Decisions

- Use TypeScript in a workspace monorepo.
- Model the system around bounded contexts, not generic technical layers.
- Apply hexagonal architecture inside each slice.
- Keep workflow definitions as explicit product assets.
- Coordinate agents through a shared case file plus an orchestrator.

## 3. Bounded Contexts

### Case Management

Owns the durable case file:

- user goal
- locale and business profile
- selected workflow
- current status
- approvals
- pending actions
- trace timeline

### Policy Intelligence

Owns source retrieval and requirement normalization:

- policy sources
- requirement extraction
- citations
- confidence and freshness metadata

### Workflow Planning

Owns the deterministic process structure:

- workflow stages
- step graph
- dependencies
- blockers
- next-best actions

### Document Intelligence

Owns uploaded-document interpretation:

- document metadata
- extracted fields
- completeness issues
- requirement matching

### Recovery

Owns alternate paths when the happy path fails:

- missing-document playbooks
- rejection handling
- alternate evidence suggestions

### Agent Orchestration

Owns the handoff pipeline:

- intent analysis
- policy retrieval
- workflow planning
- verification
- recovery preparation

## 4. Module Structure

Inside `apps/api`, organize each slice like this:

```text
modules/<slice>/
  application/      use cases
  domain/           ports and business-facing contracts
  infrastructure/   adapters such as repositories and provider clients
  interface/http/   route handlers and transport mapping
```

The current `cases` slice is the reference pattern for future modules.

## 5. Shared State Pattern

Use a blackboard-style shared case file, but keep it explicit and typed.

Each case should contain:

- `profile`
- `workflowId`
- `status`
- `requirements`
- `plan`
- `documents`
- `approvals`
- `pendingActions`
- `recoveryOptions`
- `timeline`

This is the source of truth. Chat history is not.

## 6. Agent Pattern

Agents are specialists, not independent system owners.

Use a central orchestrator:

1. Load the current case file.
2. Pass the workflow definition and case snapshot to the next agent.
3. Require structured output.
4. Validate the result against domain contracts.
5. Persist the updated case file.
6. Record a trace event.
7. Insert a human approval checkpoint when required.

Current agent responsibilities:

- Intent Agent: normalize goal and identify missing context
- Policy Agent: attach requirements and citations
- Planning Agent: derive the plan from the workflow asset
- Verification Agent: manage evidence readiness
- Recovery Agent: prepare fallback paths for blockers

## 7. Workflow Pattern

Use explicit workflow definitions with:

- stages for product-level visibility
- steps for deterministic execution
- dependencies for ordering
- approval flags for risky actions
- recovery hooks for broken paths

This should evolve into a state-machine runtime, not ad hoc prompt chains.

## 8. Infra Direction

Recommended first production choices:

- API runtime: Node.js + TypeScript
- Durable store: PostgreSQL
- Queue/cache: Redis when background work appears
- Upload storage: S3-compatible blob storage
- Retrieval: Postgres with pgvector first, external vector DB later if needed
- OCR and parsing: provider adapters behind ports
- MCP and browser tools: external adapters, never direct inline calls from routes

## 9. Principles

- Explicit state over hidden prompt memory
- Typed contracts over stringly payloads
- Facts and citations before recommendations
- Approval before high-impact action
- Thin transport layer, rich application layer
- Replaceable infrastructure and provider integrations
