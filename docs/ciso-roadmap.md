# SURO: the CISO roadmap

How SURO stands out as an MVP, built on what a senior security leader told us, and what ships when.

## 1. What a CISO actually buys

A CISO is not short of dashboards. They are short of **controls they can prove**. Most of the market sells one of two things:

- **Discovery**: "here are the AI tools your people use." That's useful once, then it's a list.
- **Contracts**: "the vendor promised no training and zero retention." That only helps after a breach.

The gap is **verification**. A specialist put it in one line: *"A no-training clause you can't verify is a hope, not a control."* SURO's position is to turn every AI promise into a control the CISO can show an auditor:

> **SURO proves your AI vendors keep their promises, and stops your data from needing them to.**

Three things make that position credible for an MVP:

1. **We fit the stack they already paid for.** Web filter, DLP and SIEM are already in place. SURO adds the AI-specific layer: it doesn't replace them.
2. **We cover what nobody inventories yet: MCP servers.** Shadow MCP is the 2026 version of shadow IT, and few tools see it.
3. **We verify, not just record.** Canary records, an evidence trail, and a deletion path designed in before data is used.

## 2. The specialist's input, turned into product

| Their advice | What SURO does | Where it lives |
| --- | --- | --- |
| Block the AI web category; allow by business need | Import approved tools as the allowlist; push "allow" decisions back to the web filter | Shadow AI → AI tools, Settings → Your stack |
| Extend existing web DLP to AI platforms (PII, financial, confidential, source code) | Same detectors inline at the gateway; actions: notify, ask for justification, or block | Policies, AI activity |
| Send web filter and DLP alerts to the SIEM/SOC | Every decision and control change is a hash-chained event, forwarded to the SIEM | Audit log, Settings → Your stack |
| Prefer enterprise accounts with no training and zero data retention | A posture record per vendor account: training, retention, region, keys, DPA | **Vendors → Posture** |
| Shadow MCP: scan endpoints and repos for MCP configs, inventory them | MCP inventory with where each config was found, the client, the tools and the data it can reach | **Shadow AI → MCP servers** |
| Put approved MCP servers behind a gateway with an allowlist | Allowlist decisions with an approval chain (requester → security → CISO) | MCP detail panel |
| Lock client settings through MDM | Shows whether each endpoint's MCP settings are locked by MDM | MCP detail panel |
| Deletion when PII reached a trained model | A deletion request per vendor, with the method set by where the data sits: record delete (RAG), retrain adapter (per-tenant fine-tune), retrain or retire (shared weights), key revocation | **Vendors → Deletion requests** |
| Trigger deletion on consent withdrawal and purpose end (DPDP), not only at termination | Deletion triggers are first-class: consent withdrawn, purpose ended, contract ended | Deletion requests |
| Tokenise PII before training; keep the vault yourself | Redaction today; a customer-held token vault on the gateway roadmap | Policies, roadmap |
| Minimise → Mediate → Contain → Verify | The four controls scored per vendor, so the gap is visible | Vendor detail panel |
| Seed canary records and probe each vendor model | Canary probes per vendor: what was seeded, when it was probed, and the result | **Vendors → Canary probes** |

## 3. What ships when

### Now, in the demo (sample data, working today)
- Shadow MCP inventory with an allowlist approval chain, the MDM lock state and the source of each find.
- Vendor posture: training, retention, region, keys and DPA, scored on Minimise, Mediate, Contain and Verify.
- Canary probes: seeded records per vendor and a probe you can run (simulated in the demo).
- Deletion requests: trigger, data location, method and progress.
- An "Ask SURO" dock that answers questions about all of the above.
- The dashboard rebuilt as a full-width workspace: a list with a detail panel, approval chains, insight notes and prefilled forms.

### Gateway v1 (building next)
- An inline gateway that enforces policy, redacts, and allows only no-training endpoints.
- An MCP gateway: proxy approved servers, block the rest, log every tool call.
- An endpoint and repo scanner for MCP configs (a CLI first, then MDM-deployed).
- Real canary seeding and probing against vendor APIs.
- SIEM forwarding (Splunk, Sentinel) and web filter and DLP connectors (read decisions in, push allowlists out).

### Later
- A customer-held token vault, so redaction is reversible only by the customer.
- Customer-managed keys and key revocation as a deletion method.
- Evidence packs per framework (DPDP, GDPR, EU AI Act, ISO 42001) assembled from the audit chain.
- SOC 2 Type I, once the gateway handles real data.

## 4. Why companies would want this badly

1. **The board question**: "Are our AI vendors training on our data?" Today the honest answer is "the contract says no". With SURO it's "no, and here is this month's canary evidence".
2. **The developer reality**: engineers are adding MCP servers to Cursor, Claude Desktop and VS Code every week. Nobody has the list. SURO gives the list in a day.
3. **The regulator clock**: DPDP and GDPR deletion requests arrive with deadlines. SURO knows which vendors hold the data and how each can delete it.
4. **No rip-and-replace**: it works with the web filter, DLP and SIEM they already own.

## 5. Honesty rules for the site and demo

- Everything in the demo is sample data and is labelled as such.
- A capability is "Working today" only if it works in the demo; gateway features say "Building next".
- Canary probes in the demo are simulated, and the page says so.
- No customer logos, quotes or certifications until they are real.
