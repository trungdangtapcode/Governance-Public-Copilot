import type { IncomingMessage, ServerResponse } from "node:http";
import { CreateCaseUseCase } from "../../application/create-case.use-case.js";
import { GetCaseUseCase } from "../../application/get-case.use-case.js";
import { InMemoryCaseRepository } from "../../infrastructure/in-memory-case.repository.js";
import { readJsonBody } from "./read-json-body.js";

interface CreateCaseBody {
  goal?: string;
  locale?: string;
}

const repository = new InMemoryCaseRepository();
const createCaseUseCase = new CreateCaseUseCase(repository);
const getCaseUseCase = new GetCaseUseCase(repository);

function writeJson(response: ServerResponse, statusCode: number, body: unknown) {
  response.writeHead(statusCode, { "content-type": "application/json" });
  response.end(JSON.stringify(body, null, 2));
}

export function createCaseRoutes() {
  return async function handleCaseRoutes(request: IncomingMessage, response: ServerResponse) {
    if (request.method === "POST" && request.url === "/cases") {
      const body = (await readJsonBody<CreateCaseBody>(request)) ?? {};
      const goal = body.goal?.trim() || "Open a small coffee shop";
      const locale = body.locale?.trim() || "vi-VN";

      const citizenCase = await createCaseUseCase.execute({ goal, locale });
      writeJson(response, 201, citizenCase);
      return;
    }

    if (request.method === "GET" && request.url?.startsWith("/cases/")) {
      const id = request.url.split("/").at(-1);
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
