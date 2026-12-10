import React from "react";
import { mockMetrics } from "../../mock-data";
import { Section, SectionHeading } from "../Section";

const DECISION_SPLIT = [
    { label: "Allowed", count: mockMetrics.allowed_count, color: "bg-allowed" },
    { label: "Flagged", count: mockMetrics.flagged_count, color: "bg-flagged" },
    { label: "Blocked", count: mockMetrics.blocked_count, color: "bg-blocked" },
];

const POLICIES = [
    { id: "P-102", name: "GDPR data handling" },
    { id: "P-210", name: "SOX financial records" },
];

const DETECTIONS = [
    { tool: "Browser extension", status: "Unapproved", color: "bg-blocked" },
    { tool: "Direct API key", status: "In review", color: "bg-flagged" },
    { tool: "Personal chat account", status: "Unapproved", color: "bg-blocked" },
];

function RequestsPreview() {
    return (
        <>
            <p className="text-xs text-muted-foreground">Total AI requests · 7 days</p>
            <p className="mb-4 mt-1.5 font-serif text-4xl leading-none tabular-nums">
                {mockMetrics.total_requests.toLocaleString("en-US")}
            </p>
            <div className="flex h-2 gap-0.5">
                {DECISION_SPLIT.map((part) => (
                    <div
                        key={part.label}
                        className={`${part.color} first:rounded-l last:rounded-r`}
                        style={{ flexGrow: part.count, flexBasis: 0 }}
                    />
                ))}
            </div>
            <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
                {DECISION_SPLIT.map((part) => (
                    <span key={part.label} className="inline-flex items-center gap-1.5">
                        <span className={`size-1.5 rounded-full ${part.color}`} />
                        {part.label}
                    </span>
                ))}
            </div>
        </>
    );
}

function PoliciesPreview() {
    return (
        <div className="divide-y divide-border">
            {POLICIES.map((policy) => (
                <div key={policy.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                    <div>
                        <p className="font-mono text-[0.6875rem] text-muted-foreground">{policy.id}</p>
                        <p className="text-sm font-medium">{policy.name}</p>
                    </div>
                    <span aria-hidden="true" className="relative h-5 w-9 rounded-full bg-primary">
                        <span className="absolute right-0.5 top-0.5 size-4 rounded-full bg-white" />
                    </span>
                </div>
            ))}
        </div>
    );
}

function ShadowAiPreview() {
    return (
        <>
            <p className="mb-3 text-xs text-muted-foreground">Shadow AI · new this week</p>
            {DETECTIONS.map((detection) => (
                <div key={detection.tool} className="flex justify-between py-1.5 text-sm">
                    <span>{detection.tool}</span>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <span className={`size-1.5 rounded-full ${detection.color}`} />
                        {detection.status}
                    </span>
                </div>
            ))}
        </>
    );
}

const SHIFTS = [
    {
        title: "See every request",
        text: "One view of every model call across teams, apps and vendors, with live risk posture and a Governance Score.",
        preview: <RequestsPreview />,
    },
    {
        title: "Enforce policy as code",
        text: "Write a rule once, map it to a regulation, and SURO applies it the same way to every request, every time.",
        preview: <PoliciesPreview />,
    },
    {
        title: "Find Shadow AI",
        text: "Surface unapproved tools, extensions and direct API use, see who is using them, and approve or block in one click.",
        preview: <ShadowAiPreview />,
    },
];

export function Platform() {
    return (
        <Section id="platform" tone="raised">
            <SectionHeading
                eyebrow="What SURO does"
                title="Three shifts in how you govern AI."
                quiet="From policy on paper to policy in production."
            />
            <div className="mt-14 grid gap-5 md:mt-[4.5rem] lg:grid-cols-3">
                {SHIFTS.map((shift) => (
                    <article key={shift.title} className="overflow-hidden rounded-[1.25rem] border border-border bg-card">
                        <div className="flex h-60 items-center bg-background p-6 md:p-7">
                            <div className="w-full rounded-[0.875rem] border border-border bg-popover p-5">{shift.preview}</div>
                        </div>
                        <div className="px-7 pb-8 pt-7">
                            <h3>{shift.title}</h3>
                            <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">{shift.text}</p>
                        </div>
                    </article>
                ))}
            </div>
        </Section>
    );
}
