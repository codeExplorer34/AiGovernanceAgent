import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../../lib/utils";
import { useGovernance } from "../../governance-context";
import { useSecurity } from "../../security-context";
import type { AIEvent, AuditEventCategory } from "../../types";
import { useReason } from "../ReasonDialog";
import { EmptyState } from "../states";
import { PageHeader, Panel, PillButton, RiskChip, TD, TH, type Tone } from "../ui";
import { StatusDot, SubTabs, rowClass } from "../kit";
import { RelativeTime } from "../RelativeTime";
import { buildQueue, dueLabel, type LocalState, type QueueAction, type QueueItem, type QueueKind, type QueueStatus } from "./queue";

type KindFilter = "all" | QueueKind;

const STATUS_TONE: Record<QueueStatus, Tone> = { Open: "neutral", "In review": "info", Escalated: "flagged" };

const AUDIT_CATEGORY: Record<QueueKind, Exclude<AuditEventCategory, "AI Request">> = {
    Request: "Review Disposition",
    "AI tool": "Shadow AI",
    "MCP server": "Shadow AI",
    "Canary hit": "Vendor Review",
    Deletion: "Data Deletion",
};

const ACTION_LABEL: Record<QueueAction, string> = { approve: "Approve", block: "Block", escalate: "Escalate" };

interface TriageViewProps {
    onOpenEvent: (event: AIEvent) => void;
    onOpenView: (view: "shadow-ai" | "vendors", tab?: string) => void;
}

const isTyping = (target: EventTarget | null) =>
    target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export function TriageView({ onOpenEvent, onOpenView }: TriageViewProps) {
    const { events, shadowAI, reviewFlaggedEvent, updateShadowAIStatus, recordControlChange } = useGovernance();
    const { mcpServers, vendors, deletions, decideMcp } = useSecurity();
    const askReason = useReason();
    const [local, setLocal] = useState<Record<string, LocalState>>({});
    const [kind, setKind] = useState<KindFilter>("all");
    const [selected, setSelected] = useState(0);
    const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
    const lastKey = useRef("");

    const queue = useMemo(() => buildQueue({ events, shadowAI, mcpServers, vendors, deletions, local }), [events, shadowAI, mcpServers, vendors, deletions, local]);
    const rows = useMemo(() => queue.filter((item) => kind === "all" || item.kind === kind), [queue, kind]);
    const current = rows[Math.min(selected, rows.length - 1)] ?? null;

    const open = useCallback(
        (item: QueueItem) => (item.target.kind === "event" ? onOpenEvent(item.target.event) : onOpenView(item.target.view, item.target.tab)),
        [onOpenEvent, onOpenView]
    );

    const act = useCallback(
        async (item: QueueItem, action: QueueAction) => {
            if (!item.actions.includes(action)) return;
            const verb = ACTION_LABEL[action];
            const reason = await askReason({
                title: `${verb} ${item.ref}`,
                detail: `${item.kind}: ${item.title}. ${item.detail}.`,
                confirmLabel: verb,
                tone: action === "block" ? "danger" : "default",
                placeholder: action === "escalate" ? "e.g. Possible breach of the no-training clause; legal and the DPO need to see this" : undefined,
            });
            if (!reason) return;
            const { target } = item;
            if (target.kind === "event") {
                reviewFlaggedEvent(target.event.event_id, action === "approve" ? "Approved" : action === "block" ? "Remediated" : "Escalated", reason);
            } else if (item.kind === "AI tool" && action !== "escalate") {
                updateShadowAIStatus(item.ref, action === "approve" ? "Approved" : "Unapproved", reason);
                if (action === "block") setLocal((prev) => ({ ...prev, [item.key]: "Closed" }));
            } else if (item.kind === "MCP server" && action !== "escalate") {
                decideMcp(item.ref, action === "approve" ? "Approved" : "Unapproved", reason);
                if (action === "block") setLocal((prev) => ({ ...prev, [item.key]: "Closed" }));
            } else {
                setLocal((prev) => ({ ...prev, [item.key]: "Escalated" }));
                recordControlChange({
                    category: AUDIT_CATEGORY[item.kind],
                    target_id: item.ref,
                    target_name: item.title,
                    action: `Escalated ${item.ref} to incident response`,
                    previous_state: item.status,
                    new_state: "Escalated",
                    rationale: reason,
                });
            }
            toast.success(`${item.ref} ${action === "approve" ? "approved" : action === "block" ? "blocked" : "escalated"} and logged.`);
        },
        [askReason, reviewFlaggedEvent, updateShadowAIStatus, decideMcp, recordControlChange]
    );

    // J/K or arrows move, Enter opens, A/B/E decide. Ignored while typing, in a dialog, or after "g" (the go-to shortcut).
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const previous = lastKey.current;
            lastKey.current = event.key.toLowerCase();
            if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target) || previous === "g") return;
            if (document.querySelector('[role="dialog"]')) return;
            const key = event.key.toLowerCase();
            if (key === "j" || key === "arrowdown") {
                event.preventDefault();
                setSelected((i) => Math.min(i + 1, rows.length - 1));
            } else if (key === "k" || key === "arrowup") {
                event.preventDefault();
                setSelected((i) => Math.max(i - 1, 0));
            } else if (key === "enter" && current) {
                open(current);
            } else if (current && (key === "a" || key === "b" || key === "e")) {
                event.preventDefault();
                void act(current, key === "a" ? "approve" : key === "b" ? "block" : "escalate");
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [rows.length, current, open, act]);

    useEffect(() => {
        rowRefs.current[selected]?.scrollIntoView({ block: "nearest" });
    }, [selected]);

    useEffect(() => setSelected(0), [kind]);

    const now = Date.now();
    const overdue = queue.filter((item) => dueLabel(item.due, now).overdue).length;
    const countOf = (k: QueueKind) => queue.filter((item) => item.kind === k).length;
    const tabs = [
        { id: "all" as const, label: "All", count: queue.length },
        ...(["Request", "AI tool", "MCP server", "Canary hit", "Deletion"] as const).map((k) => ({ id: k, label: `${k}s`, count: countOf(k) })),
    ];

    return (
        <>
            <PageHeader
                title="Triage"
                lead="Everything waiting on a person, most severe first, then by deadline. Every decision asks for a reason. Sample data."
                stats={[
                    { label: "Open items", value: queue.length },
                    { label: "High severity", value: queue.filter((item) => item.severity === "High").length },
                    { label: "Overdue", value: overdue },
                    { label: "Escalated", value: queue.filter((item) => item.status === "Escalated").length },
                ]}
            />
            <SubTabs<KindFilter> label="Item type" value={kind} onChange={setKind} tabs={tabs} />
            <Panel className="flex flex-col gap-3">
                {rows.length === 0 ? (
                    <EmptyState title="Nothing waiting" text="Every item of this type has a decision." action={kind === "all" ? undefined : { label: "Show all types", onClick: () => setKind("all") }} />
                ) : (
                    <>
                        <ul className="flex flex-col lg:hidden">
                            {rows.map((item, index) => (
                                <TriageCard key={item.key} item={item} selected={index === selected} now={now} onSelect={() => setSelected(index)} onOpen={() => open(item)} onAct={(action) => act(item, action)} />
                            ))}
                        </ul>
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[960px] table-fixed border-separate border-spacing-y-1">
                                <thead>
                                    <tr>
                                        <th scope="col" className={`${TH} w-[9%]`}>Severity</th>
                                        <th scope="col" className={`${TH} w-[33%]`}>Item</th>
                                        <th scope="col" className={`${TH} w-[10%]`}>Type</th>
                                        <th scope="col" className={`${TH} w-[11%]`}>Deadline</th>
                                        <th scope="col" className={`${TH} w-[10%]`}>Status</th>
                                        <th scope="col" className={`${TH} w-[9%]`}>Waiting on</th>
                                        <th scope="col" className={`${TH} w-[18%] text-right`}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((item, index) => {
                                        const due = dueLabel(item.due, now);
                                        return (
                                            <tr
                                                key={item.key}
                                                ref={(el) => {
                                                    rowRefs.current[index] = el;
                                                }}
                                                aria-selected={index === selected}
                                                onClick={() => setSelected(index)}
                                                onDoubleClick={() => open(item)}
                                                className={rowClass(index === selected)}
                                            >
                                                <td className={`${TD} border-t-0`}><RiskChip risk={item.severity} /></td>
                                                <td className={`${TD} border-t-0`}>
                                                    <button type="button" onClick={() => open(item)} className="group block w-full min-w-0 text-left outline-none">
                                                        <span className="flex items-center gap-1.5 font-medium group-hover:underline group-focus-visible:underline">
                                                            <span className="truncate">{item.title}</span>
                                                            <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                                                        </span>
                                                        <span className="block truncate text-xs text-muted-foreground">
                                                            <span className="font-mono">{item.ref}</span> · {item.detail}
                                                        </span>
                                                    </button>
                                                </td>
                                                <td className={`${TD} border-t-0 text-[0.8125rem] text-[var(--d-text-2)]`}>{item.kind}</td>
                                                <td className={cn(TD, "border-t-0 text-[0.8125rem] tabular-nums", due.overdue ? "font-medium text-[var(--d-bad-fg)]" : "text-[var(--d-text-2)]")}>
                                                    {due.text}
                                                    <span className="block text-xs font-normal text-muted-foreground">
                                                        Opened <RelativeTime iso={item.opened} />
                                                    </span>
                                                </td>
                                                <td className={`${TD} border-t-0`}><StatusDot tone={STATUS_TONE[item.status]}>{item.status}</StatusDot></td>
                                                <td className={`${TD} border-t-0 text-[0.8125rem] text-[var(--d-text-2)]`}>{item.waitingOn}</td>
                                                <td className={`${TD} border-t-0`}>
                                                    <div className="flex justify-end gap-1.5">
                                                        {item.actions.map((action) => (
                                                            <PillButton
                                                                key={action}
                                                                size="sm"
                                                                variant={action === "approve" ? "solid" : "ghost"}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setSelected(index);
                                                                    void act(item, action);
                                                                }}
                                                                className="h-8 px-3"
                                                            >
                                                                {ACTION_LABEL[action]}
                                                            </PillButton>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
                <p className="hidden text-xs text-muted-foreground lg:block">
                    Keyboard: <Kbd>J</Kbd> <Kbd>K</Kbd> move · <Kbd>Enter</Kbd> open · <Kbd>A</Kbd> approve · <Kbd>B</Kbd> block · <Kbd>E</Kbd> escalate. Deadlines: high 4 hours, medium 1 day, low 3 days.
                </p>
            </Panel>
        </>
    );
}

function Kbd({ children }: { children: React.ReactNode }) {
    return <kbd className="rounded border border-[var(--d-line-strong)] px-1 font-mono text-[0.6875rem] text-foreground">{children}</kbd>;
}

interface TriageCardProps {
    item: QueueItem;
    selected: boolean;
    now: number;
    onSelect: () => void;
    onOpen: () => void;
    onAct: (action: QueueAction) => void;
}

function TriageCard({ item, selected, now, onSelect, onOpen, onAct }: TriageCardProps) {
    const due = dueLabel(item.due, now);
    return (
        <li className={cn("flex flex-col gap-2 border-t border-[var(--d-line)] py-3 first:border-t-0", selected && "bg-[var(--d-selected)]")} onClick={onSelect}>
            <div className="flex items-center justify-between gap-3">
                <RiskChip risk={item.severity} />
                <span className={cn("text-xs tabular-nums", due.overdue ? "font-medium text-[var(--d-bad-fg)]" : "text-muted-foreground")}>{due.text}</span>
            </div>
            <button type="button" onClick={onOpen} className="text-left">
                <span className="block font-medium">{item.title}</span>
                <span className="block text-xs text-muted-foreground">
                    {item.kind} · <span className="font-mono">{item.ref}</span> · {item.status}
                </span>
            </button>
            <div className="flex flex-wrap gap-1.5">
                {item.actions.map((action) => (
                    <PillButton key={action} size="sm" variant={action === "approve" ? "solid" : "ghost"} onClick={() => onAct(action)} className="h-8 px-3">
                        {ACTION_LABEL[action]}
                    </PillButton>
                ))}
            </div>
        </li>
    );
}
