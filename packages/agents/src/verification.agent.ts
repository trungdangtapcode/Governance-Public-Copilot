import { buildRequirements, verifyDocuments } from "./pipeline.js";
import type { CaseAgent } from "./contracts.js";

export const verificationAgent: CaseAgent = {
  name: "verification-agent",
  async run(citizenCase, context) {
    const verifiedDocuments = verifyDocuments(citizenCase.documents, citizenCase.requirements);
    const requirements = buildRequirements({
      ...citizenCase,
      documents: verifiedDocuments
    });

    return {
      citizenCase: {
        ...citizenCase,
        documents: verifiedDocuments,
        requirements,
        timeline: [
          ...citizenCase.timeline,
          {
            type: "verification.completed",
            actor: this.name,
            summary: `Verified ${verifiedDocuments.length} uploaded document(s) against ${requirements.length} requirements`,
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
