import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../ui/accordion";
import { Eyebrow, Section } from "../Section";

const FAQS = [
    {
        question: "Is SURO live today?",
        answer: "SURO is an MVP. The governance console, Policy Playground and risk calculator work today on sample data, including the Shadow MCP inventory, vendor scoring and deletion tracking. Canary probes in the demo are simulated. The gateway that enforces policy on real model traffic, and the MCP gateway and scanner, are what we're building next.",
    },
    {
        question: "How is SURO different from a model provider's safety settings?",
        answer: "Provider settings cover one vendor. SURO is designed to sit across every model and app your teams use, apply your own policies the same way everywhere, and record why each decision was made.",
    },
    {
        question: "Which regulations does it map to?",
        answer: "The sample policies map to GDPR, SOX, HIPAA and GLBA, plus internal IP controls. The EU AI Act, NIST AI RMF and ISO 42001 are on the roadmap.",
    },
    {
        question: "What is shadow MCP, and what does SURO do about it?",
        answer: "MCP lets AI tools like Cursor or Claude Desktop connect to databases, file systems and SaaS apps. Shadow MCP is those connections made without IT's approval, often with a production credential in a config file. The plan has three steps: find every MCP config on laptops and in repos, put approved servers behind an MCP gateway with an allowlist, and lock client settings through MDM so people can't add their own. The demo shows the inventory and the approval flow on sample data; the scanner and gateway are building next.",
    },
    {
        question: "How can you check that a vendor isn't training on our data?",
        answer: "A contract clause alone can't be checked. SURO plants fake but realistic canary records in the traffic sent to each vendor, then later asks the vendor's model to complete them. If it can, the data reached the model, and you have evidence. Alongside that, SURO scores each vendor on four controls: minimise what you send, mediate it through your own gateway, contain it with keys you hold, and verify with canaries. In the demo the probes are simulated.",
    },
    {
        question: "What happens to deletion if a model was trained on personal data?",
        answer: "It depends on where the data went. In a retrieval (RAG) index, deleting the record is enough. In a per-tenant adapter, the adapter is retrained without it. In shared model weights, deleting the training file doesn't remove what was learned, so the contract needs a 'retrain or retire' clause. SURO tracks each request from received to verified, and the demo shows sample requests under GDPR Article 17 and India's DPDP Act 2023.",
    },
    {
        question: "Does SURO replace our DLP, web filter or SIEM?",
        answer: "No. SURO is designed to work alongside them: web filters for blocking unapproved AI sites, DLP for files and endpoints, and your SIEM for alerting. Connectors to send SURO's decisions to a SIEM are on the roadmap, not built yet.",
    },
    {
        question: "Does the demo use real data?",
        answer: "No. Every request, team and tool in the demo is sample data, and it runs in your browser. Nothing you type in the dashboard or the Policy Playground is sent to us.",
    },
    {
        question: "Can auditors read the decisions?",
        answer: "Yes. Every event in the demo has a plain-language audit narrative naming the triggered policy and regulation, and the audit log chains each entry to the one before it so edits show.",
    },
    {
        question: "How do I get involved?",
        answer: "Explore the demo, then get in touch. We're looking for a few design partners to shape the gateway and pilot it on real traffic.",
    },
];

export function Faq() {
    return (
        <Section id="faq" tone="raised">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
                <div>
                    <Eyebrow>FAQ</Eyebrow>
                    <h2 data-split>
                        Questions, <span className="text-subtle">answered.</span>
                    </h2>
                </div>
                <Accordion type="single" collapsible defaultValue={FAQS[0].question}>
                    {FAQS.map((faq) => (
                        <AccordionItem key={faq.question} value={faq.question} className="last:border-b">
                            <AccordionTrigger className="min-h-[4.5rem] items-center py-5 text-lg font-normal hover:no-underline">
                                {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="max-w-[38.75rem] pb-6 text-[0.9375rem] leading-relaxed text-muted-foreground">
                                {faq.answer}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </div>
        </Section>
    );
}
