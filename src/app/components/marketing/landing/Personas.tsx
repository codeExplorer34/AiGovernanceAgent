import React from "react";
import { Section, SectionHeading } from "../Section";

const PERSONAS = [
    { title: "Risk & compliance", text: "Continuous oversight and regulatory mapping, not quarterly spot checks." },
    { title: "CISOs & security", text: "Shadow AI and shadow MCP found, and proof of what each AI vendor does with your data." },
    { title: "Auditors & regulators", text: "Traceable, non-technical narratives on a trail that shows edits." },
    { title: "Engineering & product", text: "Clear guardrails that don't slow shipping down." },
];

export function Personas() {
    return (
        <Section className="border-y border-border md:py-[7.5rem]">
            <SectionHeading eyebrow="Built for" title="The people who answer" quiet="when AI goes wrong." />
            <div className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 md:mt-[4.5rem] lg:grid-cols-4">
                {PERSONAS.map((persona, index) => (
                    <div key={persona.title}>
                        <p className="mb-4 font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</p>
                        <h3 className="text-[1.375rem]">{persona.title}</h3>
                        <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">{persona.text}</p>
                    </div>
                ))}
            </div>
        </Section>
    );
}
