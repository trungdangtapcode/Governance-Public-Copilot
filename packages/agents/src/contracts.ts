import type { CitizenCase, WorkflowDefinition } from "@citizen-copilot/domain";

export interface AgentResult {
  citizenCase: CitizenCase;
}

export interface AgentExecutionContext {
  workflow: WorkflowDefinition;
  now(): string;
}

export interface CaseAgent {
  name: string;
  run(citizenCase: CitizenCase, context: AgentExecutionContext): Promise<AgentResult>;
}
