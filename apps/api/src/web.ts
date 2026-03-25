import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { IncomingMessage, ServerResponse } from "node:http";

const publicDirectory = fileURLToPath(new URL("../public/", import.meta.url));

function contentType(pathname: string) {
  if (pathname.endsWith(".css")) {
    return "text/css; charset=utf-8";
  }

  if (pathname.endsWith(".js")) {
    return "text/javascript; charset=utf-8";
  }

  return "text/html; charset=utf-8";
}

export async function serveWeb(request: IncomingMessage, response: ServerResponse) {
  const pathname = request.url?.split("?")[0] ?? "/";
  const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);

  if (request.method !== "GET") {
    return false;
  }

  if (!["index.html", "app.js", "styles.css"].includes(relativePath)) {
    return false;
  }

  try {
    const file = await readFile(join(publicDirectory, relativePath));
    response.writeHead(200, { "content-type": contentType(relativePath) });
    response.end(file);
    return true;
  } catch {
    return false;
  }
}
