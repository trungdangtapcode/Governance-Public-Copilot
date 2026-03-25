import { AgentOrchestrator, createDefaultAgents } from "@citizen-copilot/agents";
import type { CitizenCase } from "@citizen-copilot/domain";
import { businessRegistrationWorkflow } from "@citizen-copilot/workflows";

export class CasePipelineService {
  private readonly orchestrator = new AgentOrchestrator(createDefaultAgents());

  async initialize(citizenCase: CitizenCase) {
    return this.orchestrator.initialize(citizenCase, businessRegistrationWorkflow);
  }

  async refresh(citizenCase: CitizenCase) {
    return this.orchestrator.refresh(citizenCase, businessRegistrationWorkflow);
  }
}
