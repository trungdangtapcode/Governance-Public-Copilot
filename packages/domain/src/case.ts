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
}

export interface UploadedDocument {
  id: Identifier;
  kind: string;
  status: "uploaded" | "validated" | "missing" | "rejected";
  extractedFields: Record<string, string>;
}

export interface ApprovalCheckpoint {
  id: Identifier;
  action: string;
  status: "pending" | "approved" | "rejected";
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
