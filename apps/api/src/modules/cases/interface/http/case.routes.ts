import type { IncomingMessage, ServerResponse } from "node:http";
import type { CitizenCase } from "@citizen-copilot/domain";
import { AddFeedbackUseCase } from "../../application/add-feedback.use-case.js";
import { CasePipelineService } from "../../application/case-pipeline.service.js";
import { CreateCaseUseCase } from "../../application/create-case.use-case.js";
import { GetCaseUseCase } from "../../application/get-case.use-case.js";
import { ListCasesUseCase } from "../../application/list-cases.use-case.js";
import { ReviewApprovalUseCase } from "../../application/review-approval.use-case.js";
import { UploadDocumentUseCase } from "../../application/upload-document.use-case.js";
import { InMemoryCaseRepository } from "../../infrastructure/in-memory-case.repository.js";
import { readJsonBody } from "./read-json-body.js";

interface CreateCaseBody {
  goal?: string;
  locale?: string;
  location?: string;
}

interface FeedbackBody {
  message?: string;
}

interface UploadDocumentBody {
  kind?: string;
  name?: string;
  extractedFields?: Record<string, string>;
}

interface ApprovalBody {
  decision?: "approved" | "rejected";
  reason?: string;
}

const repository = new InMemoryCaseRepository();
const casePipeline = new CasePipelineService();
const createCaseUseCase = new CreateCaseUseCase(repository, casePipeline);
const getCaseUseCase = new GetCaseUseCase(repository);
const listCasesUseCase = new ListCasesUseCase(repository);
const addFeedbackUseCase = new AddFeedbackUseCase(repository, casePipeline);
const uploadDocumentUseCase = new UploadDocumentUseCase(repository, casePipeline);
const reviewApprovalUseCase = new ReviewApprovalUseCase(repository, casePipeline);

function writeJson(response: ServerResponse, statusCode: number, body: unknown) {
  response.writeHead(statusCode, { "content-type": "application/json" });
  response.end(JSON.stringify(body, null, 2));
}

function extractCaseId(url: string) {
  return url.split("/")[2] ?? null;
}

function matchApprovalRoute(url: string) {
  const parts = url.split("/");
  if (parts.length === 5 && parts[1] === "cases" && parts[3] === "approvals") {
    return {
      caseId: parts[2],
      approvalId: parts[4]
    };
  }

  return null;
}

function toCaseCard(citizenCase: CitizenCase) {
  return {
    id: citizenCase.id,
    goal: citizenCase.profile.goal,
    businessType: citizenCase.profile.businessType,
    status: citizenCase.status,
    progressPercent: citizenCase.summary.progressPercent,
    nextBestAction: citizenCase.summary.nextBestAction
  };
}

export function createCaseRoutes() {
  return async function handleCaseRoutes(request: IncomingMessage, response: ServerResponse) {
    if (request.method === "GET" && request.url === "/cases") {
      const citizenCases = await listCasesUseCase.execute();
      writeJson(response, 200, citizenCases.map(toCaseCard));
      return;
    }

    if (request.method === "POST" && request.url === "/cases") {
      const body = (await readJsonBody<CreateCaseBody>(request)) ?? {};
      const goal = body.goal?.trim() || "Open a small coffee shop";
      const locale = body.locale?.trim() || "vi-VN";
      const location = body.location?.trim();

      const citizenCase = await createCaseUseCase.execute({ goal, locale, location });
      writeJson(response, 201, citizenCase);
      return;
    }

    if (request.method === "POST" && request.url?.endsWith("/feedback")) {
      const caseId = extractCaseId(request.url);
      const body = (await readJsonBody<FeedbackBody>(request)) ?? {};

      if (!caseId || !body.message?.trim()) {
        writeJson(response, 400, { message: "Feedback message is required" });
        return;
      }

      const citizenCase = await addFeedbackUseCase.execute({
        caseId,
        message: body.message.trim()
      });

      if (!citizenCase) {
        writeJson(response, 404, { message: "Case not found" });
        return;
      }

      writeJson(response, 200, citizenCase);
      return;
    }

    if (request.method === "POST" && request.url?.endsWith("/documents")) {
      const caseId = extractCaseId(request.url);
      const body = (await readJsonBody<UploadDocumentBody>(request)) ?? {};

      if (!caseId || !body.kind?.trim() || !body.name?.trim()) {
        writeJson(response, 400, { message: "Document kind and name are required" });
        return;
      }

      const citizenCase = await uploadDocumentUseCase.execute({
        caseId,
        kind: body.kind.trim(),
        name: body.name.trim(),
        extractedFields: body.extractedFields ?? {}
      });

      if (!citizenCase) {
        writeJson(response, 404, { message: "Case not found" });
        return;
      }

      writeJson(response, 200, citizenCase);
      return;
    }

    if (request.method === "POST" && request.url?.includes("/approvals/")) {
      const route = matchApprovalRoute(request.url);
      const body = (await readJsonBody<ApprovalBody>(request)) ?? {};

      if (!route || !body.decision) {
        writeJson(response, 400, { message: "Approval decision is required" });
        return;
      }

      const citizenCase = await reviewApprovalUseCase.execute({
        caseId: route.caseId,
        approvalId: route.approvalId,
        decision: body.decision,
        reason: body.reason?.trim()
      });

      if (!citizenCase) {
        writeJson(response, 404, { message: "Case not found" });
        return;
      }

      writeJson(response, 200, citizenCase);
      return;
    }

    if (request.method === "GET" && request.url?.startsWith("/cases/")) {
      const id = extractCaseId(request.url);
      const citizenCase = id ? await getCaseUseCase.execute(id) : null;

      if (!citizenCase) {
        writeJson(response, 404, { message: "Case not found" });
        return;
      }

      writeJson(response, 200, citizenCase);
      return;
    }

    response.writeHead(404).end("Not found");
  };
}
