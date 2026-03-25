import type { Identifier } from "@citizen-copilot/shared";

export interface WorkflowStageDefinition {
  id: Identifier;
  title: string;
  objective: string;
}

export interface WorkflowStepDefinition {
  id: Identifier;
  stageId: Identifier;
  title: string;
  description: string;
  dependsOn: Identifier[];
  producesRequirementIds: Identifier[];
  approvalRequired?: boolean;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  heroGoal: string;
  stages: WorkflowStageDefinition[];
  steps: WorkflowStepDefinition[];
}
