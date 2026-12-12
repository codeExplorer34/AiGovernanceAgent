import React, { useId, useState } from "react";
import { cn } from "../../../lib/utils";
import { mockMetrics } from "../../mock-data";
import { Section, SectionHeading } from "../Section";

type Verdict = "Allowed" | "Flagged" | "Blocked";

interface RequestRow {
    time: string;
    team: string;
    model: string;
    policy: string;
    verdict: Verdict;
    /** The row the panel footer explains */
    explained?: boolean;
}

const VERDICT_STYLE: Record<Verdict, { mark: string; className: string }> = {
    Allowed: { mark: "●", className: "text-dusk" },
    Flagged: { mark: "▲", className: "text-ember-soft" },
    Blocked: { mark: "■", className: "text-[#ff9d7a]" },
};

/** Sample rows for the product preview, not real traffic */
const REQUESTS: readonly RequestRow[] = [
    { time: "14:02:11", team: "Claims", model: "gpt-4o", policy: "—", verdict: "Allowed" },
    { time: "14:02:09", team: "Support", model: "claude-sonnet", policy: "pii.redact", verdict: "Flagged", explained: true },
    { time: "14:02:04", team: "Finance", model: "gemini-pro", policy: "data.export", verdict: "Blocked" },
    { time: "14:01:58", team: "Legal", model: "gpt-4o", policy: "—", verdict: "Allowed" },
    { time: "14:01:52", team: "Marketing", model: "unapproved ext.", policy: "shadow.ai", verdict: "Flagged" },
];

const POLICIES = [
    { id: "P-102", name: "GDPR data handling", scope: "All teams", hits: "1,204 checks today" },
    { id: "P-210", name: "SOX financial records", scope: "Finance", hits: "318 checks today" },
    { id: "P-305", name: "HIPAA patient data", scope: "Claims, Support", hits: "642 checks today" },
    { id: "P-411", name: "Source code egress", scope: "Engineering", hits: "97 checks today" },
];

const DETECTIONS = [
    { tool: "Browser extension", seen: "14 people", status: "Unapproved", className: "text-[#ff9d7a]" },
    { tool: "Direct API key", seen: "2 services", status: "In review", className: "text-ember-soft" },
    { tool: "Personal chat account", seen: "9 people", status: "Unapproved", className: "text-[#ff9d7a]" },
    { tool: "Notebook plug-in", seen: "3 people", status: "Approved", className: "text-dusk" },
];

function PanelHeader({ title, meta }: { title: string; meta: string }) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 text-[0.8125rem] text-muted-foreground md:px-6">
            <span className="flex items-center gap-2.5">
                <span className="size-1.5 rounded-full bg-ember" aria-hidden="true" />
                {title}
            </span>
            <span className="font-mono text-subtle">{meta}</span>
        </div>
    );
}

function PanelFooter({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <p className="mt-auto border-t border-white/10 px-5 py-4 text-sm text-[#dfe5ec] md:px-6">
            <span className="text-ember-soft">{label}</span> {children}
        </p>
    );
}

function RequestsPanel() {
    return (
        <>
            <PanelHeader title="Live requests" meta="all teams · last 5 min" />
            <div className="overflow-x-auto">
                <table className="w-full min-w-[32rem] border-collapse text-left">
                    <thead>
                        <tr className="text-[0.6875rem] uppercase tracking-[0.06em] text-subtle">
                            <th className="px-5 py-3.5 font-medium md:px-6">Time</th>
                            <th className="px-2 py-3.5 font-medium">Team</th>
                            <th className="px-2 py-3.5 font-medium">Model</th>
                            <th className="px-2 py-3.5 font-medium">Policy</th>
                            <th className="px-5 py-3.5 text-right font-medium md:px-6">Verdict</th>
                        </tr>
                    </thead>
                    <tbody className="font-mono text-[0.8125rem] text-[#dfe5ec]">
                        {REQUESTS.map((row) => (
                            <tr key={row.time} className={cn("border-t border-white/[0.07]", row.explained && "bg-ember/[0.08]")}>
                                <td className="px-5 py-3.5 text-muted-foreground md:px-6">{row.time}</td>
                                <td className="px-2 py-3.5">{row.team}</td>
                                <td className="px-2 py-3.5">{row.model}</td>
                                <td className={cn("px-2 py-3.5", row.policy === "—" && "text-muted-foreground")}>{row.policy}</td>
                                <td className={cn("px-5 py-3.5 text-right md:px-6", VERDICT_STYLE[row.verdict].className)}>
                                    <span aria-hidden="true">{VERDICT_STYLE[row.verdict].mark}</span> {row.verdict}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <PanelFooter label="Why flagged:">
                the prompt held a customer’s policy number. SURO redacted it before it reached the model.
            </PanelFooter>
        </>
    );
}

function PoliciesPanel() {
    return (
        <>
            <PanelHeader title="Active policies" meta="enforced on every call" />
            <ul className="divide-y divide-white/[0.07]">
                {POLICIES.map((policy) => (
                    <li key={policy.id} className="flex items-center justify-between gap-4 px-5 py-4 md:px-6">
                        <div>
                            <p className="font-mono text-[0.6875rem] text-subtle">{policy.id}</p>
                            <p className="text-[0.9375rem]">{policy.name}</p>
                        </div>
                        <div className="text-right text-[0.8125rem] text-muted-foreground">
                            <p>{policy.scope}</p>
                            <p className="font-mono text-subtle">{policy.hits}</p>
                        </div>
                    </li>
                ))}
            </ul>
            <PanelFooter label="Mapped to:">GDPR Art. 5, SOX 404 and HIPAA 164.312, with every hit written to the audit log.</PanelFooter>
        </>
    );
}

function ShadowAiPanel() {
    return (
        <>
            <PanelHeader title="Shadow AI" meta="new this week" />
            <ul className="divide-y divide-white/[0.07]">
                {DETECTIONS.map((detection) => (
                    <li key={detection.tool} className="flex items-center justify-between gap-4 px-5 py-4 md:px-6">
                        <div>
                            <p className="text-[0.9375rem]">{detection.tool}</p>
                            <p className="text-[0.8125rem] text-muted-foreground">Used by {detection.seen}</p>
                        </div>
                        <span className={cn("text-[0.8125rem]", detection.className)}>{detection.status}</span>
                    </li>
                ))}
            </ul>
            <PanelFooter label="This week:">
                {mockMetrics.total_requests.toLocaleString("en-US")} requests checked, with every unapproved tool traced to a team.
            </PanelFooter>
        </>
    );
}

const SHIFTS = [
    {
        title: "See every request",
        text: "One view of every model call across teams, apps and vendors, with live risk posture and a Governance Score.",
        panel: <RequestsPanel />,
    },
    {
        title: "Enforce policy as code",
        text: "Write a rule once, map it to a regulation, and SURO applies it the same way to every request, every time.",
        panel: <PoliciesPanel />,
    },
    {
        title: "Find Shadow AI",
        text: "Surface unapproved tools, extensions and direct API use, see who is using them, and approve or block in one click.",
        panel: <ShadowAiPanel />,
    },
];

export function Platform() {
    const [active, setActive] = useState(0);
    const baseId = useId();

    return (
        <Section id="platform">
            <SectionHeading eyebrow="What SURO does" title="One control plane." quiet="Every model call." />
            <div className="mt-14 grid items-stretch gap-10 md:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
                <div role="tablist" aria-orientation="vertical" aria-label="What SURO does" className="flex flex-col">
                    {SHIFTS.map((shift, index) => {
                        const selected = index === active;
                        return (
                            <button
                                key={shift.title}
                                id={`${baseId}-tab-${index}`}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                aria-controls={`${baseId}-panel`}
                                onClick={() => setActive(index)}
                                className="group grid grid-cols-[3rem_minmax(0,1fr)] border-t border-white/[0.12] py-7 text-left last:border-b"
                            >
                                <span
                                    className={cn(
                                        "pt-2.5 font-mono text-[0.8125rem] transition-colors",
                                        selected ? "text-ember" : "text-subtle group-hover:text-muted-foreground"
                                    )}
                                >
                                    0{index + 1}
                                </span>
                                <span>
                                    <span
                                        className={cn(
                                            "block font-serif text-[1.875rem] leading-tight transition-colors",
                                            selected ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                                        )}
                                    >
                                        {shift.title}
                                    </span>
                                    <span
                                        className={cn(
                                            "mt-2.5 block text-base transition-colors",
                                            selected ? "text-[#b6c0cd]" : "text-subtle"
                                        )}
                                    >
                                        {shift.text}
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </div>
                <div
                    id={`${baseId}-panel`}
                    role="tabpanel"
                    aria-labelledby={`${baseId}-tab-${active}`}
                    className="glass flex min-h-[26rem] min-w-0 flex-col overflow-hidden rounded-[1.25rem]"
                >
                    {SHIFTS[active].panel}
                </div>
            </div>
        </Section>
    );
}
