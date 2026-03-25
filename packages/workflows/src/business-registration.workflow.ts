import type { WorkflowDefinition } from "@citizen-copilot/domain";

export const businessRegistrationWorkflow: WorkflowDefinition = {
  id: "business-registration",
  name: "Small Business Registration",
  description: "Guides a first-time entrepreneur through registration and permit readiness.",
  heroGoal: "Open a small coffee shop",
  stages: [
    {
      id: "stage-intake",
      title: "Intake",
      objective: "Understand the business goal and collect the entrepreneur profile."
    },
    {
      id: "stage-readiness",
      title: "Readiness",
      objective: "Gather required evidence and confirm the application package is complete."
    },
    {
      id: "stage-submission",
      title: "Submission",
      objective: "Submit after a human approval checkpoint."
    }
  ],
  steps: [
    {
      id: "step-profile",
      stageId: "stage-intake",
      title: "Clarify business profile",
      description: "Capture the business type, location, and operator details that shape requirements.",
      dependsOn: [],
      producesRequirementIds: []
    },
    {
      id: "step-documents",
      stageId: "stage-readiness",
      title: "Collect required documents",
      description: "Gather identification, proof of address, and the business registration application.",
      dependsOn: ["step-profile"],
      producesRequirementIds: ["req-business-license", "req-id-proof", "req-address-proof"]
    },
    {
      id: "step-review",
      stageId: "stage-readiness",
      title: "Review package readiness",
      description: "Check that the uploaded evidence covers each requirement before submission.",
      dependsOn: ["step-documents"],
      producesRequirementIds: []
    },
    {
      id: "step-submit",
      stageId: "stage-submission",
      title: "Submit registration package",
      description: "Proceed with the filing once the user approves the recommended action.",
      dependsOn: ["step-review"],
      producesRequirementIds: [],
      approvalRequired: true
    }
  ]
};
