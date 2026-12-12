import React from "react";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "../Logo";
import { Section, SectionHeading } from "../Section";

/** Each row pairs today's problem with what SURO does about it */
const CHANGES = [
    { today: "Policies live in documents nobody reads", suro: "Policy as code, enforced on every call" },
    { today: "No idea which AI tools teams really use", suro: "Shadow AI found and attributed to a person" },
    { today: "Logs without reasons", suro: "A plain-language reason for every decision" },
    { today: "Audits take weeks of reconstruction", suro: "The regulator's \"why\" in under 30 seconds" },
    { today: "Rules applied differently team to team", suro: "One standard across every team" },
    { today: "Sensitive data leaves through prompts", suro: "PII, financial data and IP stopped at the prompt" },
];

export function Comparison() {
    return (
        <Section className="md:py-40">
            <SectionHeading eyebrow="Why SURO" align="center" title="Static policies fall short." quiet="Here's what changes." />
            <div className="glass mx-auto mt-14 max-w-[62.5rem] overflow-hidden rounded-[1.25rem] md:mt-[4.5rem]">
                <div className="hidden grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] border-b border-white/10 px-8 py-5 text-[0.8125rem] uppercase tracking-[0.08em] md:grid">
                    <span className="text-subtle">Governance today</span>
                    <span />
                    <span className="flex items-center gap-2 text-ember-soft">
                        <LogoMark size={20} className="text-foreground" />
                        With SURO
                    </span>
                </div>
                <ul>
                    {CHANGES.map((change) => (
                        <li
                            key={change.today}
                            className="grid gap-2 border-b border-white/[0.07] px-6 py-6 last:border-b-0 md:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] md:items-center md:gap-0 md:px-8"
                        >
                            <span className="text-[0.9375rem] text-subtle line-through decoration-white/20">{change.today}</span>
                            <ArrowRight className="hidden size-4 text-ember md:block" strokeWidth={1.5} aria-hidden="true" />
                            <span className="font-serif text-[1.375rem] leading-snug md:text-2xl">{change.suro}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </Section>
    );
}
