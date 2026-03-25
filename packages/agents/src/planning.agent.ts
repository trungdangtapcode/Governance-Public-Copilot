import { WorkflowStatus, type ApprovalCheckpoint, type WorkflowPlanStep } from "@citizen-copilot/domain";
import type { CaseAgent } from "./contracts.js";

export const planningAgent: CaseAgent = {
  name: "planning-agent",
  async run(citizenCase, context) {
    const plan: WorkflowPlanStep[] = context.workflow.steps.map((step, index) => ({
      id: step.id,
      stageId: step.stageId,
      title: step.title,
      description: step.description,
      status: index === 0 ? "in_progress" : "pending",
      dependsOn: step.dependsOn,
      approvalRequired: step.approvalRequired ?? false
    }));

    const approvals: ApprovalCheckpoint[] = context.workflow.steps
      .filter((step) => step.approvalRequired)
      .map((step) => ({
        id: `approval-${step.id}`,
        action: step.title,
        status: "pending"
      }));

    return {
      citizenCase: {
        ...citizenCase,
        status: WorkflowStatus.AwaitingDocuments,
        plan,
        approvals,
        pendingActions: [
          ...citizenCase.pendingActions,
          {
            id: "action-review-plan",
            title: "Review generated workflow plan",
            description: "Check the proposed sequence and blockers before moving into document collection.",
            kind: "review",
            status: "ready",
            relatedRequirementIds: citizenCase.requirements.map((requirement) => requirement.id)
          }
        ],
        timeline: [
          ...citizenCase.timeline,
          {
            type: "plan.generated",
            actor: this.name,
            summary: `Generated ${plan.length} workflow steps across ${context.workflow.stages.length} stages`,
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
