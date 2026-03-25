import { createServer } from "node:http";
import { createCaseRoutes } from "./modules/cases/interface/http/case.routes.js";

export function createApp() {
  const caseRoutes = createCaseRoutes();

  return createServer(async (request, response) => {
    if (!request.url) {
      response.writeHead(400).end("Missing request URL");
      return;
    }

    if (request.method === "GET" && request.url === "/health") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ status: "ok", service: "citizen-copilot-api" }));
      return;
    }

    await caseRoutes(request, response);
  });
}
