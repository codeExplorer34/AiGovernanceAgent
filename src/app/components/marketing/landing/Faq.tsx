import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../ui/accordion";
import { Eyebrow, Section } from "../Section";

const FAQS = [
    {
        question: "How is SURO different from a model provider's safety settings?",
        answer: "Provider settings cover one vendor. SURO sits across every model and app your teams use, applies your own policies consistently, and records why each decision was made.",
    },
    {
        question: "Does SURO slow down our AI applications?",
        answer: "Policy checks run inline and are designed to add minimal latency. Engineering teams get predictable guardrails without changing their workflow.",
    },
    {
        question: "Which regulations does SURO map to?",
        answer: "GDPR, SOX, HIPAA and GLBA out of the box, plus internal IP and privilege controls you define.",
    },
    {
        question: "How does Shadow AI detection work?",
        answer: "SURO surfaces AI tools, browser extensions and direct API usage outside approved workflows, attributed to the source app and user, so you can approve or block them.",
    },
    {
        question: "Can auditors use SURO directly?",
        answer: "Yes. Every event has a plain-language audit narrative with the triggered policy and regulation, written for non-technical readers.",
    },
    {
        question: "Where is our data stored?",
        answer: "Deploy SURO in your own VPC on AWS or Azure, or pin data to a region (EU, US or APAC) to meet residency requirements.",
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
