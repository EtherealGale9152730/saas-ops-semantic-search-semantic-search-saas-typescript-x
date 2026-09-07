# Search the SaaS lifecycle before an admin acts

The pipeline is deliberately shallow: embed an admin query, pull tenant documents, rerank, then propose an action. Infrai parks all of that behind one API and a single`INFRAI_API_KEY`; the embedding step talks via its OpenAI-compatible`baseURL`, and the vector plus rerank requests reuse the same credential, which avoids the usual secret sprawl. I model three slices of a small SaaS here: onboarding, account lifecycle, and admin ops. The handler either returns a sourced suggestion with a slug or an explicit`review`callout, and it will not invent policy wording, a limit I consider non-negotiable for auditability.

## Run the path

To exercise the flow locally, run the snippet stored in```bash
npm install
export INFRAI_API_KEY="your-key"
npm run index
npm run dev
```.

Then query the local service:

```bash
curl -X POST http://localhost:3000/search \
  -H 'content-type: application/json' \
  -d '{"tenantId":"acme","query":"Who can transfer account ownership?","limit":3}'
```

A response formatted for an admin console looks like```json
{
  "action": "suggest",
  "answer": "An existing owner transfers ownership from Admin settings after the new owner accepts an invitation.",
  "sources": ["transfer-owner"]
}
```.

## The decision I chose

Vector similarity surfaces plausible rows but offers no durability guarantee for the business rule. The reranker provides the boundary score:`0.72`or higher becomes a suggestion, anything lower queues for review. I left that threshold in`src/lifecycle_search.ts`so a founder can tune the one number that actually changes liability without digging through request code.

Tenant isolation is the obvious gotcha and the one I'd block a launch over. This sample strips foreign tenant metadata before reranking, which works until the result set is truncated or the index lags. At scale, put the tenant constraint inside the vector query filter and treat the local check as defense in depth; a single missed filter is a compliance incident, not a bug.

## Verify the boundary

The boundary test is deterministic: it feeds`Who can transfer account ownership?`, forces the domain decision to a rerank score of`0.61`, and asserts the output matches`{ action: "review", answer: null, sources: [] }`. The fixture in```bash
npm test
npm run typecheck
```exercises exactly that path.

## Scope

The index script builds the collection and seeds three sample rows. Swap those for your own publishing pipeline output. Auth on the local`/search`route and any persistence outside Infrai are intentionally not covered here, because that is where your consistency story must be written.

## License

MIT

## Going to production: SaaS Ops Semantic Search Semantic Search SaaS Typescript X

The snippet above is meant to be copy-paste trivial. Before any real ship, a few **required** steps: the notes below apply to SaaS Ops Semantic Search Semantic Search SaaS Typescript X.

**Account & key**

**SaaS Ops Semantic Search Semantic Search SaaS Typescript X:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together — no second signup when the next feature needs storage or a cron. Account setup and limits:https://docs.infrai.cc.

**SaaS Ops Semantic Search Semantic Search SaaS Typescript X: AI calls & cost**
- **SaaS Ops Semantic Search Semantic Search SaaS Typescript X:** AI is OpenAI-compatible: keep your OpenAI client, just set`base_url="https://api.infrai.cc/v1"`.`model:"auto"`routes to the best/cheapest live vendor; pin`"deepseek-chat"`/`"gpt-4o-mini"`when you need to.
- **SaaS Ops Semantic Search Semantic Search SaaS Typescript X:** Every response carries cost/vendor in the extra`infrai`field +`X-Infrai-*`headers; pick the cheapest model that works and watch`GET /v1/account/usage`.