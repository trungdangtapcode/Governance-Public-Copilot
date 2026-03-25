import { buildPendingActions, buildSummary, deriveWorkflowStatus, buildWorkflowPlan } from "./pipeline.js";
import type { CaseAgent } from "./contracts.js";

export const actionAgent: CaseAgent = {
  name: "action-agent",
  async run(citizenCase, context) {
    const plan = buildWorkflowPlan(citizenCase, context.workflow);
    const pendingActions = buildPendingActions({
      ...citizenCase,
      plan
    });
    const summary = buildSummary({
      ...citizenCase,
      plan,
      pendingActions
    });
    const status = deriveWorkflowStatus({
      ...citizenCase,
      plan,
      pendingActions,
      summary
    });

    return {
      citizenCase: {
        ...citizenCase,
        status,
        plan,
        pendingActions,
        summary,
        timeline: [
          ...citizenCase.timeline,
          {
            type: "action.recommended",
            actor: this.name,
            summary: `Next best action: ${summary.nextBestAction}`,
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
