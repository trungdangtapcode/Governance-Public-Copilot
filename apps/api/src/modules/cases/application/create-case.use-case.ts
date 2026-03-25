import { createCitizenCase, type CitizenCase, type TimelineEvent, WorkflowStatus } from "@citizen-copilot/domain";
import type { CaseRepository } from "../domain/case-repository.port.js";
import { CasePipelineService } from "./case-pipeline.service.js";

export interface CreateCaseInput {
  goal: string;
  locale: string;
  location?: string;
}

export class CreateCaseUseCase {
  constructor(
    private readonly caseRepository: CaseRepository,
    private readonly casePipeline: CasePipelineService
  ) {}

  async execute(input: CreateCaseInput): Promise<CitizenCase> {
    const createdAt = new Date().toISOString();
    const timeline: TimelineEvent[] = [
      {
        type: "case.created",
        actor: "system",
        summary: "Case opened from user goal",
        createdAt
      }
    ];

    const citizenCase = createCitizenCase({
      goal: input.goal,
      locale: input.locale,
      workflowId: "business-registration",
      status: WorkflowStatus.Intake,
      timeline
    });
    citizenCase.profile.location = input.location;

    const initializedCase = await this.casePipeline.initialize(citizenCase);
    await this.caseRepository.save(initializedCase);
    return initializedCase;
  }
}
