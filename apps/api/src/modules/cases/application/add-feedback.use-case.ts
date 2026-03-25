import { appendTimelineEvent, type CaseFeedbackEntry, type CitizenCase } from "@citizen-copilot/domain";
import type { CaseRepository } from "../domain/case-repository.port.js";
import { CasePipelineService } from "./case-pipeline.service.js";

export interface AddFeedbackInput {
  caseId: string;
  message: string;
}

export class AddFeedbackUseCase {
  constructor(
    private readonly caseRepository: CaseRepository,
    private readonly casePipeline: CasePipelineService
  ) {}

  async execute(input: AddFeedbackInput): Promise<CitizenCase | null> {
    const citizenCase = await this.caseRepository.findById(input.caseId);

    if (!citizenCase) {
      return null;
    }

    const feedbackEntry: CaseFeedbackEntry = {
      id: crypto.randomUUID(),
      message: input.message,
      createdAt: new Date().toISOString()
    };

    const updatedCase = appendTimelineEvent(
      {
        ...citizenCase,
        feedbackHistory: [...citizenCase.feedbackHistory, feedbackEntry]
      },
      {
        type: "user.feedback",
        actor: "user",
        summary: input.message
      }
    );

    const refreshedCase = await this.casePipeline.refresh(updatedCase);
    await this.caseRepository.save(refreshedCase);
    return refreshedCase;
  }
}
