import React from "react";
import { Check, Minus } from "lucide-react";
import { Logo } from "../Logo";
import { Section, SectionHeading } from "../Section";

const TODAY = [
    "Policies live in documents nobody reads",
    "No idea which AI tools teams really use",
    "Logs without reasons",
    "Audits take weeks of reconstruction",
    "Rules applied differently team to team",
    "Sensitive data leaves through prompts",
];

const WITH_SURO = [
    "Policy as code, enforced on every call",
    "Shadow AI found and attributed",
    "A plain-language reason for every decision",
    "The regulator's \"why\" in under 30 seconds",
    "One standard across every team",
    "PII, financial data and IP stopped at the prompt",
];

export function Comparison() {
    return (
        <Section className="md:py-40">
            <SectionHeading eyebrow="Why SURO" align="center" title="Static policies fall short." quiet="Here's what changes." />
            <div className="mx-auto mt-14 grid max-w-[62.5rem] gap-5 md:mt-[4.5rem] md:grid-cols-2">
                <div className="rounded-[1.25rem] border border-border p-7 md:p-10">
                    <h3 className="mb-7 font-sans text-xl font-medium tracking-normal text-muted-foreground">Governance today</h3>
                    <ul className="flex flex-col gap-[1.125rem] text-[0.9375rem] text-muted-foreground">
                        {TODAY.map((item) => (
                            <li key={item} className="flex gap-3">
                                <Minus className="mt-1 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="rounded-[1.25rem] border border-border bg-dusk-deep p-7 md:p-10">
                    <h3 className="mb-7 flex items-center gap-2.5 font-sans text-xl font-medium tracking-normal">
                        <Logo markOnly />
                        With SURO
                    </h3>
                    <ul className="flex flex-col gap-[1.125rem] text-[0.9375rem]">
                        {WITH_SURO.map((item) => (
                            <li key={item} className="flex gap-3">
                                <Check className="mt-1 size-4 shrink-0 text-ember" strokeWidth={1.75} aria-hidden="true" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </Section>
    );
}
