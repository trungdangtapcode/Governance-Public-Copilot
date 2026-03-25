import type { CaseAgent } from "./contracts.js";

export const intentAgent: CaseAgent = {
  name: "intent-agent",
  async run(citizenCase, context) {
    return {
      citizenCase: {
        ...citizenCase,
        pendingActions: [
          ...citizenCase.pendingActions,
          {
            id: "action-confirm-profile",
            title: "Confirm business profile",
            description: "Verify the business type, location, and owner details before retrieval expands requirements.",
            kind: "clarification",
            status: "ready",
            relatedRequirementIds: []
          }
        ],
        timeline: [
          ...citizenCase.timeline,
          {
            type: "intent.analyzed",
            actor: this.name,
            summary: `Goal normalized for workflow ${context.workflow.id}: ${citizenCase.profile.goal}`,
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
