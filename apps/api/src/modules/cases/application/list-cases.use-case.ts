import type { CitizenCase } from "@citizen-copilot/domain";
import type { CaseRepository } from "../domain/case-repository.port.js";

export class ListCasesUseCase {
  constructor(private readonly caseRepository: CaseRepository) {}

  async execute(): Promise<CitizenCase[]> {
    return this.caseRepository.list();
  }
}
