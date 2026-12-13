import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../ui/accordion";
import { Eyebrow, Section } from "../Section";

const FAQS = [
    {
        question: "Is SURO live today?",
        answer: "SURO is an MVP. The governance console, Policy Playground and risk calculator work today on sample data. The gateway that enforces policy on real model traffic is what we're building next.",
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
