import React, { useState } from "react";
import { format } from "date-fns";
import { Check, Download, Sparkles, ArrowUpRight, Send } from "lucide-react";
import { toast } from "sonner";
import { downloadTextFile, useGovernance } from "../governance-context";
import type { AIEvent, DecisionType, ShadowAIDetection } from "../types";
import type { DecisionFilter, TimeFilter } from "../suro-dashboard";
import type { ViewId } from "./Header";
import { DailyVolume, OutcomeArcs } from "./OverviewCharts";
import { Avatar, Chip, EmberPanel, PageHeader, Panel, PanelHeader, PillButton, RiskChip, TD, TH, fmt, nameOf, pct } from "./ui";
import { RelativeTime } from "./RelativeTime";
import { EmptyState } from "./states";

// Week-on-week changes for the sample period; the sample data carries only the total's change
const CHANGE = { flagged: 15.3, blocked: -5.4 } as const;

const PERIODS: readonly { value: TimeFilter; label: string }[] = [
    { value: "today", label: "Today" },
    { value: "7days", label: "Last 7 days" },
    { value: "30days", label: "Last 30 days" },
];

interface OverviewViewProps {
    timeFilter: TimeFilter;
    onTimeFilterChange: (filter: TimeFilter) => void;
    onEventClick: (event: AIEvent) => void;
    onDrillDown: (filter: DecisionFilter) => void;
    onNavigate: (view: ViewId) => void;
    onSearch: (query: string) => void;
}

const signed = (value: number) => `${value > 0 ? "+" : "−"}${Math.abs(value)}%`;

function ArrowLink({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <PillButton variant="solid" aria-label={label} onClick={onClick} className="w-10 px-0">
            <ArrowUpRight aria-hidden="true" />
        </PillButton>
    );
}

interface ReviewsProps {
    events: readonly AIEvent[];
    tools: readonly ShadowAIDetection[];
    onEventClick: (event: AIEvent) => void;
    onNavigate: (view: ViewId) => void;
}

function ReviewsTable({ events, tools, onEventClick, onNavigate }: ReviewsProps) {
    const { reviewFlaggedEvent, updateShadowAIStatus, freshEventIds } = useGovernance();
    const high = events.filter((e) => e.risk_level === "High").length + tools.filter((t) => t.risk_level === "High").length;

    const allow = (event: AIEvent) => {
        reviewFlaggedEvent(event.event_id, "Approved", "Allowed from the overview.");
        toast.success(`${event.event_id} allowed and written to the audit log.`);
    };
    const approve = (tool: ShadowAIDetection) => {
        updateShadowAIStatus(tool.detection_id, "Approved", `Approved ${tool.tool_name} from the overview.`);
        toast.success(`${tool.tool_name} approved and written to the audit log.`);
    };

    return (
        <Panel id="reviews">
            <PanelHeader title="Reviews waiting on you">
                <Chip className="mr-auto">{events.length + tools.length} pending · {high} high risk</Chip>
                <button type="button" onClick={() => onNavigate("ai-activity")} className="text-sm font-medium text-[var(--d-text-2)] hover:text-foreground">
                    View all
                </button>
            </PanelHeader>
            {events.length + tools.length === 0 ? (
                <EmptyState
                    icon={<Check className="size-5" aria-hidden="true" />}
                    title="All caught up"
                    text="Nothing is waiting. New flagged requests and tools will show up here."
                />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] border-separate border-spacing-0">
                        <thead>
                            <tr>
                                <th scope="col" className={`${TH} w-[26%]`}>Item</th>
                                <th scope="col" className={`${TH} w-[24%]`}>Team / app</th>
                                <th scope="col" className={`${TH} w-[20%]`}>Requested by</th>
                                <th scope="col" className={`${TH} w-[11%]`}>Risk</th>
                                <th scope="col" className={`${TH} w-[19%] text-right`}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.map((event) => (
                                <tr key={event.event_id} className={freshEventIds.has(event.event_id) ? "suro-row-flash" : undefined}>
                                    <td className={TD}>
                                        <p className="font-medium">Flagged request</p>
                                        <Chip tone="flagged" className="mt-1 font-mono">{event.policy_triggered} · {event.event_id}</Chip>
                                    </td>
                                    <td className={TD}>
                                        <p>{event.team}</p>
                                        <p className="text-xs text-muted-foreground">{event.app} → {event.model}</p>
                                    </td>
                                    <td className={TD}>
                                        <div className="flex items-center gap-2.5">
                                            <Avatar name={event.user ?? event.team} />
                                            <div>
                                                <p>{event.user ? nameOf(event.user) : event.team}</p>
                                                <p className="text-xs text-muted-foreground"><RelativeTime iso={event.timestamp} /></p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className={TD}><RiskChip risk={event.risk_level} /></td>
                                    <td className={`${TD} text-right`}>
                                        <div className="inline-flex gap-2">
                                            <PillButton onClick={() => onEventClick(event)}>Review</PillButton>
                                            <PillButton variant="solid" onClick={() => allow(event)}>✓ Allow</PillButton>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {tools.map((tool) => (
                                <tr key={tool.detection_id}>
                                    <td className={TD}>
                                        <p className="font-medium">New AI tool</p>
                                        <Chip className="mt-1 font-mono">{tool.detection_id}</Chip>
                                    </td>
                                    <td className={TD}>
                                        <p>{tool.tool_name}</p>
                                        <p className="text-xs text-muted-foreground">{tool.source_app} · {fmt(tool.request_count)} requests</p>
                                    </td>
                                    <td className={TD}>
                                        <div className="flex items-center gap-2.5">
                                            <Avatar name={tool.user} />
                                            <div>
                                                <p>{nameOf(tool.user)}</p>
                                                <p className="text-xs text-muted-foreground">Under review</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className={TD}><RiskChip risk={tool.risk_level} /></td>
                                    <td className={`${TD} text-right`}>
                                        <div className="inline-flex gap-2">
                                            <PillButton onClick={() => onNavigate("shadow-ai")}>Review</PillButton>
                                            <PillButton variant="solid" onClick={() => approve(tool)}>✓ Approve</PillButton>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </Panel>
    );
}

export function OverviewView({ timeFilter, onTimeFilterChange, onEventClick, onDrillDown, onNavigate, onSearch }: OverviewViewProps) {
    const { metrics, events, shadowAI, settings, usageTrends } = useGovernance();
    const [question, setQuestion] = useState("");
    const { total_requests: total, allowed_count: allowed, flagged_count: flagged, blocked_count: blocked } = metrics;
    const held = flagged + blocked;
    const days = timeFilter === "today" ? usageTrends.slice(-1) : usageTrends;
    const periodLabel = PERIODS.find((p) => p.value === timeFilter)?.label ?? "Last 7 days";

    const pendingEvents = events.filter((e) => e.decision === "Flagged" && (e.review_status ?? "Pending") === "Pending");
    const reviewTools = shadowAI.filter((s) => s.status === "Under Review");
    const topFlagged = pendingEvents.find((e) => e.risk_level === "High") ?? pendingEvents[0];

    const exportReport = () => {
        const report = { generated_at: new Date().toISOString(), organization: settings.organization_name, period: periodLabel, metrics };
        downloadTextFile(`suro-overview-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(report, null, 2), "application/json");
        toast.success("Overview report downloaded.");
    };

    return (
        <>
            <PageHeader
                title="Governance overview"
                lead={`${settings.organization_name} · ${format(new Date(), "EEEE, MMM d")}`}
                stats={[
                    { label: "Requests checked", value: fmt(total), note: <Chip tone="allowed">{signed(metrics.total_requests_change)}</Chip> },
                    { label: "Allowed", value: pct(allowed, total), note: <span className="text-xs text-muted-foreground">{fmt(allowed)}</span> },
                    { label: "Flagged", value: fmt(flagged), note: <Chip tone="flagged">{signed(CHANGE.flagged)}</Chip> },
                    { label: "Blocked", value: fmt(blocked), note: <Chip tone="allowed">{signed(CHANGE.blocked)}</Chip> },
                ]}
            >
                <PillButton variant="solid" onClick={exportReport}>
                    <Download aria-hidden="true" /> Export report
                </PillButton>
            </PageHeader>

            <div className="flex flex-wrap items-stretch gap-4">
                <div className="flex min-w-0 flex-[999_1_640px] flex-col gap-4">
                    <div className="flex flex-wrap gap-4">
                        <Panel className="flex-[1_1_380px]">
                            <PanelHeader title="Where requests went">
                                <ArrowLink label="Open AI activity" onClick={() => onDrillDown("all")} />
                            </PanelHeader>
                            <OutcomeArcs total={total} allowed={allowed} flagged={flagged} blocked={blocked} onSelect={(d: DecisionType) => onDrillDown(d)} />
                        </Panel>
                        <Panel className="flex-[1_1_380px]">
                            <PanelHeader title="Requests by day">
                                <span className="text-xs text-muted-foreground">{periodLabel}</span>
                            </PanelHeader>
                            <DailyVolume days={days} />
                        </Panel>
                    </div>
                    <ReviewsTable events={pendingEvents} tools={reviewTools} onEventClick={onEventClick} onNavigate={onNavigate} />
                </div>

                <EmberPanel className="max-w-full flex-[1_1_360px]">
                    <div className="flex items-center gap-2.5 text-[0.9375rem] font-semibold">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-white/20" aria-hidden="true">◎</span>
                        Governance score
                    </div>
                    <div role="group" aria-label="Period" className="flex gap-[18px] border-b border-white/25 text-[0.8125rem]">
                        {PERIODS.map((period) => {
                            const active = period.value === timeFilter;
                            return (
                                <button
                                    key={period.value}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => onTimeFilterChange(period.value)}
                                    className={`-mb-px border-b-2 pb-2.5 font-medium outline-none focus-visible:underline ${active ? "border-white text-white" : "border-transparent text-white/70 hover:text-white"}`}
                                >
                                    {period.label}
                                </button>
                            );
                        })}
                    </div>
                    <div className="flex items-end justify-between gap-3">
                        <div>
                            <p className="text-[4.5rem] font-semibold leading-[0.95] tracking-[-0.03em]">
                                {metrics.governance_score}
                                <span className="text-[1.75rem] opacity-70">/100</span>
                            </p>
                            <p className="mt-2 text-[0.8125rem] opacity-85">
                                {metrics.active_policies} active policies · {metrics.shadow_ai_incidents} tools not yet approved
                            </p>
                        </div>
                        <div className="text-right text-[0.8125rem]">
                            <p className="text-[0.9375rem] font-semibold">{metrics.overall_risk}</p>
                            <p className="opacity-85">overall risk</p>
                        </div>
                    </div>
                    <ul aria-label="Requests funnel" className="flex flex-col gap-3.5 py-2">
                        {[
                            { value: total, label: "checked", oval: "w-[62%] h-[76px] bg-white/20 border-white/50", indent: "" },
                            { value: held, label: "held by a policy", oval: "w-[46%] h-[60px] border-white/75", indent: "pl-[8%]" },
                            { value: blocked, label: "blocked outright", oval: "w-[32%] h-[46px] border-white", indent: "pl-[14%]" },
                        ].map((row) => (
                            <li key={row.label} className={`flex items-center gap-3 ${row.indent}`}>
                                <span aria-hidden="true" className={`shrink-0 rounded-[50%] border-[1.5px] ${row.oval}`} />
                                <span aria-hidden="true" className="flex-1 border-t border-dashed border-white/55" />
                                <span className="text-right">
                                    <span className="block text-[1.375rem] font-semibold">{fmt(row.value)}</span>
                                    <span className="block text-xs opacity-85">{row.label}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-auto rounded-[18px] border border-white/25 bg-[rgba(21,23,27,0.16)] p-4">
                        <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.08em] opacity-90">SURO NOTE</p>
                        <p className="mt-2 text-sm leading-snug">
                            Flagged requests are up {CHANGE.flagged}% this week.
                            {topFlagged
                                ? ` Start with ${topFlagged.team}'s ${topFlagged.app}, held under ${topFlagged.policy_triggered} at ${topFlagged.risk_level.toLowerCase()} risk.`
                                : " Every flagged request has been reviewed."}
                        </p>
                    </div>
                </EmberPanel>
            </div>

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    if (question.trim()) onSearch(question.trim());
                }}
                className="flex w-full max-w-[720px] items-center gap-2 self-center rounded-full border border-border bg-card p-1.5"
            >
                <label className="flex h-10 flex-1 items-center gap-2.5 rounded-full bg-[#D9622B] px-4 text-sm text-white focus-within:ring-2 focus-within:ring-white">
                    <Sparkles className="size-4 shrink-0" aria-hidden="true" />
                    <input
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Find an event by team, app, model or policy"
                        aria-label="Find an event by team, app, model or policy"
                        className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/75"
                    />
                </label>
                <button type="submit" aria-label="Search" className="flex size-10 items-center justify-center rounded-full bg-white text-[#15171B] outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]">
                    <Send className="size-4" aria-hidden="true" />
                </button>
            </form>
        </>
    );
}
