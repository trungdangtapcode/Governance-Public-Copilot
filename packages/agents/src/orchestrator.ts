import type { CitizenCase, WorkflowDefinition } from "@citizen-copilot/domain";
import type { AgentExecutionContext, CaseAgent } from "./contracts.js";

export class AgentOrchestrator {
  constructor(private readonly agents: CaseAgent[]) {}

  async initialize(citizenCase: CitizenCase, workflow: WorkflowDefinition): Promise<CitizenCase> {
    return this.runPipeline(citizenCase, workflow);
  }

  async refresh(citizenCase: CitizenCase, workflow: WorkflowDefinition): Promise<CitizenCase> {
    return this.runPipeline(citizenCase, workflow);
  }

  private async runPipeline(citizenCase: CitizenCase, workflow: WorkflowDefinition): Promise<CitizenCase> {
    let currentCase = citizenCase;
    const context: AgentExecutionContext = {
      workflow,
      now: () => new Date().toISOString()
    };

    for (const agent of this.agents) {
      const result = await agent.run(currentCase, context);
      currentCase = result.citizenCase;
    }

    return currentCase;
  }
}
