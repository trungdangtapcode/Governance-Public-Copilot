import type { CitizenCase } from "@citizen-copilot/domain";
import type { CaseRepository } from "../domain/case-repository.port.js";

export class InMemoryCaseRepository implements CaseRepository {
  private readonly store = new Map<string, CitizenCase>();

  async save(citizenCase: CitizenCase): Promise<void> {
    this.store.set(citizenCase.id, citizenCase);
  }

  async findById(id: string): Promise<CitizenCase | null> {
    return this.store.get(id) ?? null;
  }

  async list(): Promise<CitizenCase[]> {
    return [...this.store.values()].sort((left, right) => {
      const leftTime = left.timeline.at(-1)?.createdAt ?? "";
      const rightTime = right.timeline.at(-1)?.createdAt ?? "";
      return rightTime.localeCompare(leftTime);
    });
  }
}
