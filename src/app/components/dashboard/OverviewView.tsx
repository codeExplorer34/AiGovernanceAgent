import React from "react";
import { format } from "date-fns";
import { Check, Download, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { downloadTextFile, useGovernance } from "../governance-context";
import type { AIEvent, DecisionType, ShadowAIDetection } from "../types";
import type { DecisionFilter, TimeFilter } from "../suro-dashboard";
import type { ViewId } from "./Header";
import { DailyVolume, OutcomeBar } from "./OverviewCharts";
import { Avatar, Delta, EmberPanel, PageHeader, Panel, PanelHeader, PillButton, RiskChip, TD, TH, fmt, nameOf, pct } from "./ui";
import { RelativeTime } from "./RelativeTime";
import { useReason } from "./ReasonDialog";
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

    const askReason = useReason();
    const allow = async (event: AIEvent) => {
        const reason = await askReason({
            title: `Allow ${event.event_id}`,
            detail: `${event.app} sent ${event.data_type.toLowerCase()} to ${event.model}. Allowing it releases the request.`,
            confirmLabel: "Allow request",
        });
        if (!reason) return;
        reviewFlaggedEvent(event.event_id, "Approved", reason);
        toast.success(`${event.event_id} allowed and logged.`);
    };
    const approve = async (tool: ShadowAIDetection) => {
        const reason = await askReason({
            title: `Approve ${tool.tool_name}`,
            detail: `Approving lets ${tool.user} keep using it from ${tool.source_app}.`,
            confirmLabel: "Approve tool",
        });
        if (!reason) return;
        updateShadowAIStatus(tool.detection_id, "Approved", reason);
        toast.success(`${tool.tool_name} approved and logged.`);
    };

    return (
        <Panel id="reviews">
            <PanelHeader title="Reviews waiting on you">
                <span className="mr-auto text-[0.8125rem] text-muted-foreground">{events.length + tools.length} pending · {high} high risk</span>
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
                                        <span className="mt-0.5 block font-mono text-xs text-[var(--d-text-2)]">{event.policy_triggered} · {event.event_id}</span>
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
                                        <span className="mt-0.5 block font-mono text-xs text-[var(--d-text-2)]">{tool.detection_id}</span>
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

export function OverviewView({ timeFilter, onTimeFilterChange, onEventClick, onDrillDown, onNavigate }: OverviewViewProps) {
    const { metrics, events, shadowAI, settings, usageTrends } = useGovernance();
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
                    { label: "Requests checked", value: fmt(total), note: <Delta value={signed(metrics.total_requests_change)} good /> },
                    { label: "Allowed", value: pct(allowed, total), note: <span className="text-xs text-muted-foreground">{fmt(allowed)}</span> },
                    { label: "Flagged", value: fmt(flagged), note: <Delta value={signed(CHANGE.flagged)} good={CHANGE.flagged <= 0} /> },
                    { label: "Blocked", value: fmt(blocked), note: <Delta value={signed(CHANGE.blocked)} good={CHANGE.blocked <= 0} /> },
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
                            <OutcomeBar total={total} allowed={allowed} flagged={flagged} blocked={blocked} onSelect={(d: DecisionType) => onDrillDown(d)} />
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
                            <p className="text-[3rem] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                                {metrics.governance_score}
                                <span className="text-xl opacity-70">/100</span>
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
                    <dl aria-label="Requests funnel" className="flex flex-col gap-3">
                        {[
                            { value: total, label: "Checked" },
                            { value: held, label: "Held by a policy" },
                            { value: blocked, label: "Blocked outright" },
                        ].map((row) => (
                            <div key={row.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-[0.8125rem]">
                                <dt className="opacity-85">{row.label}</dt>
                                <dd aria-hidden="true" className="h-2 rounded-full bg-white/10">
                                    <span className="block h-2 rounded-full bg-white/75" style={{ width: `${Math.max(2, (row.value / Math.max(1, total)) * 100)}%` }} />
                                </dd>
                                <dd className="text-right font-semibold tabular-nums">{fmt(row.value)}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="mt-auto rounded-[18px] border border-white/25 bg-white/[0.05] p-4">
                        <p className="font-mono text-xs font-semibold tracking-[0.08em] opacity-90">SURO NOTE</p>
                        <p className="mt-2 text-sm leading-snug">
                            Flagged requests are up {CHANGE.flagged}% this week.
                            {topFlagged
                                ? ` Start with ${topFlagged.team}'s ${topFlagged.app}, held under ${topFlagged.policy_triggered} at ${topFlagged.risk_level.toLowerCase()} risk.`
                                : " Every flagged request has been reviewed."}
                        </p>
                    </div>
                </EmberPanel>
            </div>

        </>
    );
}
