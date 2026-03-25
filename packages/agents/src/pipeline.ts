import {
  WorkflowStatus,
  type ApprovalCheckpoint,
  type CaseSummary,
  type CitizenCase,
  type WorkflowPlanStep
} from "@citizen-copilot/domain";
import type { PendingAction, RecoveryOption, Requirement } from "@citizen-copilot/shared";

function normalize(value: string | undefined) {
  return (value ?? "").trim().toLowerCase();
}

function hasValue(value: string | undefined) {
  return normalize(value).length > 0;
}

function hasRequiredFields(document: CitizenCase["documents"][number], requirement: Requirement) {
  return (requirement.requiredFields ?? []).every((field) => hasValue(document.extractedFields[field]));
}

export function inferProfile(citizenCase: CitizenCase): CitizenCase["profile"] {
  const goal = normalize(citizenCase.profile.goal);
  const feedbackText = citizenCase.feedbackHistory.map((entry) => normalize(entry.message)).join(" ");
  const locationMatch = citizenCase.profile.goal.match(/in ([a-z0-9 ,'-]+)/i);

  let businessType = "small business";
  let serviceType = "business registration";

  if (goal.includes("coffee") || goal.includes("cafe")) {
    businessType = "coffee shop";
    serviceType = "food and beverage business registration";
  } else if (goal.includes("restaurant")) {
    businessType = "restaurant";
    serviceType = "food service business registration";
  }

  return {
    ...citizenCase.profile,
    businessType,
    serviceType,
    location: citizenCase.profile.location ?? locationMatch?.[1]?.trim() ?? (feedbackText.includes("district") ? "district-level location to confirm" : undefined)
  };
}

function requirementBlueprints(citizenCase: CitizenCase): Requirement[] {
  const isFoodBusiness = normalize(citizenCase.profile.serviceType).includes("food");

  return [
    {
      id: "req-business-license",
      title: "Business registration application",
      description: "Prepare the registration form with owner and business details.",
      category: "document",
      status: "required",
      blocker: true,
      acceptedDocumentKinds: ["business_form"],
      requiredFields: ["ownerName", "businessName"],
      plainLanguageHint: "Upload a completed business registration form.",
      citations: [
        {
          sourceId: "policy-business-registration",
          title: "Business registration guidance",
          excerpt: "A completed business registration form is required for filing."
        }
      ]
    },
    {
      id: "req-id-proof",
      title: "Owner identification",
      description: "Provide government-issued identification for the owner.",
      category: "document",
      status: "required",
      blocker: true,
      acceptedDocumentKinds: ["national_id", "passport"],
      requiredFields: ["fullName", "documentNumber"],
      plainLanguageHint: "Upload a national ID or passport with visible owner details.",
      citations: [
        {
          sourceId: "policy-identity-check",
          title: "Identity verification checklist",
          excerpt: "Government-issued ID is required for the applicant."
        }
      ]
    },
    {
      id: "req-address-proof",
      title: "Proof of business address",
      description: "Show the address where the business will operate or be registered.",
      category: "document",
      status: "missing",
      blocker: true,
      acceptedDocumentKinds: ["lease_agreement", "utility_bill", "residence_confirmation"],
      requiredFields: ["addressLine"],
      plainLanguageHint: "Upload a lease agreement, utility bill, or residence confirmation.",
      citations: [
        {
          sourceId: "policy-premises-evidence",
          title: "Premises evidence requirements",
          excerpt: "Evidence of the business location must be attached."
        }
      ]
    },
    {
      id: "req-food-permit",
      title: "Food safety permit preparation",
      description: "Prepare food-service permit documents if the business serves food or beverages.",
      category: "document",
      status: isFoodBusiness ? "required" : "recommended",
      blocker: false,
      acceptedDocumentKinds: ["food_safety_form", "kitchen_plan"],
      requiredFields: ["businessName"],
      plainLanguageHint: "Prepare the food safety form and supporting kitchen layout if applicable.",
      citations: [
        {
          sourceId: "policy-food-safety",
          title: "Food service permit checklist",
          excerpt: "Food-service businesses require permit preparation before operations begin."
        }
      ]
    },
    {
      id: "req-tax-registration",
      title: "Tax and account setup",
      description: "Prepare the tax registration profile so it can run in parallel with remaining paperwork.",
      category: "step",
      status: "required",
      blocker: false,
      acceptedDocumentKinds: ["tax_registration_form"],
      requiredFields: ["taxContactName"],
      plainLanguageHint: "You can prepare the tax registration form while address evidence is still pending.",
      citations: [
        {
          sourceId: "policy-tax-setup",
          title: "Tax setup checklist",
          excerpt: "Tax registration can be prepared alongside the main filing package."
        }
      ]
    }
  ];
}

export function verifyDocuments(documents: CitizenCase["documents"], requirements: Requirement[]) {
  return documents.map((document) => {
    const matchingRequirements = requirements.filter((requirement) =>
      requirement.acceptedDocumentKinds?.includes(document.kind)
    );
    const issues: string[] = [];
    const matchedRequirementIds: string[] = [];

    for (const requirement of matchingRequirements) {
      const missingFields = (requirement.requiredFields ?? []).filter((field) => !hasValue(document.extractedFields[field]));
      if (missingFields.length > 0) {
        issues.push(`${requirement.title} is missing ${missingFields.join(", ")}.`);
        continue;
      }

      matchedRequirementIds.push(requirement.id);
    }

    if (matchingRequirements.length === 0) {
      issues.push("This document does not match any current requirement.");
    }

    return {
      ...document,
      matchedRequirementIds,
      issues,
      status: matchedRequirementIds.length > 0 ? "validated" : "rejected"
    } as CitizenCase["documents"][number];
  });
}

export function buildRequirements(citizenCase: CitizenCase): Requirement[] {
  const baseRequirements = requirementBlueprints(citizenCase);

  return baseRequirements.map((requirement) => {
    const supportingDocuments = citizenCase.documents.filter((document) =>
      document.matchedRequirementIds.includes(requirement.id)
    );
    const hasSupportingEvidence = supportingDocuments.length > 0;

    return {
      ...requirement,
      status: hasSupportingEvidence ? "satisfied" : requirement.status === "recommended" ? "recommended" : "missing",
      satisfiedByDocumentIds: supportingDocuments.map((document) => document.id)
    };
  });
}

function approvalFor(citizenCase: CitizenCase, id: string) {
  return citizenCase.approvals.find((approval) => approval.id === id);
}

function requirementSatisfied(citizenCase: CitizenCase, requirementId: string) {
  return citizenCase.requirements.find((requirement) => requirement.id === requirementId)?.status === "satisfied";
}

function stepStatus(citizenCase: CitizenCase, stepId: string): WorkflowPlanStep["status"] {
  const finalApproval = approvalFor(citizenCase, "approval-step-final-checklist");
  const coreDocsReady =
    requirementSatisfied(citizenCase, "req-business-license") &&
    requirementSatisfied(citizenCase, "req-id-proof") &&
    requirementSatisfied(citizenCase, "req-address-proof");
  const foodPermitReady =
    !citizenCase.requirements.find((requirement) => requirement.id === "req-food-permit") ||
    requirementSatisfied(citizenCase, "req-food-permit") ||
    citizenCase.requirements.find((requirement) => requirement.id === "req-food-permit")?.status === "recommended";
  const taxReady = requirementSatisfied(citizenCase, "req-tax-registration");

  switch (stepId) {
    case "step-confirm-business-type":
      return citizenCase.profile.businessType ? "complete" : "in_progress";
    case "step-prepare-documents":
      if (coreDocsReady) {
        return "complete";
      }

      return citizenCase.documents.length > 0 ? "in_progress" : "blocked";
    case "step-register-business":
      if (finalApproval?.status === "approved" && coreDocsReady) {
        return "complete";
      }

      return coreDocsReady ? "in_progress" : "pending";
    case "step-food-permit":
      if (foodPermitReady) {
        return "complete";
      }

      return coreDocsReady ? "in_progress" : "pending";
    case "step-tax-setup":
      if (taxReady) {
        return "complete";
      }

      return "in_progress";
    case "step-final-checklist":
      if (finalApproval?.status === "approved" && coreDocsReady && foodPermitReady && taxReady) {
        return "complete";
      }

      return coreDocsReady ? "in_progress" : "pending";
    default:
      return "pending";
  }
}

export function buildWorkflowPlan(citizenCase: CitizenCase, workflow: AgentExecutionContext["workflow"]) {
  return workflow.steps.map((step) => ({
    id: step.id,
    stageId: step.stageId,
    title: step.title,
    description: step.description,
    status: stepStatus(citizenCase, step.id),
    dependsOn: step.dependsOn,
    approvalRequired: step.approvalRequired ?? false
  }));
}

export function buildApprovals(citizenCase: CitizenCase, workflow: AgentExecutionContext["workflow"]): ApprovalCheckpoint[] {
  return workflow.steps
    .filter((step) => step.approvalRequired)
    .map((step) => {
      const existing = approvalFor(citizenCase, `approval-${step.id}`);
      return {
        id: `approval-${step.id}`,
        action: step.title,
        status: existing?.status ?? "pending",
        reason: existing?.reason
      };
    });
}

export function buildRecoveryOptions(citizenCase: CitizenCase): RecoveryOption[] {
  const feedbackText = citizenCase.feedbackHistory.map((entry) => normalize(entry.message)).join(" ");
  const options: RecoveryOption[] = [];

  for (const requirement of citizenCase.requirements.filter((item) => item.status === "missing")) {
    if (requirement.id === "req-address-proof") {
      options.push({
        id: "recovery-address-proof",
        title: "Use alternate address evidence",
        description: "If a formal lease is unavailable, try a utility bill or residence confirmation while you continue other setup tasks.",
        trigger: "Proof of business address is still missing",
        alternateDocumentKinds: ["utility_bill", "residence_confirmation"],
        recommendedStepId: "step-tax-setup"
      });
      continue;
    }

    options.push({
      id: `recovery-${requirement.id}`,
      title: `Resolve missing requirement: ${requirement.title}`,
      description: requirement.plainLanguageHint ?? `Find or prepare evidence for ${requirement.title.toLowerCase()}.`,
      trigger: `${requirement.title} is still missing`
    });
  }

  if (feedbackText.includes("don't have proof of address") || feedbackText.includes("do not have proof of address")) {
    options.unshift({
      id: "recovery-address-feedback",
      title: "Reorder work while address proof is pending",
      description: "Prepare tax registration and food permit paperwork first, then return to the address evidence requirement.",
      trigger: "User reported missing proof of address",
      recommendedStepId: "step-tax-setup"
    });
  }

  return options;
}

export function buildPendingActions(citizenCase: CitizenCase): PendingAction[] {
  const actions: PendingAction[] = [];
  const blockerRequirements = citizenCase.requirements.filter(
    (requirement) => requirement.status === "missing" && requirement.blocker
  );
  const reviewDocuments = citizenCase.documents.filter((document) => document.issues.length > 0);
  const finalApproval = approvalFor(citizenCase, "approval-step-final-checklist");

  for (const requirement of blockerRequirements) {
    actions.push({
      id: `action-${requirement.id}`,
      title: `Upload ${requirement.title.toLowerCase()}`,
      description: requirement.plainLanguageHint ?? requirement.description,
      kind: "upload",
      status: "pending",
      relatedRequirementIds: [requirement.id]
    });
  }

  for (const document of reviewDocuments) {
    actions.push({
      id: `action-review-${document.id}`,
      title: `Fix ${document.name}`,
      description: document.issues.join(" "),
      kind: "review",
      status: "ready",
      relatedRequirementIds: document.matchedRequirementIds
    });
  }

  if (finalApproval) {
    const readyForApproval =
      blockerRequirements.length === 0 &&
      citizenCase.requirements
        .filter((requirement) => requirement.status !== "recommended")
        .every((requirement) => requirement.status === "satisfied");

    actions.push({
      id: "action-final-approval",
      title: "Approve final filing action",
      description: "Confirm that Citizen Copilot can advance the filing-ready package.",
      kind: "approval",
      status: finalApproval.status === "approved" ? "complete" : readyForApproval ? "ready" : "blocked",
      relatedRequirementIds: citizenCase.requirements.map((requirement) => requirement.id)
    });
  }

  if (actions.length === 0) {
    actions.push({
      id: "action-start",
      title: "Confirm the workflow plan",
      description: "No blockers detected yet. Review the suggested workflow and continue.",
      kind: "review",
      status: "ready",
      relatedRequirementIds: []
    });
  }

  return actions;
}

export function buildSummary(citizenCase: CitizenCase): CaseSummary {
  const completedSteps = citizenCase.plan.filter((step) => step.status === "complete").length;
  const satisfiedRequirements = citizenCase.requirements.filter((requirement) => requirement.status === "satisfied").length;
  const totalUnits = Math.max(citizenCase.plan.length + citizenCase.requirements.length, 1);
  const progressPercent = Math.round(((completedSteps + satisfiedRequirements) / totalUnits) * 100);
  const blockers = citizenCase.requirements
    .filter((requirement) => requirement.status === "missing" && requirement.blocker)
    .map((requirement) => requirement.title);
  const nextAction =
    citizenCase.pendingActions.find((action) => action.status === "ready") ??
    citizenCase.pendingActions.find((action) => action.status === "pending");
  const currentStep = citizenCase.plan.find((step) => step.status === "in_progress") ?? citizenCase.plan.find((step) => step.status === "blocked");

  return {
    progressPercent,
    blockers,
    nextBestAction: nextAction?.description ?? "Review the workflow timeline for the next recommended action.",
    currentStepTitle: currentStep?.title ?? "Workflow complete"
  };
}

export function deriveWorkflowStatus(citizenCase: CitizenCase): WorkflowStatus {
  const rejectedApproval = citizenCase.approvals.some((approval) => approval.status === "rejected");
  const blockers = citizenCase.summary.blockers.length > 0;
  const readyForApproval = citizenCase.pendingActions.some(
    (action) => action.kind === "approval" && action.status === "ready"
  );
  const completed =
    citizenCase.approvals.some((approval) => approval.status === "approved") &&
    citizenCase.requirements.filter((requirement) => requirement.status !== "recommended").every((requirement) => requirement.status === "satisfied");

  if (completed) {
    return WorkflowStatus.Completed;
  }

  if (rejectedApproval || blockers) {
    return WorkflowStatus.Blocked;
  }

  if (readyForApproval) {
    return WorkflowStatus.ReadyForApproval;
  }

  return WorkflowStatus.AwaitingDocuments;
}

type AgentExecutionContext = import("./contracts.js").AgentExecutionContext;
