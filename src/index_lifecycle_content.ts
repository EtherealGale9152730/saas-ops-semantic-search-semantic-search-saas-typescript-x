import { infraiFromEnvironment } from "./infrai_client.js";

const documents = [
  { id: "onboarding-domain", tenant: "acme", slug: "connect-domain", text: "To finish onboarding, verify the sending domain and invite the first administrator." },
  { id: "account-pause", tenant: "acme", slug: "pause-account", text: "Pause an account from Billing, then confirm the scheduled access end date." },
  { id: "admin-transfer", tenant: "acme", slug: "transfer-owner", text: "An existing owner transfers ownership from Admin settings after the new owner accepts an invitation." },
];

const client = infraiFromEnvironment();
const embedded = await Promise.all(documents.map(async (document) => ({
  id: document.id,
  values: await client.embed(document.text),
  metadata: { tenant_id: document.tenant, slug: document.slug, text: document.text },
})));

await client.createCollection("saas-lifecycle", embedded[0].values.length);
await client.upsert("saas-lifecycle", embedded);
console.log(`Indexed ${embedded.length} lifecycle documents into saas-lifecycle.`);
