import type { CitizenCase } from "@citizen-copilot/domain";

export interface CaseRepository {
  save(citizenCase: CitizenCase): Promise<void>;
  findById(id: string): Promise<CitizenCase | null>;
  list(): Promise<CitizenCase[]>;
}
