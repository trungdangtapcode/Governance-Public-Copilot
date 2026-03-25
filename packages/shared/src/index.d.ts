export type Identifier = string;
export interface Citation {
    sourceId: string;
    title: string;
    excerpt?: string;
    url?: string;
}
export interface TraceEvent {
    type: string;
    actor: string;
    summary: string;
    createdAt: string;
    metadata?: Record<string, unknown>;
}
export interface Requirement {
    id: Identifier;
    title: string;
    description: string;
    category: "document" | "eligibility" | "step" | "deadline";
    status: "required" | "recommended" | "missing" | "satisfied";
    citations: Citation[];
    acceptedDocumentKinds?: string[];
    requiredFields?: string[];
    plainLanguageHint?: string;
    blocker?: boolean;
    satisfiedByDocumentIds?: Identifier[];
}
export interface PendingAction {
    id: Identifier;
    title: string;
    description: string;
    kind: "upload" | "approval" | "review" | "submission" | "clarification";
    status: "pending" | "ready" | "blocked" | "complete";
    relatedRequirementIds: Identifier[];
}
export interface RecoveryOption {
    id: Identifier;
    title: string;
    description: string;
    trigger: string;
    alternateDocumentKinds?: string[];
    recommendedStepId?: Identifier;
}
