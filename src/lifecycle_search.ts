import { z } from "zod";
import { InfraiClient } from "./infrai_client.js";

export const searchRequest = z.object({
  tenantId: z.string().min(1),
  query: z.string().min(3).max(300),
  limit: z.number().int().min(1).max(5).default(3),
});

export type SearchRequest = z.infer<typeof searchRequest>;
export type SearchResult = {
  action: "suggest" | "review";
  answer: string | null;
  sources: string[];
};

type VectorMatch = { metadata?: { tenant_id?: string; text?: string; slug?: string } };
type QueryData = { matches?: VectorMatch[] };
type RerankItem = { index?: number; score?: number; relevance_score?: number };
type RerankData = { results?: RerankItem[] };

export async function searchLifecycleContent(
  client: InfraiClient,
  request: SearchRequest,
): Promise<SearchResult> {
  const embedding = await client.embed(request.query);
  const queryData = await client.query("saas-lifecycle", embedding, request.limit * 2) as QueryData;
  const matches = (queryData.matches ?? []).filter(
    (match) => match.metadata?.tenant_id === request.tenantId && match.metadata.text,
  );
  const candidates = matches.map((match) => match.metadata!.text!);
  if (candidates.length === 0) return { action: "review", answer: null, sources: [] };

  const reranked = await client.rerank(request.query, candidates, request.limit) as RerankData;
  const ranked = reranked.results ?? [];
  const first = ranked[0];
  const score = first?.score ?? first?.relevance_score ?? 0;
  const winner = first?.index === undefined ? undefined : matches[first.index];

  // A weak match must not drive an administrator's lifecycle action.
  if (!winner?.metadata?.text || score < 0.72) {
    return { action: "review", answer: null, sources: [] };
  }
  return {
    action: "suggest",
    answer: winner.metadata.text,
    sources: [winner.metadata.slug ?? "lifecycle-content"],
  };
}
