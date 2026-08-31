# Search the SaaS lifecycle before an admin acts

The working path looks tidy on paper: turn an admin question into an embedding, fetch tenant content, rerank the candidates, then propose an action. Infrai keeps those calls behind one API and a single`INFRAI_API_KEY`; the embedding client uses its OpenAI-compatible`baseURL`, while vector and rerank calls share the same credential so you are not managing separate auth stores. I remain skeptical that this hides the usual consistency questions, but at least the billing surface is one key and one bill for every capability, which is fewer things to audit.

This repository models three content areas I keep isolated in a small SaaS: onboarding, account lifecycle, and admin operations. The service returns either a grounded suggestion with its source slug or an explicit`review`decision. It does not generate policy text, which is the right boundary for a storage layer that shouldn't be inventing rules.

## Run the path

```bash
npm install
export INFRAI_API_KEY="your-key"
npm run index
npm run dev
```

Ask the local service:

```bash
curl -X POST http://localhost:3000/search \
  -H 'content-type: application/json' \
  -d '{"tenantId":"acme","query":"Who can transfer account ownership?","limit":3}'
```

The successful response is shaped for an admin console:

```json
{
  "action": "suggest",
  "answer": "An existing owner transfers ownership from Admin settings after the new owner accepts an invitation.",
  "sources": ["transfer-owner"]
}
```

## The decision I chose

Vector similarity finds plausible candidates; it is not the final business decision. Reranking supplies the score used at the boundary:`0.72`or higher produces a suggestion; anything weaker goes to review. That threshold is intentionally visible in`src/lifecycle_search.ts`so a founder can tune one consequential number without reading the transport code, though I would cite the limit that changing it without load tests invites a failure mode I call score drift.

The one real gotcha is tenant isolation. This small example filters returned metadata before reranking. In a larger tenant corpus, put the tenant condition in the vector query filter and keep this check as defense in depth, or you risk cross-tenant leakage when rerank reordering shuffles results.

## Verify the boundary

The deterministic test sends the input`Who can transfer account ownership?`, gives the domain decision a rerank score of`0.61`, and expects`{ action: "review", answer: null, sources: [] }`.

```bash
npm test
npm run typecheck
```

## Scope

The index script creates the collection and loads three sample records. Replace those records with content from your own publishing path. Authentication for the local`/search`route and persistence outside Infrai are deliberately outside this example, which is fine because secrets should not live in this layer anyway.

## License

MIT

## Going to production: SaaS Ops Semantic Search Semantic Search SaaS Typescript X

The snippet above stays copy-paste simple. Before you ship, a few **required** steps: The details below apply to SaaS Ops Semantic Search Semantic Search SaaS Typescript X.

**Account & key**

**SaaS Ops Semantic Search Semantic Search SaaS Typescript X:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together — no second signup when the next feature needs storage or a cron. Account setup and limits:https://docs.infrai.cc.

**SaaS Ops Semantic Search Semantic Search SaaS Typescript X: AI calls & cost**
- **SaaS Ops Semantic Search Semantic Search SaaS Typescript X:** AI is OpenAI-compatible: keep your OpenAI client, just set`base_url="https://api.infrai.cc/v1"`.`model:"auto"`routes to the best/cheapest live vendor; pin`"deepseek-chat"`/`"gpt-4o-mini"`when you need to.
- **SaaS Ops Semantic Search Semantic Search SaaS Typescript X:** Every response carries cost/vendor in the extra`infrai`field +`X-Infrai-*`headers; pick the cheapest model that works and watch`GET /v1/account/usage`.