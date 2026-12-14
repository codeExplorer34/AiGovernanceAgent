import type { AIEvent, ControlAuditEntry, DashboardMetrics, Policy, ShadowAIDetection } from "../../types";
import { DELETION_STEPS, type AiVendor, type DeletionRequest, type McpServer } from "../../security-types";

/**
 * The dashboard assistant's answers. It reads only the data on screen (events, policies,
 * shadow AI, the audit log and the headline metrics) and never makes anything up: when a
 * question falls outside that data it says so and suggests what it can answer.
 */

export interface AssistantData {
    events: readonly AIEvent[];
    policies: readonly Policy[];
    shadowAI: readonly ShadowAIDetection[];
    controlAuditLogs: readonly ControlAuditEntry[];
    metrics: DashboardMetrics;
    mcpServers?: readonly McpServer[];
    vendors?: readonly AiVendor[];
    deletions?: readonly DeletionRequest[];
}

export type AssistantAction =
    | { kind: "event"; label: string; eventId: string }
    | { kind: "policy"; label: string; policyId: string }
    | { kind: "view"; label: string; view: "ai-activity" | "policy-enforcement" | "shadow-ai" | "vendors" | "audit-logs" | "settings"; tab?: string }
    | { kind: "search"; label: string; query: string }
    | { kind: "decision"; label: string; decision: "Allowed" | "Flagged" | "Blocked" };

export interface AssistantAnswer {
    text: string;
    /** Short supporting lines, shown as a list under the answer */
    points?: string[];
    actions?: AssistantAction[];
}

export const SUGGESTIONS: readonly string[] = [
    "What needs my review?",
    "How many requests were blocked?",
    "Which shadow AI tools are unapproved?",
    "Explain evt_2026_003",
    "What does P-102 do?",
    "Is the audit log intact?",
    "Which MCP servers aren't allowlisted?",
    "Is any vendor training on our data?",
    "Which deletions are due?",
];

const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (part: number, total: number) => (total === 0 ? "0%" : `${((part / total) * 100).toFixed(1)}%`);
const isPending = (e: AIEvent) => e.decision === "Flagged" && (e.review_status ?? "Pending") === "Pending";
const eventLine = (e: AIEvent) => `${e.event_id}: ${e.team} · ${e.app} → ${e.model}, ${e.decision.toLowerCase()} (${e.risk_level.toLowerCase()} risk)`;

function aboutEvent(event: AIEvent): AssistantAnswer {
    const policies = event.triggered_policies?.length ? event.triggered_policies.join(", ") : event.policy_triggered;
    const points = [
        `${event.team} sent ${event.data_type.toLowerCase()} from ${event.app} to ${event.model}.`,
        policies ? `Policy: ${policies}${event.regulation_mapping ? ` (${event.regulation_mapping})` : ""}.` : "No policy was triggered.",
        event.detected_entities?.length ? `Detected: ${event.detected_entities.join(", ")}.` : "No sensitive entities were detected.",
    ];
    if (event.decision === "Flagged") points.push(`Review: ${event.review_status ?? "Pending"}${event.reviewer ? ` by ${event.reviewer}` : ""}.`);
    return {
        text: `${event.event_id} was ${event.decision.toLowerCase()} at ${event.risk_level.toLowerCase()} risk. ${event.explanation ?? ""}`.trim(),
        points,
        actions: [{ kind: "event", label: `Open ${event.event_id}`, eventId: event.event_id }],
    };
}

function aboutPolicy(policy: Policy): AssistantAnswer {
    return {
        text: `${policy.policy_id} · ${policy.name}. ${policy.description}`,
        points: [
            `Status: ${policy.status}${policy.enforcement_mode ? `, ${policy.enforcement_mode === "Enforce" ? "enforcing" : "audit only"}` : ""}.`,
            `Regulation: ${policy.regulation}. Risk level: ${policy.risk_level}.`,
            `${fmt(policy.violation_count)} violations recorded${policy.version ? ` on ${policy.version}` : ""}.`,
        ],
        actions: [{ kind: "policy", label: `Show ${policy.policy_id}`, policyId: policy.policy_id }],
    };
}

function aboutTool(tool: ShadowAIDetection): AssistantAnswer {
    return {
        text: `${tool.tool_name} (${tool.detection_id}) is ${tool.status.toLowerCase()}. SURO saw ${fmt(tool.request_count)} requests to it from ${tool.source_app}.`,
        points: [`Risk: ${tool.risk_level}.`, `Used by: ${tool.user}.`],
        actions: [{ kind: "view", label: "Open Shadow AI", view: "shadow-ai" }],
    };
}

function decisionCounts({ metrics }: AssistantData, q: string): AssistantAnswer | null {
    const decision = /block/.test(q) ? "Blocked" : /flag/.test(q) ? "Flagged" : /allow/.test(q) ? "Allowed" : null;
    if (!decision && !/how many|total|requests|volume|overview|summary/.test(q)) return null;
    const { total_requests: total, allowed_count: allowed, flagged_count: flagged, blocked_count: blocked } = metrics;
    if (decision) {
        const count = { Allowed: allowed, Flagged: flagged, Blocked: blocked }[decision];
        return {
            text: `${fmt(count)} of ${fmt(total)} requests were ${decision.toLowerCase()} this week, ${pct(count, total)}.`,
            actions: [{ kind: "decision", label: `See ${decision.toLowerCase()} events`, decision }],
        };
    }
    return {
        text: `SURO checked ${fmt(total)} requests this week.`,
        points: [`Allowed: ${fmt(allowed)} (${pct(allowed, total)})`, `Flagged: ${fmt(flagged)} (${pct(flagged, total)})`, `Blocked: ${fmt(blocked)} (${pct(blocked, total)})`],
        actions: [{ kind: "view", label: "Open AI activity", view: "ai-activity" }],
    };
}

function pendingReviews({ events, shadowAI }: AssistantData): AssistantAnswer {
    const pending = events.filter(isPending);
    const tools = shadowAI.filter((s) => s.status === "Under Review");
    if (pending.length + tools.length === 0) return { text: "Nothing is waiting on you. Every flagged request and new tool has been reviewed." };
    return {
        text: `${pending.length + tools.length} items are waiting: ${pending.length} flagged requests and ${tools.length} AI tools under review.`,
        points: [...pending.slice(0, 4).map(eventLine), ...tools.map((t) => `${t.detection_id}: ${t.tool_name}, ${fmt(t.request_count)} requests`)],
        actions: pending[0] ? [{ kind: "event", label: `Review ${pending[0].event_id}`, eventId: pending[0].event_id }] : [{ kind: "view", label: "Open Shadow AI", view: "shadow-ai" }],
    };
}

function shadowSummary({ shadowAI }: AssistantData): AssistantAnswer {
    const notApproved = shadowAI.filter((s) => s.status !== "Approved");
    return {
        text: `SURO has found ${shadowAI.length} AI tools in use; ${notApproved.length} are not approved yet.`,
        points: notApproved.map((t) => `${t.tool_name}: ${t.status.toLowerCase()}, ${fmt(t.request_count)} requests, ${t.risk_level.toLowerCase()} risk`),
        actions: [{ kind: "view", label: "Open Shadow AI", view: "shadow-ai" }],
    };
}

function auditChain({ events, controlAuditLogs }: AssistantData): AssistantAnswer {
    return {
        text: `The audit log holds ${events.length} request records and ${controlAuditLogs.length} control changes. Each entry stores the hash of the one before it, so an edited or deleted entry breaks the chain.`,
        points: ["Open the audit log to run the chain check and export the log as CSV."],
        actions: [{ kind: "view", label: "Open the audit log", view: "audit-logs" }],
    };
}

function highRisk({ events }: AssistantData): AssistantAnswer {
    const high = events.filter((e) => e.risk_level === "High");
    return {
        text: `${high.length} recorded requests are high risk.`,
        points: high.slice(0, 5).map(eventLine),
        actions: high[0] ? [{ kind: "event", label: `Open ${high[0].event_id}`, eventId: high[0].event_id }] : undefined,
    };
}

function teamActivity({ events }: AssistantData, team: string): AssistantAnswer {
    const rows = events.filter((e) => e.team.toLowerCase() === team.toLowerCase());
    const by = (d: string) => rows.filter((e) => e.decision === d).length;
    return {
        text: `${rows[0]?.team ?? team} has ${rows.length} recorded requests: ${by("Allowed")} allowed, ${by("Flagged")} flagged and ${by("Blocked")} blocked.`,
        points: rows.slice(0, 4).map(eventLine),
        actions: [{ kind: "search", label: `Show ${rows[0]?.team ?? team}'s events`, query: rows[0]?.team ?? team }],
    };
}

function mcpSummary({ mcpServers = [] }: AssistantData): AssistantAnswer {
    const open = mcpServers.filter((s) => s.status !== "Approved");
    const unlocked = mcpServers.filter((s) => !s.mdm_locked).reduce((sum, s) => sum + s.endpoints, 0);
    return {
        text: `SURO found ${mcpServers.length} MCP servers; ${open.length} aren't allowlisted yet, and ${unlocked} endpoints have no MDM lock on their MCP settings.`,
        points: open.map((s) => `${s.name} (${s.client}): ${s.data_scope.toLowerCase()}, ${s.risk.toLowerCase()} risk`),
        actions: [{ kind: "view", label: "Open Shadow MCP", view: "shadow-ai", tab: "mcp" }],
    };
}

function aboutMcp(server: McpServer): AssistantAnswer {
    return {
        text: `${server.name} is ${server.status === "Approved" ? "allowlisted" : server.status === "Under Review" ? "in review" : "not allowlisted"}. It runs in ${server.client} on ${server.endpoints} endpoints and can reach ${server.data_scope.toLowerCase()}.`,
        points: [`Tools: ${server.tools.join(", ")}.`, `Found in: ${server.location}.`, server.reason],
        actions: [{ kind: "view", label: "Open Shadow MCP", view: "shadow-ai", tab: "mcp" }],
    };
}

function vendorTraining({ vendors = [] }: AssistantData): AssistantAnswer {
    const risky = vendors.filter((v) => v.training !== "Off by contract and setting");
    const hits = vendors.filter((v) => v.canary.result === "Hit");
    return {
        text: hits.length
            ? `${hits.map((v) => v.name).join(", ")} completed a seeded canary record, which suggests your data reached its model. ${risky.length} of ${vendors.length} vendors aren't contractually barred from training.`
            : `No canary has been found at any vendor. ${risky.length} of ${vendors.length} vendors aren't contractually barred from training.`,
        points: risky.map((v) => `${v.name}: training ${v.training.toLowerCase()}, DPA ${v.dpa.toLowerCase()}`),
        actions: [{ kind: "view", label: "Open AI vendors", view: "vendors" }],
    };
}

function aboutVendor(vendor: AiVendor): AssistantAnswer {
    return {
        text: `${vendor.name} (${vendor.account}): training ${vendor.training.toLowerCase()}, retention ${vendor.retention.toLowerCase()}, keys ${vendor.keys.toLowerCase()}. Last canary result: ${vendor.canary.result.toLowerCase()}.`,
        points: [
            `Minimise ${vendor.controls.minimise}, Mediate ${vendor.controls.mediate}, Contain ${vendor.controls.contain}, Verify ${vendor.controls.verify}.`,
            vendor.note,
        ],
        actions: [{ kind: "view", label: "Open AI vendors", view: "vendors" }],
    };
}

function deletionSummary({ deletions = [], vendors = [] }: AssistantData): AssistantAnswer {
    const open = deletions.filter((d) => d.step < DELETION_STEPS.length - 1);
    const name = (id: string) => vendors.find((v) => v.vendor_id === id)?.name ?? id;
    return {
        text: `${open.length} deletion requests are open.`,
        points: open.map((d) => `${d.request_id}: ${d.trigger.toLowerCase()} at ${name(d.vendor_id)}, data in ${d.location.toLowerCase()}, now ${DELETION_STEPS[d.step].toLowerCase()}`),
        actions: [{ kind: "view", label: "Open deletion requests", view: "vendors", tab: "deletion" }],
    };
}

const HELP: AssistantAnswer = {
    text: "I answer from the data in this dashboard: requests, decisions, policies, shadow AI tools, MCP servers, AI vendors, deletions, reviews and the audit log.",
    points: [...SUGGESTIONS.slice(0, 4), "Or name a team, app, model, event ID or policy ID."],
};

/** Answer one question from the dashboard data */
export function answer(question: string, data: AssistantData): AssistantAnswer {
    const raw = question.trim();
    const q = raw.toLowerCase();
    if (!q) return HELP;

    const eventId = q.match(/evt_[a-z0-9_]+/)?.[0];
    if (eventId) {
        const event = data.events.find((e) => e.event_id.toLowerCase() === eventId);
        return event ? aboutEvent(event) : { text: `There's no event called ${eventId} in this dashboard.`, actions: [{ kind: "view", label: "Open AI activity", view: "ai-activity" }] };
    }
    const policyId = q.match(/\bp-?\d{3}\b/)?.[0];
    if (policyId) {
        const id = policyId.replace(/^p-?/, "P-");
        const policy = data.policies.find((p) => p.policy_id === id);
        return policy ? aboutPolicy(policy) : { text: `There's no policy ${id}. The dashboard has ${data.policies.map((p) => p.policy_id).join(", ")}.` };
    }
    const server = data.mcpServers?.find((m) => q.includes(m.server_id) || new RegExp(`\\b${m.name.replace(/[-]/g, "\\-")}\\b`).test(q));
    if (server) return aboutMcp(server);
    const vendor = data.vendors?.find((v) => q.includes(v.vendor_id) || q.includes(v.name.toLowerCase()));
    if (vendor) return aboutVendor(vendor);
    if (/\bmcp\b/.test(q)) return mcpSummary(data);
    if (/delet|erasure|forget|dpdp|right to be/.test(q)) return deletionSummary(data);
    if (/train|canary|retention|vendor|zero data/.test(q)) return vendorTraining(data);
    const tool = data.shadowAI.find((t) => q.includes(t.detection_id) || q.includes(t.tool_name.toLowerCase().split(" (")[0]));
    if (tool) return aboutTool(tool);
    const policyByName = data.policies.find((p) => q.includes(p.name.toLowerCase()));
    if (policyByName) return aboutPolicy(policyByName);

    if (/^(help|hi|hello|hey)\b|what can you|how do (i|you)/.test(q)) return HELP;
    // Shadow AI first: "unapproved" contains "approve", which would otherwise read as a review question
    if (/shadow|unapproved|unsanctioned|tools?\b/.test(q)) return shadowSummary(data);
    if (/review|pending|waiting|\bapprove\b|to do|todo/.test(q)) return pendingReviews(data);
    if (/audit|hash|chain|integrity|tamper|log/.test(q)) return auditChain(data);
    if (/score/.test(q)) {
        return { text: `The governance score is ${data.metrics.governance_score}/100, with overall risk ${data.metrics.overall_risk.toLowerCase()}. ${data.metrics.active_policies} policies are active.` };
    }
    if (/high[- ]risk|riskiest|dangerous/.test(q)) return highRisk(data);
    if (/polic(y|ies)/.test(q)) {
        const active = data.policies.filter((p) => p.status === "Active");
        return {
            text: `${active.length} of ${data.policies.length} policies are active.`,
            points: data.policies.map((p) => `${p.policy_id} · ${p.name}: ${p.status.toLowerCase()}, ${fmt(p.violation_count)} violations`),
            actions: [{ kind: "view", label: "Open Policies", view: "policy-enforcement" }],
        };
    }
    const team = data.events.map((e) => e.team).find((t) => q.includes(t.toLowerCase()));
    if (team) return teamActivity(data, team);
    const counts = decisionCounts(data, q);
    if (counts) return counts;

    const words = q.split(/\s+/).filter((w) => w.length > 2);
    const matches = data.events.filter((e) =>
        words.some((w) => [e.app, e.model, e.data_type, e.user ?? ""].some((field) => field.toLowerCase().includes(w)))
    );
    if (matches.length > 0) {
        return {
            text: `${matches.length} recorded ${matches.length === 1 ? "request matches" : "requests match"} “${raw}”.`,
            points: matches.slice(0, 5).map(eventLine),
            actions: [{ kind: "event", label: `Open ${matches[0].event_id}`, eventId: matches[0].event_id }],
        };
    }
    return {
        text: `I couldn't find anything about “${raw}” in this dashboard. I only answer from its requests, policies, tools and audit log.`,
        points: SUGGESTIONS.slice(0, 3),
    };
}
