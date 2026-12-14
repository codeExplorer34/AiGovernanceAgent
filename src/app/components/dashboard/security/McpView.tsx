import React, { useMemo, useState } from "react";
import { Check, FolderGit2, Laptop, Lock, LockOpen, Plug, Plus, Server } from "lucide-react";
import { toast } from "sonner";
import { useSecurity } from "../../security-context";
import type { McpServer } from "../../security-types";
import type { ShadowAIStatus } from "../../types";
import { DashSelect } from "../DashSelect";
import { RelativeTime } from "../RelativeTime";
import { EmptyState } from "../states";
import { Panel, PillButton, RiskChip, nameOf, statusTone } from "../ui";
import {
    ApprovalChain,
    Breakdown,
    DetailPanel,
    IdChip,
    InsightNote,
    LIST_TD,
    LIST_TH,
    SectionLabel,
    SplitLayout,
    StackedBar,
    StatTiles,
    StatusDot,
    rowClass,
} from "../kit";
import { McpRequestDialog } from "./McpRequestDialog";
import { useReason } from "../ReasonDialog";

type StatusFilter = "open" | "all" | "Approved";

const STATUS_LABEL: Record<ShadowAIStatus, string> = { Unapproved: "Not allowlisted", "Under Review": "In review", Approved: "Allowlisted" };

function McpDetail({ server, onClose }: { server: McpServer; onClose: () => void }) {
    const { decideMcp } = useSecurity();
    const askReason = useReason();
    const decide = async (status: ShadowAIStatus, message: string) => {
        const verb = status === "Approved" ? "Allowlist" : status === "Unapproved" ? "Block" : "Send back";
        const reason = await askReason({
            title: `${verb} ${server.name}`,
            detail: `${server.client} on ${server.endpoints} endpoints; reaches ${server.data_scope.toLowerCase()}.`,
            confirmLabel: verb,
            tone: status === "Unapproved" ? "danger" : "default",
        });
        if (!reason) return;
        decideMcp(server.server_id, status, reason);
        toast.success(message);
    };
    const settled = server.status === "Approved";
    return (
        <DetailPanel
            label="MCP server details"
            id={<IdChip id={server.server_id} icon={<Plug className="size-3" aria-hidden="true" />} />}
            status={<StatusDot tone={statusTone(server.status)}>{STATUS_LABEL[server.status]}</StatusDot>}
            title={server.name}
            subtitle={`${server.publisher} server · ${server.client} · found by ${server.found_in.toLowerCase()}`}
            onClose={onClose}
            footer={
                settled ? (
                    <PillButton onClick={() => decide("Unapproved", `${server.name} removed from the allowlist and blocked.`)}>Block</PillButton>
                ) : (
                    <>
                        <PillButton onClick={() => decide("Unapproved", `${server.name} blocked on all endpoints.`)}>Block</PillButton>
                        <PillButton onClick={() => decide("Under Review", `${server.name} sent back to ${nameOf(server.requested_by)}.`)}>Send back</PillButton>
                        <PillButton variant="solid" onClick={() => decide("Approved", `${server.name} allowlisted behind the MCP gateway.`)}>
                            <Check aria-hidden="true" /> Allowlist
                        </PillButton>
                    </>
                )
            }
        >
            <StatTiles
                tiles={[
                    { icon: <Laptop />, label: "Endpoints", value: server.endpoints },
                    { icon: <Server />, label: "Transport", value: server.transport },
                    { icon: server.mdm_locked ? <Lock /> : <LockOpen />, label: "MDM lock", value: server.mdm_locked ? "Locked" : "Open" },
                ]}
            />
            <p className="text-sm leading-relaxed">{server.reason}</p>
            <div className="flex flex-col gap-2">
                <SectionLabel>What it can reach</SectionLabel>
                <Breakdown
                    rows={[
                        { label: "Data", value: server.data_scope },
                        { label: "Tools", value: <span className="font-mono text-xs">{server.tools.join(", ")}</span> },
                        { label: "Found in", value: <span className="font-mono text-xs">{server.location}</span> },
                        { label: "Risk", value: <RiskChip risk={server.risk} /> },
                    ]}
                />
            </div>
            <div className="flex flex-col gap-3">
                <SectionLabel>Approval chain</SectionLabel>
                <ApprovalChain steps={server.chain} />
            </div>
        </DetailPanel>
    );
}

export function McpView() {
    const { mcpServers } = useSecurity();
    const [filter, setFilter] = useState<StatusFilter>("open");
    const [selectedId, setSelectedId] = useState<string | null>(mcpServers.find((s) => s.status !== "Approved")?.server_id ?? null);
    const [requesting, setRequesting] = useState(false);

    const rows = useMemo(
        () => mcpServers.filter((s) => (filter === "all" ? true : filter === "open" ? s.status !== "Approved" : s.status === "Approved")),
        [mcpServers, filter]
    );
    const selected = mcpServers.find((s) => s.server_id === selectedId) ?? null;
    const byRisk = (risk: string) => mcpServers.filter((s) => s.status !== "Approved" && s.risk === risk).length;
    const unlocked = mcpServers.filter((s) => !s.mdm_locked).reduce((sum, s) => sum + s.endpoints, 0);
    const worst = mcpServers.find((s) => s.status === "Unapproved" && s.risk === "High");

    return (
        <>
            <div className="flex flex-wrap items-center justify-end gap-2">
                <DashSelect<StatusFilter>
                    label="Status"
                    value={filter}
                    onChange={setFilter}
                    options={[
                        { value: "open", label: "Status: Open" },
                        { value: "Approved", label: "Status: Allowlisted" },
                        { value: "all", label: "Status: All" },
                    ]}
                />
                <PillButton variant="solid" onClick={() => setRequesting(true)}>
                    <Plus aria-hidden="true" /> Request MCP server
                </PillButton>
            </div>
            <SplitLayout
                list={
                    <Panel className="flex flex-col gap-5">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px] border-separate border-spacing-y-1">
                                <thead>
                                    <tr>
                                        <th scope="col" className={`${LIST_TH} w-[12%]`}>Server</th>
                                        <th scope="col" className={`${LIST_TH} w-[24%]`}>Name and where found</th>
                                        <th scope="col" className={`${LIST_TH} w-[30%]`}>Data it can reach</th>
                                        <th scope="col" className={`${LIST_TH} w-[10%] text-right`}>Endpoints</th>
                                        <th scope="col" className={`${LIST_TH} w-[10%]`}>Risk</th>
                                        <th scope="col" className={`${LIST_TH} w-[14%]`}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length === 0 && (
                                        <tr>
                                            <td colSpan={6}>
                                                <EmptyState title="Nothing open" text="Every MCP server found so far is allowlisted or blocked." action={{ label: "Show all", onClick: () => setFilter("all") }} />
                                            </td>
                                        </tr>
                                    )}
                                    {rows.map((server) => (
                                        <tr
                                            key={server.server_id}
                                            tabIndex={0}
                                            aria-selected={server.server_id === selectedId}
                                            onClick={() => setSelectedId(server.server_id)}
                                            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSelectedId(server.server_id))}
                                            className={rowClass(server.server_id === selectedId)}
                                        >
                                            <td className={LIST_TD}><IdChip id={server.server_id} icon={<Plug className="size-3" aria-hidden="true" />} /></td>
                                            <td className={LIST_TD}>
                                                <div className="flex items-center gap-3">
                                                    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--d-surface)] text-[var(--d-text-2)]">
                                                        {server.found_in === "Repo config" ? <FolderGit2 className="size-4" /> : <Laptop className="size-4" />}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="font-medium">{server.name}</p>
                                                        <p className="truncate text-xs text-muted-foreground">{server.client} · {server.found_in}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className={`${LIST_TD} text-[var(--d-text-2)]`}>{server.data_scope}</td>
                                            <td className={`${LIST_TD} text-right tabular-nums`}>{server.endpoints}</td>
                                            <td className={LIST_TD}><RiskChip risk={server.risk} /></td>
                                            <td className={LIST_TD}>
                                                <StatusDot tone={statusTone(server.status)}>{STATUS_LABEL[server.status]}</StatusDot>
                                                <span className="mt-1 block text-xs text-muted-foreground">
                                                    Seen <RelativeTime iso={server.first_seen} />
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <StackedBar
                            title="Open MCP servers by risk"
                            aside={`${unlocked} endpoints without an MDM lock`}
                            segments={[
                                { label: "High", value: byRisk("High"), display: String(byRisk("High")), color: "#E5603F" },
                                { label: "Medium", value: byRisk("Medium"), display: String(byRisk("Medium")), color: "#D99A1E" },
                                { label: "Low", value: byRisk("Low"), display: String(byRisk("Low")), color: "#3E9A6A" },
                            ]}
                        />
                        {worst && (
                            <InsightNote>
                                {worst.name} on {worst.client} reaches {worst.data_scope.toLowerCase()} and isn't behind the gateway. Block it, or allowlist it with a read-only
                                credential.
                            </InsightNote>
                        )}
                    </Panel>
                }
                detail={
                    selected ? (
                        <McpDetail server={selected} onClose={() => setSelectedId(null)} />
                    ) : (
                        <Panel className="flex min-h-[18rem] flex-col items-center justify-center gap-2 text-center">
                            <p className="font-medium">No server selected</p>
                            <p className="max-w-[16rem] text-sm text-muted-foreground">Pick a row to see what it can reach and who approves it.</p>
                        </Panel>
                    )
                }
            />
            <McpRequestDialog
                open={requesting}
                onOpenChange={setRequesting}
                onSubmitted={(id) => {
                    setFilter("open");
                    setSelectedId(id);
                }}
            />
        </>
    );
}
