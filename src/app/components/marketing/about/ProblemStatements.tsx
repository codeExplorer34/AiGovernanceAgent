import React from "react";
import { Eyebrow, Section } from "../Section";

const STATEMENTS = [
    {
        lead: "Zero Trust checks credentials.",
        rest: "An agent with valid keys can still make a call that breaks your intent, and nothing flags it.",
    },
    {
        lead: "Policies are PDFs.",
        rest: "Models change every quarter, and the rules written for last year's model quietly stop applying.",
    },
    {
        lead: "Agents act on their own.",
        rest: "Nobody scores what they do against what they were asked to do.",
    },
    {
        lead: "Identities multiply.",
        rest: "Every cloud adds service accounts, keys and bots that no single team can see.",
    },
];

/** The problem, told as four two-tone statements instead of cards. */
export function ProblemStatements() {
    return (
        <Section>
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-20">
                <div className="lg:sticky lg:top-32 lg:self-start">
                    <Eyebrow>The problem</Eyebrow>
                    <h2 data-split className="text-[clamp(2.25rem,4vw,3rem)]">
                        Your security stack sees the door. <span className="text-subtle">Not what walks through it.</span>
                    </h2>
                </div>
                <ul>
                    {STATEMENTS.map((statement) => (
                        <li
                            key={statement.lead}
                            className="border-b border-white/[0.12] py-9 font-serif text-[clamp(1.625rem,2.6vw,2.125rem)] leading-[1.25] first:pt-0 last:border-b-0 last:pb-0"
                        >
                            {statement.lead} <span className="text-[#6f7b8c]">{statement.rest}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </Section>
    );
}
