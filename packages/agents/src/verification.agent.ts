import type { CaseAgent } from "./contracts.js";

export const verificationAgent: CaseAgent = {
  name: "verification-agent",
  async run(citizenCase, context) {
    return {
      citizenCase: {
        ...citizenCase,
        pendingActions: citizenCase.pendingActions.map((action) =>
          action.kind === "upload"
            ? {
                ...action,
                status: "pending"
              }
            : action
        ),
        timeline: [
          ...citizenCase.timeline,
          {
            type: "verification.pending",
            actor: this.name,
            summary: "Document verification waiting for uploads",
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
