import { actionAgent } from "./action.agent.js";
import { intentAgent } from "./intent.agent.js";
import { planningAgent } from "./planning.agent.js";
import { policyAgent } from "./policy.agent.js";
import { recoveryAgent } from "./recovery.agent.js";
import { verificationAgent } from "./verification.agent.js";

export * from "./contracts.js";
export * from "./orchestrator.js";

export function createDefaultAgents() {
  return [intentAgent, policyAgent, planningAgent, verificationAgent, recoveryAgent, actionAgent];
}
