import React from "react";
import { Link } from "react-router-dom";
import { Calculator, FileText, LayoutDashboard, ScrollText, Search, ShieldCheck } from "lucide-react";
import { Button } from "../../ui/button";
import { Section, SectionHeading } from "../Section";

const CAPABILITIES = [
    { icon: LayoutDashboard, title: "Executive dashboard", text: "Requests, decisions, risk posture and a single Governance Score." },
    { icon: FileText, title: "Audit narratives", text: "Plain-language reasoning for every allowed, flagged or blocked event." },
    { icon: ShieldCheck, title: "Policy enforcement", text: "Rules mapped to GDPR, SOX, HIPAA and GLBA, with violation tracking." },
    { icon: Search, title: "Shadow AI detection", text: "Unapproved tools, extensions and API keys, attributed to a person." },
    { icon: ScrollText, title: "Audit logs & reports", text: "An immutable trail with retention rules and one-click framework reports." },
    { icon: Calculator, title: "Risk calculator", text: "Estimate liability and risk reduction, weighted for your industry." },
];

export function ControlPlane() {
    return (
        <Section tone="raised">
            <SectionHeading
                eyebrow="One control plane"
                title="Risk, security and audit."
                quiet="Finally looking at the same screen."
            />
            <div className="mt-14 grid gap-5 md:mt-[4.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                <div className="relative flex min-h-[30rem] flex-col justify-end overflow-hidden rounded-[1.25rem] border border-border p-7 md:p-9 lg:min-h-[35rem]">
                    <img
                        src="/images/redesign/bento-canyon-dusk.jpg"
                        alt=""
                        data-parallax
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-b from-transparent from-40% to-background/90"
                    />
                    <p className="relative font-serif text-4xl leading-[1.15]">
                        Every team.
                        <br />
                        One source of truth.
                    </p>
                    <Button asChild size="pill" className="relative mt-7 self-start">
                        <Link to="/dashboard">View demo</Link>
                    </Button>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                    {CAPABILITIES.map(({ icon: Icon, title, text }) => (
                        <div key={title} className="rounded-[1.25rem] border border-border bg-card p-7">
                            <Icon className="size-[1.375rem] text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
                            <h3 className="mt-6 font-sans text-[1.0625rem] font-medium tracking-normal">{title}</h3>
                            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
                        </div>
                    ))}
                </div>
            </div>
        </Section>
    );
}
