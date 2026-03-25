import type { Requirement } from "@citizen-copilot/shared";
import type { CaseAgent } from "./contracts.js";

const baseRequirements: Requirement[] = [
  {
    id: "req-business-license",
    title: "Business registration application",
    description: "Prepare the core registration application for the business entity.",
    category: "document",
    status: "required",
    citations: [
      {
        sourceId: "policy-business-registration",
        title: "Business registration guidance",
        excerpt: "Application form and basic business details are required."
      }
    ]
  },
  {
    id: "req-id-proof",
    title: "Owner identification",
    description: "Provide valid identification for the business owner.",
    category: "document",
    status: "required",
    citations: [
      {
        sourceId: "policy-identity-check",
        title: "Identity verification checklist",
        excerpt: "Government-issued identification is required for the applicant."
      }
    ]
  },
  {
    id: "req-address-proof",
    title: "Proof of business address",
    description: "Show the operating address for the shop or registered office.",
    category: "document",
    status: "missing",
    citations: [
      {
        sourceId: "policy-premises-evidence",
        title: "Premises evidence requirements",
        excerpt: "A lease, utility bill, or similar address evidence is required."
      }
    ]
  }
];

export const policyAgent: CaseAgent = {
  name: "policy-agent",
  async run(citizenCase, context) {
    return {
      citizenCase: {
        ...citizenCase,
        requirements: baseRequirements,
        pendingActions: [
          ...citizenCase.pendingActions,
          {
            id: "action-upload-address-proof",
            title: "Upload business address proof",
            description: "Address evidence is currently missing and blocks readiness review.",
            kind: "upload",
            status: "pending",
            relatedRequirementIds: ["req-address-proof"]
          }
        ],
        timeline: [
          ...citizenCase.timeline,
          {
            type: "policy.retrieved",
            actor: this.name,
            summary: `Retrieved ${baseRequirements.length} initial requirements`,
            createdAt: context.now()
          }
        ]
      }
    };
  }
};
