import type { CaseAgent } from "./contracts.js";
import { buildRequirements } from "./pipeline.js";

export const policyAgent: CaseAgent = {
  name: "policy-agent",
  async run(citizenCase, context) {
    const requirements = buildRequirements(citizenCase);

    return {
      citizenCase: {
        ...citizenCase,
        requirements,
        timeline: [
          ...citizenCase.timeline,
          {
            type: "policy.retrieved",
            actor: this.name,
            summary: `Retrieved ${requirements.length} requirements for ${citizenCase.profile.businessType ?? "the case"}`,
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
