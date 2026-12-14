import React, { useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { downloadTextFile, useGovernance } from "../governance-context";
import type { AIEvent, AuditEventCategory, ControlAuditEntry } from "../types";
import { Chip, EmberPanel, PageHeader, Panel, PanelHeader, PillButton, Segmented, TD, TH, statusTone } from "./ui";
import { ExactTime } from "./RelativeTime";
import { DashSelect } from "./DashSelect";
import { useHeldList } from "./useHeldList";
import { NewItemsBar } from "./NewItemsBar";
import { EmptyState } from "./states";

const PAGE_SIZE = 20;
type CategoryFilter = "all" | AuditEventCategory;
type Framework = "GDPR" | "SOX" | "HIPAA";
type RangeFilter = "24h" | "7d" | "all";

const RANGE_MS: Record<RangeFilter, number> = { "24h": 24 * 60 * 60 * 1000, "7d": 7 * 24 * 60 * 60 * 1000, all: Number.POSITIVE_INFINITY };

/** Short labels for the category column: plain text, since the same word on every row tells you nothing as a badge */
const CATEGORY_LABEL: Record<AuditEventCategory, string> = {
    "AI Request": "Request",
    "Policy Change": "Policy",
    "Shadow AI": "Shadow AI",
    "Review Disposition": "Review",
    "Settings Change": "Settings",
    "Vendor Review": "Vendor",
    "Data Deletion": "Deletion",
};

const RETENTION_LABELS: Record<string, string> = {
    "1year": "1 year",
    "3years": "3 years",
    "5years": "5 years",
    "7years": "7 years",
    indefinite: "Indefinite",
};

interface Row {
    id: string;
    timestamp: string;
    category: AuditEventCategory;
    summary: string;
    actor: string;
    status: string;
    hash: string;
    previous: string;
    event?: AIEvent;
}

const short = (hash: string) => (hash.length > 10 ? `${hash.slice(0, 4)}…${hash.slice(-4)}` : hash);

/** Each control entry must carry the hash of the entry before it; returns the first that does not */
function findChainBreak(logs: readonly ControlAuditEntry[]): ControlAuditEntry | null {
    for (let i = 0; i < logs.length - 1; i += 1) {
        if (logs[i].previous_hash !== logs[i + 1].integrity_hash) return logs[i];
    }
    return null;
}

interface AuditViewProps {
    searchQuery: string;
    onEventClick: (event: AIEvent) => void;
}

export function AuditView({ searchQuery, onEventClick }: AuditViewProps) {
    const { events: liveEvents, controlAuditLogs, policies, settings } = useGovernance();
    // Live requests wait behind a bar; your own control changes show at once
    const { visible: events, pending, release } = useHeldList(liveEvents, (e) => e.event_id);
    const [category, setCategory] = useState<CategoryFilter>("all");
    const [range, setRange] = useState<RangeFilter>("all");
    const [search, setSearch] = useState(searchQuery);
    const [page, setPage] = useState(1);

    useEffect(() => {
        setSearch(searchQuery);
        setPage(1);
    }, [searchQuery]);

    const rows = useMemo<Row[]>(() => {
        const requestRows: Row[] = events.map((e) => ({
            id: e.event_id,
            timestamp: e.timestamp,
            category: "AI Request",
            summary: `${e.decision} ${e.app} → ${e.model}${e.policy_triggered ? ` under ${e.policy_triggered}` : ""}`,
            actor: `SURO · ${e.team}`,
            status: e.decision,
            hash: e.integrity_hash ?? "unverified",
            previous: e.previous_hash ?? "",
            event: e,
        }));
        const controlRows: Row[] = controlAuditLogs.map((c) => ({
            id: c.audit_id,
            timestamp: c.timestamp,
            category: c.category,
            summary: c.action,
            actor: c.rationale ? `${c.actor} · “${c.rationale}”` : c.actor,
            status: c.new_state ?? "Recorded",
            hash: c.integrity_hash,
            previous: c.previous_hash,
        }));
        return [...requestRows, ...controlRows].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [events, controlAuditLogs]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        const since = Date.now() - RANGE_MS[range];
        return rows.filter(
            (r) =>
                (category === "all" || r.category === category) &&
                new Date(r.timestamp).getTime() >= since &&
                (!q || [r.id, r.summary, r.actor, r.category, r.status].some((field) => field.toLowerCase().includes(q)))
        );
    }, [rows, category, search, range]);

    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const current = Math.min(page, pages);
    const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
    const chainBreak = findChainBreak(controlAuditLogs);

    const exportCsv = () => {
        const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
        const lines = filtered.map((r) => [r.id, r.timestamp, r.category, r.actor, r.summary, r.status, r.previous, r.hash].map(escape).join(","));
        const header = "id,timestamp,category,actor,summary,status,previous_hash,integrity_hash";
        downloadTextFile(`suro-audit-log-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...lines].join("\n"), "text/csv;charset=utf-8;");
        toast.success(`Exported ${filtered.length} audit entries as CSV.`);
    };

    const complianceReport = (framework: Framework) => {
        const report = {
            generated_at: new Date().toISOString(),
            organization: settings.organization_name,
            framework,
            retention_policy: RETENTION_LABELS[settings.retention_period] ?? settings.retention_period,
            policies_mapped: policies.filter((p) => p.regulation.toUpperCase().includes(framework)),
            events_captured: events.filter((e) => e.regulation_mapping?.toUpperCase().includes(framework)),
            control_plane_changes: controlAuditLogs,
        };
        downloadTextFile(`suro-${framework.toLowerCase()}-compliance-report.json`, JSON.stringify(report, null, 2), "application/json");
        toast.success(`${framework} compliance report downloaded.`);
    };

    return (
        <>
            <PageHeader title="Audit log" lead="Every decision and every change, chained by hash so no entry can be edited after the fact.">
                <Segmented<CategoryFilter>
                    label="Category"
                    value={category}
                    onChange={(value) => {
                        setCategory(value);
                        setPage(1);
                    }}
                    options={[
                        { value: "all", label: "All" },
                        { value: "AI Request", label: "AI requests" },
                        { value: "Policy Change", label: "Policy changes" },
                        { value: "Shadow AI", label: "Shadow AI" },
                        { value: "Review Disposition", label: "Reviews" },
                        { value: "Vendor Review", label: "Vendors" },
                        { value: "Data Deletion", label: "Deletions" },
                        { value: "Settings Change", label: "Settings" },
                    ]}
                />
            </PageHeader>

            <div className="flex flex-wrap items-stretch gap-4">
                <Panel className="min-w-0 flex-[999_1_640px]">
                    <PanelHeader title="Entries">
                        <div className="flex flex-wrap gap-2">
                            <label className="flex h-10 w-64 items-center gap-2 rounded-full border border-[var(--d-line-strong)] px-3.5 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-[var(--d-focus)]">
                                <Search className="size-4 shrink-0" aria-hidden="true" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Search by ID, actor or policy"
                                    aria-label="Search audit entries"
                                    className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
                                />
                            </label>
                            <DashSelect<RangeFilter>
                                label="Time range"
                                value={range}
                                onChange={(value) => {
                                    setRange(value);
                                    setPage(1);
                                }}
                                options={[
                                    { value: "24h", label: "Last 24 hours" },
                                    { value: "7d", label: "Last 7 days" },
                                    { value: "all", label: "All time" },
                                ]}
                            />
                            <PillButton onClick={exportCsv} disabled={filtered.length === 0}>
                                <Download aria-hidden="true" /> CSV
                            </PillButton>
                        </div>
                    </PanelHeader>
                    <NewItemsBar count={pending} noun="request" onShow={release} />
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] table-fixed border-separate border-spacing-0">
                            <thead>
                                <tr>
                                    <th scope="col" className={`${TH} w-[19%]`}>Time</th>
                                    <th scope="col" className={`${TH} w-[9%]`}>Type</th>
                                    <th scope="col" className={`${TH} w-[40%]`}>What happened</th>
                                    <th scope="col" className={`${TH} w-[13%]`}>Result</th>
                                    <th scope="col" className={`${TH} w-[19%]`}>Hash chain</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visible.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className={TD}>
                                            <EmptyState
                                                title="No log entries match"
                                                text="Every request and control change is in the log; none fit this search and category."
                                                action={{
                                                    label: "Show everything",
                                                    onClick: () => {
                                                        setCategory("all");
                                                        setSearch("");
                                                    },
                                                }}
                                            />
                                        </td>
                                    </tr>
                                )}
                                {visible.map((row) => (
                                    <tr key={row.id} className={cn(row.event && "cursor-pointer hover:bg-[var(--d-row-hover)]")} onClick={row.event ? () => onEventClick(row.event as AIEvent) : undefined}>
                                        <td className={`${TD} py-2.5 text-[0.8125rem]`}><ExactTime iso={row.timestamp} /></td>
                                        <td className={`${TD} py-2.5 text-[0.8125rem] text-[var(--d-text-2)]`}>{CATEGORY_LABEL[row.category]}</td>
                                        <td className={`${TD} py-2.5`} title={`${row.summary}\n${row.actor}`}>
                                            {row.event ? (
                                                <button type="button" onClick={(e) => { e.stopPropagation(); onEventClick(row.event as AIEvent); }} className="block w-full truncate text-left font-medium outline-none focus-visible:underline">
                                                    {row.summary}
                                                </button>
                                            ) : (
                                                <p className="truncate font-medium">{row.summary}</p>
                                            )}
                                            <p className="truncate text-xs text-muted-foreground">{row.actor}</p>
                                        </td>
                                        <td className={`${TD} py-2.5`}><Chip tone={statusTone(row.status)}>{row.status}</Chip></td>
                                        <td className={`${TD} py-2.5`}>
                                            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--d-text-2)]">
                                                {row.previous && <span>{short(row.previous)}</span>}
                                                {row.previous && <span aria-hidden="true" className="text-[var(--d-mark)]">→</span>}
                                                <span className="text-foreground">{short(row.hash)}</span>
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
                        <span>
                            {filtered.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of {filtered.length} entries
                        </span>
                        <div className="flex gap-2">
                            <PillButton size="sm" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</PillButton>
                            <PillButton size="sm" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</PillButton>
                        </div>
                    </div>
                </Panel>

                <EmberPanel aria-label="Chain integrity" className="max-w-full flex-[1_1_360px]">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-[0.9375rem] font-semibold">Chain integrity</span>
                        <span className={cn("inline-flex h-6 items-center rounded-full bg-white px-2.5 text-xs font-semibold", chainBreak ? "text-[#A3311F]" : "text-[#276B48]")}>
                            {chainBreak ? "✕ Break found" : "✓ Verified"}
                        </span>
                    </div>
                    <div>
                        <p className="text-[3rem] font-semibold leading-none tracking-[-0.02em] tabular-nums">{rows.length}</p>
                        <p className="mt-2 text-[0.8125rem] opacity-90">
                            {chainBreak
                                ? `entries; ${chainBreak.audit_id} does not carry the hash of the entry before it.`
                                : "entries, each control change carrying the hash of the one before it."}
                        </p>
                    </div>
                    <dl className="grid grid-cols-2 gap-3.5 border-t border-white/25 pt-4 text-[0.8125rem]">
                        <div><dt className="opacity-80">Retention</dt><dd className="mt-1 text-[0.9375rem] font-semibold">{RETENTION_LABELS[settings.retention_period]}</dd></div>
                        <div><dt className="opacity-80">AI requests</dt><dd className="mt-1 text-[0.9375rem] font-semibold">{events.length} events</dd></div>
                        <div><dt className="opacity-80">Control changes</dt><dd className="mt-1 text-[0.9375rem] font-semibold">{controlAuditLogs.length} entries</dd></div>
                        <div><dt className="opacity-80">Reviews decided</dt><dd className="mt-1 text-[0.9375rem] font-semibold">{controlAuditLogs.filter((c) => c.category === "Review Disposition").length}</dd></div>
                    </dl>
                    <div className="mt-auto flex flex-col gap-2.5 rounded-[18px] border border-white/25 bg-white/[0.05] p-4">
                        <p className="font-mono text-xs font-semibold tracking-[0.08em] opacity-90">COMPLIANCE REPORTS</p>
                        {(["GDPR", "SOX", "HIPAA"] as const).map((framework, index) => (
                            <PillButton key={framework} variant={index === 0 ? "white" : "whiteOutline"} onClick={() => complianceReport(framework)} className="h-11 justify-between">
                                {framework} report <Download aria-hidden="true" />
                            </PillButton>
                        ))}
                    </div>
                </EmberPanel>
            </div>
        </>
    );
}
