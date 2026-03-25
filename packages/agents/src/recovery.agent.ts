import type { CaseAgent } from "./contracts.js";

export const recoveryAgent: CaseAgent = {
  name: "recovery-agent",
  async run(citizenCase, context) {
    const missingRequirements = citizenCase.requirements.filter((requirement) => requirement.status === "missing");
    const recoveryOptions = missingRequirements.map((requirement) => ({
      id: `recovery-${requirement.id}`,
      title: `Resolve missing requirement: ${requirement.title}`,
      description: `Ask the user for alternate evidence or explain how to obtain ${requirement.title.toLowerCase()}.`,
      trigger: `Requirement ${requirement.id} is still missing`
    }));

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
