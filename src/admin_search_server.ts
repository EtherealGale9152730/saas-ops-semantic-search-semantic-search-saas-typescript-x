import { createServer } from "node:http";
import { ZodError } from "zod";
import { InfraiError, infraiFromEnvironment } from "./infrai_client.js";
import { searchLifecycleContent, searchRequest } from "./lifecycle_search.js";

const client = infraiFromEnvironment();

createServer(async (request, response) => {
  response.setHeader("Content-Type", "application/json");
  if (request.method !== "POST" || request.url !== "/search") {
    response.writeHead(404).end(JSON.stringify({ error: "Route not found" }));
    return;
  }

  try {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(Buffer.from(chunk));
    const input = searchRequest.parse(JSON.parse(Buffer.concat(chunks).toString("utf8")));
    const result = await searchLifecycleContent(client, input);
    response.writeHead(200).end(JSON.stringify(result));
  } catch (error) {
    if (error instanceof ZodError || error instanceof SyntaxError) {
      response.writeHead(400).end(JSON.stringify({ error: "Invalid search request" }));
      return;
    }
    if (error instanceof InfraiError) {
      const status = error.status >= 400 && error.status < 500 ? error.status : 502;
      response.writeHead(status).end(JSON.stringify({ error: error.code, detail: error.detail }));
      return;
    }
    response.writeHead(500).end(JSON.stringify({ error: "Search could not be completed" }));
  }
}).listen(Number(process.env.PORT ?? 3000), () => {
  console.log("Admin search listening on http://localhost:3000");
});
