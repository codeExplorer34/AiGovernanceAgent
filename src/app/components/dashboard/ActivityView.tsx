import React, { useMemo, useState } from "react";
import { ArrowDownUp, Download } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { downloadTextFile, useGovernance } from "../governance-context";
import type { AIEvent, RiskLevel } from "../types";
import type { DecisionFilter, TimeFilter } from "../suro-dashboard";
import { EventDetail } from "./EventDetail";
import { Chip, DecisionChip, PageHeader, Panel, PanelHeader, PillButton, RiskChip, Segmented, TD, TH, nameOf } from "./ui";
import { RelativeTime } from "./RelativeTime";
import { DashSelect } from "./DashSelect";
import { EmptyState } from "./states";

const DAY_MS = 24 * 60 * 60 * 1000;

interface ActivityViewProps {
    searchQuery: string;
    timeFilter: TimeFilter;
    decisionFilter: DecisionFilter;
    onDecisionFilterChange: (filter: DecisionFilter) => void;
    selectedEvent: AIEvent | null;
    onEventClick: (event: AIEvent) => void;
    onCloseEvent: () => void;
    onViewPolicy: (policyId: string) => void;
    showInlineDetail: boolean;
    onClearSearch: () => void;
}

function matchesQuery(event: AIEvent, query: string): boolean {
    if (!query) return true;
    const q = query.toLowerCase();
    return [event.model, event.team, event.data_type, event.app, event.user ?? "", event.policy_triggered ?? "", event.event_id].some((field) =>
        field.toLowerCase().includes(q)
    );
}

export function ActivityView(props: ActivityViewProps) {
    const { searchQuery, timeFilter, decisionFilter, onDecisionFilterChange, selectedEvent, onEventClick, onCloseEvent, onViewPolicy, showInlineDetail, onClearSearch } = props;
    const { events, freshEventIds } = useGovernance();
    const [riskFilter, setRiskFilter] = useState<"all" | RiskLevel>("all");
    const [teamFilter, setTeamFilter] = useState("all");
    const [newestFirst, setNewestFirst] = useState(true);

    const teams = useMemo(() => Array.from(new Set(events.map((e) => e.team))).sort(), [events]);

    // Everything except the decision filter, so each decision button can show its own count
    const base = useMemo(() => {
        const latest = Math.max(...events.map((e) => new Date(e.timestamp).getTime()));
        return events.filter(
            (e) =>
                matchesQuery(e, searchQuery) &&
                (riskFilter === "all" || e.risk_level === riskFilter) &&
                (teamFilter === "all" || e.team === teamFilter) &&
                (timeFilter !== "today" || new Date(e.timestamp).getTime() >= latest - DAY_MS)
        );
    }, [events, searchQuery, riskFilter, teamFilter, timeFilter]);

    const rows = useMemo(
        () =>
            base
                .filter((e) => decisionFilter === "all" || e.decision === decisionFilter)
                .sort((a, b) => (new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()) * (newestFirst ? 1 : -1)),
        [base, decisionFilter, newestFirst]
    );

    const countOf = (decision: DecisionFilter) => (decision === "all" ? base.length : base.filter((e) => e.decision === decision).length);

    const exportCsv = () => {
        const header = ["event_id", "timestamp", "team", "app", "model", "data_type", "decision", "risk", "policy"];
        const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
        const lines = rows.map((e) =>
            [e.event_id, e.timestamp, e.team, e.app, e.model, e.data_type, e.decision, e.risk_level, e.policy_triggered ?? ""].map(escape).join(",")
        );
        downloadTextFile(`suro-ai-activity-${new Date().toISOString().slice(0, 10)}.csv`, [header.join(","), ...lines].join("\n"), "text/csv;charset=utf-8;");
        toast.success(`Exported ${rows.length} events as CSV.`);
    };

    return (
        <>
            <PageHeader title="AI activity" lead="Every model call SURO checked. Select a row to see why it was decided.">
                <Segmented<DecisionFilter>
                    label="Decision"
                    value={decisionFilter}
                    onChange={onDecisionFilterChange}
                    options={(["all", "Allowed", "Flagged", "Blocked"] as const).map((value) => ({
                        value,
                        label: value === "all" ? "All" : value,
                        count: countOf(value),
                    }))}
                />
            </PageHeader>

            <div className="flex flex-wrap items-start gap-4">
                <Panel className="min-w-0 flex-[999_1_640px]">
                    <PanelHeader title="Events">
                        <div className="flex flex-wrap items-center gap-2">
                            <DashSelect
                                label="Team"
                                value={teamFilter}
                                onChange={setTeamFilter}
                                options={[{ value: "all", label: "All teams" }, ...teams.map((team) => ({ value: team, label: team }))]}
                            />
                            <DashSelect<"all" | RiskLevel>
                                label="Risk"
                                value={riskFilter}
                                onChange={setRiskFilter}
                                options={[
                                    { value: "all", label: "All risk levels" },
                                    { value: "High", label: "High risk" },
                                    { value: "Medium", label: "Medium risk" },
                                    { value: "Low", label: "Low risk" },
                                ]}
                            />
                            <PillButton variant="solid" onClick={exportCsv} disabled={rows.length === 0}>
                                <Download aria-hidden="true" /> Export CSV
                            </PillButton>
                        </div>
                    </PanelHeader>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[780px] border-separate border-spacing-0">
                            <thead>
                                <tr>
                                    <th scope="col" className={`${TH} w-[13%]`}>
                                        <button type="button" onClick={() => setNewestFirst((v) => !v)} className="inline-flex items-center gap-1 hover:text-foreground">
                                            Time <ArrowDownUp className="size-3" aria-hidden="true" />
                                            <span className="sr-only">{newestFirst ? "newest first" : "oldest first"}</span>
                                        </button>
                                    </th>
                                    <th scope="col" className={`${TH} w-[27%]`}>Team / app</th>
                                    <th scope="col" className={`${TH} w-[18%]`}>Model</th>
                                    <th scope="col" className={`${TH} w-[16%]`}>Data</th>
                                    <th scope="col" className={`${TH} w-[14%]`}>Decision</th>
                                    <th scope="col" className={`${TH} w-[12%]`}>Risk</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className={TD}>
                                            <EmptyState
                                                title="No events match"
                                                text={
                                                    searchQuery
                                                        ? `Nothing matches "${searchQuery}" with these filters. Try a team, app, model or event ID.`
                                                        : "No requests fit this combination of team, risk and decision."
                                                }
                                                action={{
                                                    label: "Clear filters",
                                                    onClick: () => {
                                                        setTeamFilter("all");
                                                        setRiskFilter("all");
                                                        onDecisionFilterChange("all");
                                                        onClearSearch();
                                                    },
                                                }}
                                            />
                                        </td>
                                    </tr>
                                )}
                                {rows.map((event) => {
                                    const selected = selectedEvent?.event_id === event.event_id;
                                    return (
                                        <tr key={event.event_id} onClick={() => onEventClick(event)} className={cn("cursor-pointer transition-colors hover:bg-[var(--d-row-hover)]", selected && "bg-[var(--d-selected)]", freshEventIds.has(event.event_id) && "suro-row-flash")}>
                                            <td className={`${TD} text-[0.8125rem] text-[var(--d-text-2)]`}><RelativeTime iso={event.timestamp} /></td>
                                            <td className={TD}>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onEventClick(event);
                                                    }}
                                                    aria-label={`Open ${event.event_id}`}
                                                    className="text-left outline-none focus-visible:underline"
                                                >
                                                    <span className="block font-medium">{event.app}</span>
                                                    <span className="block text-xs text-muted-foreground">
                                                        {event.team} · {event.user ? nameOf(event.user) : "unknown"}
                                                    </span>
                                                </button>
                                            </td>
                                            <td className={TD}>{event.model}</td>
                                            <td className={`${TD} text-[var(--d-text-2)]`}>{event.data_type}</td>
                                            <td className={TD}>
                                                <DecisionChip decision={event.decision} />
                                                {event.decision === "Flagged" && (
                                                    <span className="mt-1 block text-[0.6875rem] text-muted-foreground">Review: {event.review_status ?? "Pending"}</span>
                                                )}
                                            </td>
                                            <td className={TD}><RiskChip risk={event.risk_level} /></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                        Showing {rows.length} of {events.length} events
                    </p>
                </Panel>

                {showInlineDetail && (
                    <aside aria-label="Event detail" className="max-w-full flex-[1_1_380px]">
                        {selectedEvent ? (
                            <EventDetail event={selectedEvent} onClose={onCloseEvent} onViewPolicy={onViewPolicy} />
                        ) : (
                            <Panel as="div" className="flex min-h-[18rem] flex-col items-center justify-center gap-3 rounded-[28px] text-center">
                                <Chip tone="ember">No event selected</Chip>
                                <p className="max-w-[16rem] text-sm text-muted-foreground">Pick a row to see why SURO allowed, flagged or blocked it.</p>
                            </Panel>
                        )}
                    </aside>
                )}
            </div>
        </>
    );
}
