import { inferProfile } from "./pipeline.js";
import type { CaseAgent } from "./contracts.js";

export const intentAgent: CaseAgent = {
  name: "intent-agent",
  async run(citizenCase, context) {
    const profile = inferProfile(citizenCase);

    return {
      citizenCase: {
        ...citizenCase,
        profile,
        timeline: [
          ...citizenCase.timeline,
          {
            type: "intent.analyzed",
            actor: this.name,
            summary: `Goal classified as ${profile.serviceType ?? "public-service workflow"} for ${profile.businessType ?? "the user"}`,
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
