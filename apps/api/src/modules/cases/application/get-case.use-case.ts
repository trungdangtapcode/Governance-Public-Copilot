import type { CitizenCase } from "@citizen-copilot/domain";
import type { CaseRepository } from "../domain/case-repository.port.js";

export class GetCaseUseCase {
  constructor(private readonly caseRepository: CaseRepository) {}

  async execute(id: string): Promise<CitizenCase | null> {
    return this.caseRepository.findById(id);
  }
}
