import { appendTimelineEvent, type CitizenCase } from "@citizen-copilot/domain";
import type { CaseRepository } from "../domain/case-repository.port.js";
import { CasePipelineService } from "./case-pipeline.service.js";

export interface ReviewApprovalInput {
  caseId: string;
  approvalId: string;
  decision: "approved" | "rejected";
  reason?: string;
}

export class ReviewApprovalUseCase {
  constructor(
    private readonly caseRepository: CaseRepository,
    private readonly casePipeline: CasePipelineService
  ) {}

  async execute(input: ReviewApprovalInput): Promise<CitizenCase | null> {
    const citizenCase = await this.caseRepository.findById(input.caseId);

    if (!citizenCase) {
      return null;
    }

    const approvals = citizenCase.approvals.map((approval) =>
      approval.id === input.approvalId
        ? {
            ...approval,
            status: input.decision,
            reason: input.reason
          }
        : approval
    );

    const updatedCase = appendTimelineEvent(
      {
        ...citizenCase,
        approvals
      },
      {
        type: "approval.reviewed",
        actor: "user",
        summary: `${input.approvalId} ${input.decision}`
      }
    );

    const refreshedCase = await this.casePipeline.refresh(updatedCase);
    await this.caseRepository.save(refreshedCase);
    return refreshedCase;
  }
}
