import React from "react";
import { Link } from "react-router-dom";
import { Button } from "../../ui/button";
import { Section, SectionHeading } from "../Section";

const CAPABILITIES = [
    { title: "Executive dashboard", text: "Requests, decisions, risk posture and a single Governance Score." },
    { title: "Audit narratives", text: "Plain-language reasoning for every allowed, flagged or blocked event." },
    { title: "Policy enforcement", text: "Rules mapped to GDPR, SOX, HIPAA and GLBA, with violation tracking." },
    { title: "Shadow AI detection", text: "Unapproved tools, extensions and API keys, attributed to a person." },
    { title: "Audit logs & reports", text: "An immutable trail with retention rules and one-click framework reports." },
    { title: "Risk calculator", text: "Estimate liability and risk reduction, weighted for your industry." },
];

export function ControlPlane() {
    return (
        <Section tone="raised">
            <SectionHeading
                eyebrow="One control plane"
                title="Risk, security and audit."
                quiet="Finally looking at the same screen."
            />
            <div className="mt-14 grid gap-10 md:mt-[4.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
                <div className="relative flex min-h-[28rem] flex-col justify-end overflow-hidden rounded-[1.25rem] p-7 md:p-9 lg:min-h-full">
                    <img
                        src="/images/redesign/bento-canyon-dusk.jpg"
                        alt=""
                        data-parallax
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-40% to-background/90" />
                    <p className="relative font-serif text-4xl leading-[1.15]">
                        Every team.
                        <br />
                        One source of truth.
                    </p>
                    <Button asChild size="pill" className="relative mt-7 self-start">
                        <Link to="/dashboard">View demo</Link>
                    </Button>
                </div>
                <ol className="grid content-start sm:grid-cols-2 sm:gap-x-10">
                    {CAPABILITIES.map(({ title, text }, index) => (
                        <li key={title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-t border-white/[0.12] py-7">
                            <span className="pt-1 font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</span>
                            <div>
                                <h3 className="font-sans text-lg font-medium tracking-normal">{title}</h3>
                                <p className="mt-2 text-[0.9375rem] text-muted-foreground">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </Section>
    );
}
