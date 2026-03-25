import { buildApprovals, buildWorkflowPlan } from "./pipeline.js";
import type { CaseAgent } from "./contracts.js";

export const planningAgent: CaseAgent = {
  name: "planning-agent",
  async run(citizenCase, context) {
    const plan = buildWorkflowPlan(citizenCase, context.workflow);
    const approvals = buildApprovals(citizenCase, context.workflow);

    return {
      citizenCase: {
        ...citizenCase,
        plan,
        approvals,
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
