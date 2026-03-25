import { buildRecoveryOptions } from "./pipeline.js";
import type { CaseAgent } from "./contracts.js";

export const recoveryAgent: CaseAgent = {
  name: "recovery-agent",
  async run(citizenCase, context) {
    const recoveryOptions = buildRecoveryOptions(citizenCase);

    return {
      citizenCase: {
        ...citizenCase,
        recoveryOptions,
        timeline: [
          ...citizenCase.timeline,
          {
            type: "recovery.prepared",
            actor: this.name,
            summary: `Prepared ${recoveryOptions.length} recovery path(s) for missing requirements`,
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
