import type {
  Identifier,
  PendingAction,
  RecoveryOption,
  Requirement,
  TraceEvent
} from "@citizen-copilot/shared";

export enum WorkflowStatus {
  Intake = "intake",
  Planning = "planning",
  AwaitingDocuments = "awaiting_documents",
  ReadyForApproval = "ready_for_approval",
  Blocked = "blocked",
  Completed = "completed"
}

export interface WorkflowPlanStep {
  id: Identifier;
  title: string;
  description: string;
  stageId: Identifier;
  status: "pending" | "in_progress" | "blocked" | "complete";
  dependsOn: Identifier[];
  approvalRequired: boolean;
}

export interface CaseProfile {
  goal: string;
  locale: string;
  businessType?: string;
  serviceType?: string;
  location?: string;
}

export interface UploadedDocument {
  id: Identifier;
  kind: string;
  name: string;
  status: "uploaded" | "validated" | "missing" | "rejected";
  extractedFields: Record<string, string>;
  matchedRequirementIds: Identifier[];
  issues: string[];
}

export interface ApprovalCheckpoint {
  id: Identifier;
  action: string;
  status: "pending" | "approved" | "rejected";
  reason?: string;
}

export interface CaseFeedbackEntry {
  id: Identifier;
  message: string;
  createdAt: string;
}

export interface CaseSummary {
  progressPercent: number;
  blockers: string[];
  nextBestAction: string;
  currentStepTitle: string;
}

export interface CitizenCase {
  id: Identifier;
  profile: CaseProfile;
  workflowId: string;
  status: WorkflowStatus;
  requirements: Requirement[];
  plan: WorkflowPlanStep[];
  documents: UploadedDocument[];
  approvals: ApprovalCheckpoint[];
  pendingActions: PendingAction[];
  recoveryOptions: RecoveryOption[];
  feedbackHistory: CaseFeedbackEntry[];
  summary: CaseSummary;
  timeline: TimelineEvent[];
}

export type TimelineEvent = TraceEvent;

interface CreateCitizenCaseInput {
  goal: string;
  locale: string;
  workflowId: string;
  status: WorkflowStatus;
  timeline: TimelineEvent[];
}

export function createCitizenCase(input: CreateCitizenCaseInput): CitizenCase {
  return {
    id: crypto.randomUUID(),
    profile: {
      goal: input.goal,
      locale: input.locale
    },
    workflowId: input.workflowId,
    status: input.status,
    requirements: [],
    plan: [],
    documents: [],
    approvals: [],
    pendingActions: [],
    recoveryOptions: [],
    feedbackHistory: [],
    summary: {
      progressPercent: 0,
      blockers: [],
      nextBestAction: "Clarify the business goal to start planning.",
      currentStepTitle: "Case intake"
    },
    timeline: input.timeline
  };
}

interface AppendTimelineEventInput {
  type: string;
  actor: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

export function appendTimelineEvent(
  citizenCase: CitizenCase,
  input: AppendTimelineEventInput,
  createdAt = new Date().toISOString()
): CitizenCase {
  return {
    ...citizenCase,
    timeline: [
      ...citizenCase.timeline,
      {
        type: input.type,
        actor: input.actor,
        summary: input.summary,
        createdAt,
        metadata: input.metadata
      }
    ]
  };
}
