import type { AIEvent, RiskLevel, ShadowAIDetection } from "../../types";
import { DELETION_STEPS, type AiVendor, type DeletionRequest, type McpServer } from "../../security-types";

/**
 * The triage queue: every item across the dashboard that is waiting on a person, in one list,
 * most severe first, then the one closest to (or furthest past) its deadline.
 */

export type QueueKind = "Request" | "AI tool" | "MCP server" | "Canary hit" | "Deletion";
export type QueueStatus = "Open" | "In review" | "Escalated";
export type QueueAction = "approve" | "block" | "escalate";

export type QueueTarget =
    | { kind: "event"; event: AIEvent }
    | { kind: "view"; view: "shadow-ai" | "vendors"; tab?: string };

export interface QueueItem {
    key: string;
    ref: string;
    kind: QueueKind;
    title: string;
    detail: string;
    severity: RiskLevel;
    opened: string;
    due: string;
    status: QueueStatus;
    waitingOn: string;
    actions: readonly QueueAction[];
    target: QueueTarget;
}

/** What happened to an item in this session that its source can't hold, e.g. an escalated MCP server */
export type LocalState = "Escalated" | "Closed";

export interface QueueSources {
    events: readonly AIEvent[];
    shadowAI: readonly ShadowAIDetection[];
    mcpServers: readonly McpServer[];
    vendors: readonly AiVendor[];
    deletions: readonly DeletionRequest[];
    local: Readonly<Record<string, LocalState>>;
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** How long each severity may wait before it is overdue */
export const SLA_HOURS: Record<RiskLevel, number> = { High: 4, Medium: 24, Low: 72 };

const SEVERITY_ORDER: Record<RiskLevel, number> = { High: 0, Medium: 1, Low: 2 };

const dueFrom = (opened: string, severity: RiskLevel) => new Date(Date.parse(opened) + SLA_HOURS[severity] * HOUR).toISOString();

function deletionSeverity(due: string, now: number): RiskLevel {
    const daysLeft = (Date.parse(due) - now) / DAY;
    return daysLeft <= 7 ? "High" : daysLeft <= 14 ? "Medium" : "Low";
}

function fromEvents(events: readonly AIEvent[]): QueueItem[] {
    return events
        .filter((e) => e.decision === "Flagged" && ["Pending", "Escalated", undefined].includes(e.review_status))
        .map((e) => ({
            key: `event:${e.event_id}`,
            ref: e.event_id,
            kind: "Request" as const,
            title: `${e.app} → ${e.model}`,
            detail: [e.data_type, e.policy_triggered, e.team].filter(Boolean).join(" · "),
            severity: e.risk_level,
            opened: e.timestamp,
            due: dueFrom(e.timestamp, e.risk_level),
            status: e.review_status === "Escalated" ? ("Escalated" as const) : ("Open" as const),
            waitingOn: "You",
            actions: e.review_status === "Escalated" ? (["approve", "block"] as const) : (["approve", "block", "escalate"] as const),
            target: { kind: "event" as const, event: e },
        }));
}

function fromTools(tools: readonly ShadowAIDetection[]): QueueItem[] {
    return tools
        .filter((t) => t.status !== "Approved")
        .map((t) => ({
            key: `tool:${t.detection_id}`,
            ref: t.detection_id,
            kind: "AI tool" as const,
            title: t.tool_name,
            detail: `${t.source_app} · ${t.user} · ${t.request_count} requests`,
            severity: t.risk_level,
            opened: t.first_seen,
            due: dueFrom(t.first_seen, t.risk_level),
            status: t.status === "Under Review" ? ("In review" as const) : ("Open" as const),
            waitingOn: "You",
            actions: ["approve", "block", "escalate"] as const,
            target: { kind: "view" as const, view: "shadow-ai" as const },
        }));
}

function fromMcp(servers: readonly McpServer[]): QueueItem[] {
    return servers
        .filter((s) => s.status !== "Approved")
        .map((s) => {
            const waiting = s.chain.find((step) => step.state === "Waiting" || step.state === "Waiting on you");
            return {
                key: `mcp:${s.server_id}`,
                ref: s.server_id,
                kind: "MCP server" as const,
                title: s.name,
                detail: `${s.client} · ${s.endpoints} ${s.endpoints === 1 ? "endpoint" : "endpoints"} · ${s.data_scope}`,
                severity: s.risk,
                opened: s.first_seen,
                due: dueFrom(s.first_seen, s.risk),
                status: s.status === "Under Review" ? ("In review" as const) : ("Open" as const),
                waitingOn: waiting?.person ?? "You",
                actions: ["approve", "block", "escalate"] as const,
                target: { kind: "view" as const, view: "shadow-ai" as const, tab: "mcp" },
            };
        });
}

function fromCanaries(vendors: readonly AiVendor[]): QueueItem[] {
    return vendors
        .filter((v) => v.canary.result === "Hit")
        .map((v) => {
            const opened = v.canary.last_probe ?? v.canary.seeded_at;
            return {
                key: `canary:${v.vendor_id}`,
                ref: v.vendor_id,
                kind: "Canary hit" as const,
                title: `Seeded record found at ${v.name}`,
                detail: `${v.product} · ${v.account} account · training ${v.training.toLowerCase()}`,
                severity: "High" as const,
                opened,
                due: dueFrom(opened, "High"),
                status: "Open" as const,
                waitingOn: "You",
                actions: ["escalate"] as const,
                target: { kind: "view" as const, view: "vendors" as const, tab: "canaries" },
            };
        });
}

function fromDeletions(deletions: readonly DeletionRequest[], vendors: readonly AiVendor[], now: number): QueueItem[] {
    const nameOf = (id: string) => vendors.find((v) => v.vendor_id === id)?.name ?? id;
    return deletions
        .filter((d) => d.step < DELETION_STEPS.length - 1)
        .map((d) => ({
            key: `deletion:${d.request_id}`,
            ref: d.request_id,
            kind: "Deletion" as const,
            title: `Delete ${d.subject}`,
            detail: `${d.trigger} · ${nameOf(d.vendor_id)} · ${d.location} · ${DELETION_STEPS[d.step].toLowerCase()}`,
            severity: deletionSeverity(d.due_at, now),
            opened: d.received_at,
            due: d.due_at,
            status: d.step === 0 ? ("Open" as const) : ("In review" as const),
            waitingOn: "You",
            actions: ["escalate"] as const,
            target: { kind: "view" as const, view: "vendors" as const, tab: "deletion" },
        }));
}

export function buildQueue(sources: QueueSources, now: number = Date.now()): QueueItem[] {
    const items = [
        ...fromEvents(sources.events),
        ...fromTools(sources.shadowAI),
        ...fromMcp(sources.mcpServers),
        ...fromCanaries(sources.vendors),
        ...fromDeletions(sources.deletions, sources.vendors, now),
    ];
    return items
        .filter((item) => sources.local[item.key] !== "Closed")
        .map((item) =>
            sources.local[item.key] === "Escalated"
                ? { ...item, status: "Escalated" as const, actions: item.actions.filter((a) => a !== "escalate") }
                : item
        )
        .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || Date.parse(a.due) - Date.parse(b.due));
}

/** "Due in 3h", "Overdue 2d": the deadline as an analyst reads it */
export function dueLabel(due: string, now: number = Date.now()): { text: string; overdue: boolean } {
    const diff = Date.parse(due) - now;
    const abs = Math.abs(diff);
    const amount = abs >= DAY ? `${Math.round(abs / DAY)}d` : abs >= HOUR ? `${Math.round(abs / HOUR)}h` : `${Math.max(1, Math.round(abs / 60000))}m`;
    return diff < 0 ? { text: `Overdue ${amount}`, overdue: true } : { text: `Due in ${amount}`, overdue: false };
}
