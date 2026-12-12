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

export function WhyNow() {
    return (
        <Section>
            <div className="grid gap-5 md:grid-cols-3">
                {FACTS.map((fact) => (
                    <div
                        key={fact.figure}
                        className="flex min-h-[17rem] flex-col justify-between glass rounded-[1.25rem] p-8"
                    >
                        <p className="font-serif text-[6rem] leading-none">{fact.figure}</p>
                        <p className="mt-10 text-[0.9375rem] text-muted-foreground">
                            {fact.text} <span className="text-foreground">{fact.point}</span>
                        </p>
                    </div>
                ))}
            </div>
        </Section>
    );
}
