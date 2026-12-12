import React from "react";
import { Section } from "../Section";

const FACTS = [
    {
        figure: "30s",
        text: "The time it should take to answer a regulator's \"why\".",
        point: "SURO is designed around it.",
    },
    {
        figure: "3",
        text: "Outcomes for every request, each with a reason in plain language:",
        point: "allowed, flagged or blocked.",
    },
    {
        figure: "5",
        text: "Frameworks mapped out of the box:",
        point: "GDPR, SOX, HIPAA, GLBA and your internal IP controls.",
    },
];

/** Three numbers that frame the product, set as one ruled row rather than separate boxes. */
export function WhyNow() {
    return (
        <Section>
            <dl className="grid border-y border-white/[0.12] md:grid-cols-3">
                {FACTS.map((fact) => (
                    <div
                        key={fact.figure}
                        className="flex flex-col justify-between gap-8 border-white/[0.12] py-10 md:px-10 md:py-14 md:first:pl-0 md:last:pr-0 [&:not(:last-child)]:border-b md:[&:not(:last-child)]:border-b-0 md:[&:not(:last-child)]:border-r"
                    >
                        <dt className="font-serif text-[clamp(4.5rem,9vw,7.5rem)] leading-none tracking-tight">{fact.figure}</dt>
                        <dd className="max-w-[20rem] text-[0.9375rem] text-muted-foreground">
                            {fact.text} <span className="text-foreground">{fact.point}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </Section>
    );
}
