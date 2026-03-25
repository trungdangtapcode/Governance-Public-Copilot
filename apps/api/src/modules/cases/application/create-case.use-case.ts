import {
  createCitizenCase,
  type CitizenCase,
  type TimelineEvent,
  WorkflowStatus
} from "@citizen-copilot/domain";
import { AgentOrchestrator, createDefaultAgents } from "@citizen-copilot/agents";
import { businessRegistrationWorkflow } from "@citizen-copilot/workflows";
import type { CaseRepository } from "../domain/case-repository.port.js";

export interface CreateCaseInput {
  goal: string;
  locale: string;
}

export class CreateCaseUseCase {
  private readonly orchestrator = new AgentOrchestrator(createDefaultAgents());

  constructor(private readonly caseRepository: CaseRepository) {}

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
      workflowId: businessRegistrationWorkflow.id,
      status: WorkflowStatus.Intake,
      timeline
    });

    const initializedCase = await this.orchestrator.initialize(citizenCase, businessRegistrationWorkflow);
    await this.caseRepository.save(initializedCase);
    return initializedCase;
  }
}
