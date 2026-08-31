import assert from "node:assert/strict";
import test from "node:test";
import { InfraiClient } from "../src/infrai_client.js";
import { searchLifecycleContent } from "../src/lifecycle_search.js";

test("a weak lifecycle match is routed to review", async () => {
  const client = {
    embed: async () => [0.1, 0.2],
    query: async () => ({ matches: [{ metadata: {
      tenant_id: "acme",
      slug: "transfer-owner",
      text: "Transfer ownership after the new owner accepts an invitation.",
    } }] }),
    rerank: async () => ({ results: [{ index: 0, score: 0.61 }] }),
  } as unknown as InfraiClient;

  const result = await searchLifecycleContent(client, {
    tenantId: "acme",
    query: "Who can transfer account ownership?",
    limit: 3,
  });

  assert.deepEqual(result, { action: "review", answer: null, sources: [] });
});
