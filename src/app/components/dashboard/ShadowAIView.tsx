import React from "react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { useGovernance } from "../governance-context";
import type { ShadowAIDetection, ShadowAIStatus } from "../types";
import { Chip, EmberPanel, PageHeader, Panel, PanelHeader, PillButton, RiskChip, TD, TH, fmt, initialsOf, nameOf, statusTone } from "./ui";
import { EmptyState } from "./states";
import { useReason } from "./ReasonDialog";
import { useSearchParams } from "react-router-dom";
import { useSecurity } from "../security-context";
import { SubTabs, Toolbar } from "./kit";
import { McpView } from "./security/McpView";

const DETECTION_SOURCES = [
    { title: "01 BROWSER", text: "The extension spots AI sites and what is pasted into them." },
    { title: "02 NETWORK", text: "Gateway logs catch calls to AI APIs that skip SURO." },
    { title: "03 WORKSPACE APPS", text: "Slack and desktop installs that add AI bots." },
] as const;

function Actions({ tool }: { tool: ShadowAIDetection }) {
    const { updateShadowAIStatus } = useGovernance();
    const askReason = useReason();
    const set = async (status: ShadowAIStatus, title: string, message: string) => {
        const reason = await askReason({
            title,
            detail: `${tool.tool_name}, used by ${tool.user} from ${tool.source_app}.`,
            confirmLabel: status === "Approved" ? "Approve" : status === "Unapproved" ? "Block" : "Move to review",
            tone: status === "Unapproved" ? "danger" : "default",
        });
        if (!reason) return;
        updateShadowAIStatus(tool.detection_id, status, reason);
        toast.success(message);
    };
    return (
        <div className="inline-flex gap-2">
            {tool.status === "Unapproved" && (
                <PillButton size="sm" onClick={() => set("Under Review", `Move ${tool.tool_name} to review`, `${tool.tool_name} moved to review.`)}>
                    Review
                </PillButton>
            )}
            {tool.status !== "Unapproved" && (
                <PillButton size="sm" onClick={() => set("Unapproved", `Block ${tool.tool_name}`, `${tool.tool_name} blocked and logged.`)}>
                    Block
                </PillButton>
            )}
            {tool.status !== "Approved" && (
                <PillButton size="sm" variant="solid" onClick={() => set("Approved", `Approve ${tool.tool_name}`, `${tool.tool_name} approved and logged.`)}>
                    Approve
                </PillButton>
            )}
        </div>
    );
}

type ShadowTab = "tools" | "mcp";

export function ShadowAIView() {
    const { shadowAI, metrics } = useGovernance();
    const { mcpServers } = useSecurity();
    const [params, setParams] = useSearchParams();
    const tab: ShadowTab = params.get("tab") === "mcp" ? "mcp" : "tools";
    const setTab = (next: ShadowTab) =>
        setParams((prev) => {
            const p = new URLSearchParams(prev);
            if (next === "mcp") p.set("tab", "mcp");
            else p.delete("tab");
            return p;
        });
    const openMcp = mcpServers.filter((s) => s.status !== "Approved");
    const tabs = (
        <Toolbar>
            <SubTabs<ShadowTab>
                label="Shadow AI views"
                value={tab}
                onChange={setTab}
                tabs={[
                    { id: "tools", label: "AI tools", count: shadowAI.filter((t) => t.status !== "Approved").length },
                    { id: "mcp", label: "MCP servers", count: openMcp.length },
                ]}
            />
        </Toolbar>
    );

    if (tab === "mcp") {
        const endpoints = mcpServers.reduce((sum, s) => sum + s.endpoints, 0);
        return (
            <>
                <PageHeader
                    title="Shadow MCP"
                    lead="MCP servers your people's AI tools connect to, found on laptops and in repos. Allowlist the ones you trust behind the gateway."
                    stats={[
                        { label: "Servers found", value: mcpServers.length },
                        { label: "Not allowlisted", value: openMcp.length, note: <span className="text-xs font-medium text-[var(--d-bad-fg)]">{openMcp.filter((s) => s.risk === "High").length} high</span> },
                        { label: "Endpoints", value: endpoints },
                        { label: "MDM locked", value: `${mcpServers.filter((s) => s.mdm_locked).length}/${mcpServers.length}` },
                    ]}
                />
                {tabs}
                <McpView />
            </>
        );
    }
    const tools = [...shadowAI].sort((a, b) => b.request_count - a.request_count);
    const unapproved = tools.filter((t) => t.status === "Unapproved");
    // The card counts only tools without approval, so its total and its bars always agree
    const notApproved = tools.filter((t) => t.status !== "Approved");
    const notApprovedRequests = notApproved.reduce((sum, t) => sum + t.request_count, 0);
    const peak = Math.max(1, ...notApproved.map((t) => t.request_count));
    const busiestUnapproved = unapproved[0];

    return (
        <>
            <PageHeader
                title="Shadow AI"
                lead="AI tools people use without approval, found in browsers, chat apps and scripts."
                stats={[
                    { label: "Tools detected", value: tools.length, note: <span className="text-xs text-muted-foreground">{tools.filter((t) => t.is_new).length} new</span> },
                    { label: "Unapproved", value: unapproved.length },
                    { label: "Under review", value: tools.filter((t) => t.status === "Under Review").length },
                ]}
            />
            {tabs}

            <div className="flex flex-wrap items-stretch gap-4">
                <EmberPanel aria-label="Requests to tools without approval" className="order-last max-w-full flex-[1_1_360px]">
                    <p className="text-[0.9375rem] font-semibold">Requests to tools without approval</p>
                    <div>
                        <p className="text-[3rem] font-semibold leading-none tracking-[-0.02em] tabular-nums">{fmt(notApprovedRequests)}</p>
                        <p className="mt-2 text-[0.8125rem] opacity-80">
                            this week, from {notApproved.length} {notApproved.length === 1 ? "tool" : "tools"} that are unapproved or in review
                        </p>
                    </div>
                    <ul className="flex flex-col gap-3" aria-label="Requests by tool">
                        {notApproved.map((tool) => (
                            <li key={tool.detection_id} className="grid grid-cols-[8.25rem_minmax(0,1fr)_3.25rem] items-center gap-2.5 text-[0.8125rem]">
                                <span className="truncate">{tool.tool_name}</span>
                                <span aria-hidden="true" className="h-2.5 rounded-full bg-white/20">
                                    <span
                                        className="block h-2.5 rounded-full bg-white/80"
                                        style={{ width: `${Math.max(3, (tool.request_count / peak) * 100)}%` }}
                                    />
                                </span>
                                <span className="text-right font-semibold tabular-nums">{fmt(tool.request_count)}</span>
                            </li>
                        ))}
                    </ul>
                    {busiestUnapproved && (
                        <div className="mt-auto rounded-[18px] border border-white/25 bg-white/[0.05] p-4">
                            <p className="font-mono text-xs font-semibold tracking-[0.08em] opacity-90">SURO NOTE</p>
                            <p className="mt-2 text-sm leading-snug">
                                {busiestUnapproved.tool_name} in {busiestUnapproved.source_app} is the busiest unapproved tool, with {fmt(busiestUnapproved.request_count)} requests. Routing it through the approved gateway would bring them under policy.
                            </p>
                        </div>
                    )}
                </EmberPanel>

                <Panel className="min-w-0 flex-[999_1_640px]">
                    <PanelHeader title="Detected tools">
                        <span className="text-xs text-muted-foreground">Approve to allow a tool, block to stop its traffic</span>
                    </PanelHeader>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] border-separate border-spacing-0">
                            <thead>
                                <tr>
                                    <th scope="col" className={`${TH} w-[29%]`}>Tool</th>
                                    <th scope="col" className={`${TH} w-[19%]`}>Seen in</th>
                                    <th scope="col" className={`${TH} w-[11%]`}>Risk</th>
                                    <th scope="col" className={`${TH} w-[10%] text-right`}>Requests</th>
                                    <th scope="col" className={`${TH} w-[13%]`}>Status</th>
                                    <th scope="col" className={`${TH} w-[18%] text-right`}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tools.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className={TD}>
                                            <EmptyState title="No shadow AI found" text="Every AI tool seen on the network is approved. New ones will appear here as SURO finds them." />
                                        </td>
                                    </tr>
                                )}
                                {tools.map((tool) => (
                                    <tr key={tool.detection_id}>
                                        <td className={TD}>
                                            <div className="flex items-center gap-2.5">
                                                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--d-surface)] text-[0.8125rem] font-semibold">
                                                    {initialsOf(tool.tool_name)}
                                                </span>
                                                <div>
                                                    <p className="flex items-center gap-2 font-medium">
                                                        {tool.tool_name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {tool.is_new && <span className="font-medium text-[var(--d-ember-text)]">New · </span>}
                                                        {nameOf(tool.user)} · last seen {formatDistanceToNow(new Date(tool.last_seen), { addSuffix: true })}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className={`${TD} text-[var(--d-text-2)]`}>{tool.source_app}</td>
                                        <td className={TD}><RiskChip risk={tool.risk_level} /></td>
                                        <td className={`${TD} text-right font-medium tabular-nums`}>{fmt(tool.request_count)}</td>
                                        <td className={TD}><Chip tone={statusTone(tool.status)}>{tool.status}</Chip></td>
                                        <td className={`${TD} text-right`}><Actions tool={tool} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <ol className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-5 border-t border-[var(--d-line)] pt-[18px]">
                        {DETECTION_SOURCES.map((source) => (
                            <li key={source.title}>
                                <p className="font-mono text-xs font-semibold text-[var(--d-ember-text)]">{source.title}</p>
                                <p className="mt-1.5 text-[0.8125rem] leading-snug text-[var(--d-text-2)]">{source.text}</p>
                            </li>
                        ))}
                    </ol>
                </Panel>
            </div>
        </>
    );
}
