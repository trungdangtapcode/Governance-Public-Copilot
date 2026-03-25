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
      id: "stage-registration",
      title: "Registration",
      objective: "Prepare the official registration package and ready it for filing."
    },
    {
      id: "stage-compliance",
      title: "Compliance",
      objective: "Handle sector permits and tax/account setup."
    },
    {
      id: "stage-completion",
      title: "Completion",
      objective: "Confirm all required tasks are complete and the final action is approved."
    }
  ],
  steps: [
    {
      id: "step-confirm-business-type",
      stageId: "stage-intake",
      title: "Confirm business type",
      description: "Capture the business type, location, and operator details that shape requirements.",
      dependsOn: [],
      producesRequirementIds: []
    },
    {
      id: "step-prepare-documents",
      stageId: "stage-readiness",
      title: "Prepare ID and address documents",
      description: "Gather identification, proof of address, and the business registration application.",
      dependsOn: ["step-confirm-business-type"],
      producesRequirementIds: ["req-business-license", "req-id-proof", "req-address-proof"]
    },
    {
      id: "step-register-business",
      stageId: "stage-registration",
      title: "Register the business",
      description: "Review the core package and prepare the filing action for human approval.",
      dependsOn: ["step-prepare-documents"],
      producesRequirementIds: []
    },
    {
      id: "step-food-permit",
      stageId: "stage-compliance",
      title: "Apply for food permit",
      description: "Prepare the food-safety application and related sector compliance evidence.",
      dependsOn: ["step-register-business"],
      producesRequirementIds: ["req-food-permit"]
    },
    {
      id: "step-tax-setup",
      stageId: "stage-compliance",
      title: "Set up tax and account registration",
      description: "Prepare tax registration while the business registration package is being completed.",
      dependsOn: ["step-register-business"],
      producesRequirementIds: ["req-tax-registration"]
    },
    {
      id: "step-final-checklist",
      stageId: "stage-completion",
      title: "Complete final checklist",
      description: "Confirm all required actions are ready and approve the final filing action.",
      dependsOn: ["step-food-permit", "step-tax-setup"],
      producesRequirementIds: [],
      approvalRequired: true
    }
  ]
};
