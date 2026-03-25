import { appendTimelineEvent, type CitizenCase, type UploadedDocument } from "@citizen-copilot/domain";
import type { CaseRepository } from "../domain/case-repository.port.js";
import { CasePipelineService } from "./case-pipeline.service.js";

export interface UploadDocumentInput {
  caseId: string;
  kind: string;
  name: string;
  extractedFields: Record<string, string>;
}

export class UploadDocumentUseCase {
  constructor(
    private readonly caseRepository: CaseRepository,
    private readonly casePipeline: CasePipelineService
  ) {}

  async execute(input: UploadDocumentInput): Promise<CitizenCase | null> {
    const citizenCase = await this.caseRepository.findById(input.caseId);

    if (!citizenCase) {
      return null;
    }

    const document: UploadedDocument = {
      id: crypto.randomUUID(),
      kind: input.kind,
      name: input.name,
      status: "uploaded",
      extractedFields: input.extractedFields,
      matchedRequirementIds: [],
      issues: []
    };

    const updatedCase = appendTimelineEvent(
      {
        ...citizenCase,
        documents: [...citizenCase.documents, document]
      },
      {
        type: "document.uploaded",
        actor: "user",
        summary: `Uploaded ${input.name}`
      }
    );

    const refreshedCase = await this.casePipeline.refresh(updatedCase);
    await this.caseRepository.save(refreshedCase);
    return refreshedCase;
  }
}
