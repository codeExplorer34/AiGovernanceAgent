import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { Section, SectionHeading } from "../Section";

function Sensitive({ children }: { children: React.ReactNode }) {
    return <mark className="rounded bg-ember/20 px-1 text-ember-soft">{children}</mark>;
}

function Redacted({ children }: { children: React.ReactNode }) {
    return <span className="text-subtle">{children}</span>;
}

interface Stage {
    step: string;
    caption: React.ReactNode;
    sample: React.ReactNode;
    marker: string;
    tone: string;
    mono: boolean;
    highlight?: boolean;
}

/** A sample request, shown at each stage it passes through */
const STAGES: readonly Stage[] = [
    {
        step: "Intercept",
        caption: "A claims handler sends this to gpt-4o.",
        sample: (
            <>
                Summarise claim 48213 for <Sensitive>Jane Okafor</Sensitive>, policy <Sensitive>7731-22-0918</Sensitive>
            </>
        ),
        marker: "rounded-full border-2 border-dusk",
        tone: "text-dusk",
        mono: true,
    },
    {
        step: "Enforce",
        caption: (
            <>
                Rule <span className="font-mono text-foreground">pii.redact</span> matches a name and a policy number.
            </>
        ),
        sample: (
            <>
                Summarise claim 48213 for <Redacted>[NAME]</Redacted>, policy <Redacted>[POLICY_ID]</Redacted>
            </>
        ),
        marker: "rounded-full bg-ember",
        tone: "text-ember-soft",
        mono: true,
        highlight: true,
    },
    {
        step: "Explain",
        caption: "The audit log gets a sentence a regulator can read.",
        sample: (
            <>
                <span className="text-ember-soft">Flagged, then allowed.</span> A customer name and policy number were removed before the
                prompt reached gpt-4o, under GDPR Art. 5.
            </>
        ),
        marker: "rounded-sm bg-foreground",
        tone: "text-foreground",
        mono: false,
    },
];

/** How SURO works, told by following one prompt through each stage. */
export function PromptJourney() {
    return (
        <Section>
            <SectionHeading eyebrow="How it works" align="center" title="One prompt," quiet="followed through SURO." />
            <div className="glass mt-14 overflow-hidden rounded-[1.5rem] md:mt-16">
                <ol className="grid lg:grid-cols-3">
                    {STAGES.map((stage, index) => (
                        <li
                            key={stage.step}
                            className={cn(
                                "flex flex-col gap-5 border-white/[0.08] p-7 md:p-8 [&:not(:last-child)]:border-b lg:[&:not(:last-child)]:border-b-0 lg:[&:not(:last-child)]:border-r",
                                stage.highlight && "bg-ember/[0.05]"
                            )}
                        >
                            <p className={cn("flex items-center gap-2.5 text-sm", stage.tone)}>
                                <span aria-hidden="true" className={cn("size-2.5", stage.marker)} />
                                {index + 1} · {stage.step}
                            </p>
                            <p className="text-[0.9375rem] text-[#b6c0cd]">{stage.caption}</p>
                            <p
                                className={cn(
                                    "rounded-2xl bg-background/60 p-5 leading-relaxed text-[#dfe5ec]",
                                    stage.mono ? "font-mono text-[0.8125rem]" : "text-sm"
                                )}
                            >
                                {stage.sample}
                            </p>
                        </li>
                    ))}
                </ol>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-7 py-4 font-mono text-xs text-subtle md:px-8">
                    <span>req_8f2c41 · claims · gpt-4o</span>
                    <span>sample request</span>
                </div>
            </div>
            <div className="mt-8 flex justify-center">
                <Link
                    to="/standards"
                    className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ember transition-colors hover:text-ember-soft"
                >
                    Read the protocol specs <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
            </div>
        </Section>
    );
}
