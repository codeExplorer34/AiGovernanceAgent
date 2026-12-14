import React, { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { useGovernance } from "../governance-context";
import type { EnforcementMode, Policy } from "../types";
import { EmberPanel, PageHeader, Panel, PanelHeader, PillButton, RiskChip, TD, TH } from "./ui";
import { EmptyState } from "./states";
import { useReason } from "./ReasonDialog";

interface PoliciesViewProps {
    onViewEvents: () => void;
    onViewHistory: () => void;
}

const MODES: readonly EnforcementMode[] = ["Enforce", "Audit Only"];

/** The policy's stored fields, shown as the rule definition */
function ruleText(policy: Policy): string {
    return [
        `policy: ${policy.policy_id}`,
        `risk: ${policy.risk_level.toLowerCase()}`,
        `regulation: ${policy.regulation}`,
        `mode: ${(policy.enforcement_mode ?? "Enforce").toLowerCase()}`,
        `status: ${policy.status.toLowerCase()}`,
        `owner: ${policy.owner ?? "unassigned"}`,
    ].join("\n");
}

function ModeSwitch({ policy }: { policy: Policy }) {
    const { updatePolicyMode } = useGovernance();
    const askReason = useReason();
    const current = policy.enforcement_mode ?? "Enforce";
    return (
        <div role="group" aria-label={`${policy.name} mode`} className="inline-flex rounded-full bg-[var(--d-surface)] p-[3px]">
            {MODES.map((mode) => {
                const active = mode === current;
                return (
                    <button
                        key={mode}
                        type="button"
                        aria-pressed={active}
                        onClick={async () => {
                            if (active) return;
                            const reason = await askReason({
                                title: `Set ${policy.policy_id} to ${mode === "Enforce" ? "enforce" : "audit only"}`,
                                detail:
                                    mode === "Audit Only"
                                        ? `${policy.name} will log matches but stop blocking or redacting them.`
                                        : `${policy.name} will start blocking and redacting matches.`,
                                confirmLabel: mode === "Enforce" ? "Enforce" : "Switch to audit only",
                                tone: mode === "Audit Only" ? "danger" : "default",
                            });
                            if (!reason) return;
                            updatePolicyMode(policy.policy_id, mode, reason);
                            toast.info(`${policy.policy_id} set to ${mode.toLowerCase()} and logged.`);
                        }}
                        className={cn(
                            "h-[34px] rounded-full px-3.5 text-[0.8125rem] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]",
                            active ? (mode === "Enforce" ? "bg-foreground text-background" : "bg-[var(--d-raised)] text-foreground shadow-sm") : "text-[var(--d-text-2)] hover:text-foreground"
                        )}
                    >
                        {mode === "Audit Only" ? "Audit only" : mode}
                    </button>
                );
            })}
        </div>
    );
}

function ActiveSwitch({ policy }: { policy: Policy }) {
    const { togglePolicy } = useGovernance();
    const askReason = useReason();
    const on = policy.status === "Active";
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={`${policy.name} active`}
            onClick={async () => {
                const reason = await askReason({
                    title: `${on ? "Turn off" : "Turn on"} ${policy.policy_id}`,
                    detail: on
                        ? `${policy.name} will stop checking requests until someone turns it back on. It covers ${policy.regulation}.`
                        : `${policy.name} will start checking every request again.`,
                    confirmLabel: on ? "Turn off policy" : "Turn on policy",
                    tone: on ? "danger" : "default",
                });
                if (!reason) return;
                togglePolicy(policy.policy_id, reason);
                toast[on ? "warning" : "success"](`${policy.policy_id} ${on ? "turned off" : "turned on"} and logged.`);
            }}
            className={cn(
                "flex h-7 w-12 shrink-0 rounded-full p-[3px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]",
                on ? "justify-end bg-[#E98A52]" : "justify-start bg-[var(--d-track)]"
            )}
        >
            <span className="size-[22px] rounded-full bg-white shadow" />
        </button>
    );
}

export function PoliciesView({ onViewEvents, onViewHistory }: PoliciesViewProps) {
    const { policies } = useGovernance();
    const sorted = [...policies].sort((a, b) => b.violation_count - a.violation_count);
    const [selectedId, setSelectedId] = useState(sorted[0]?.policy_id ?? "");
    const selected = policies.find((p) => p.policy_id === selectedId) ?? sorted[0];
    const peak = Math.max(1, ...policies.map((p) => p.violation_count));

    const active = policies.filter((p) => p.status === "Active").length;
    const high = policies.filter((p) => p.risk_level === "High").length;
    const violations = policies.reduce((sum, p) => sum + p.violation_count, 0);
    const auditOnly = policies.filter((p) => p.enforcement_mode === "Audit Only").length;

    return (
        <>
            <PageHeader
                title="Policies"
                lead="Rules SURO enforces on every request, each mapped to the regulation it answers to."
                stats={[
                    { label: "Active", value: active, note: <span className="text-xs text-muted-foreground">{policies.length - active} off</span> },
                    { label: "High risk", value: high },
                    { label: "Violations, 7 days", value: violations },
                    { label: "In audit-only mode", value: auditOnly },
                ]}
            >
                <PillButton variant="solid" onClick={() => toast.info("New policies are written in YAML using the SURO protocol. See Standards.")}>
                    <Plus aria-hidden="true" /> New policy
                </PillButton>
            </PageHeader>

            <div className="flex flex-wrap items-start gap-4">
                <Panel className="min-w-0 flex-[999_1_640px]">
                    <PanelHeader title="Governance policies">
                        <span className="text-xs text-muted-foreground">Sorted by violations · select one for its detail</span>
                    </PanelHeader>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[860px] border-separate border-spacing-0">
                            <thead>
                                <tr>
                                    <th scope="col" className={`${TH} w-[34%]`}>Policy</th>
                                    <th scope="col" className={`${TH} w-[11%]`}>Risk</th>
                                    <th scope="col" className={`${TH} w-[19%]`}>Violations</th>
                                    <th scope="col" className={`${TH} w-[24%]`}>Mode</th>
                                    <th scope="col" className={`${TH} w-[12%]`}>Active</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sorted.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className={TD}>
                                            <EmptyState title="No policies yet" text="Policies you write or import will be listed here, with their enforcement mode and violations." />
                                        </td>
                                    </tr>
                                )}
                                {sorted.map((policy) => (
                                    <tr key={policy.policy_id} className={cn(policy.policy_id === selected?.policy_id && "bg-[var(--d-selected)]")}>
                                        <td className={TD}>
                                            <button type="button" onClick={() => setSelectedId(policy.policy_id)} className="text-left outline-none focus-visible:underline">
                                                <span className="block font-medium">
                                                    <span className="mr-2 font-mono text-xs text-muted-foreground">{policy.policy_id}</span>
                                                    {policy.name}
                                                </span>
                                                <span className="mt-0.5 block text-xs text-muted-foreground">
                                                    {policy.regulation}
                                                    {policy.owner ? ` · ${policy.owner}` : ""}
                                                </span>
                                            </button>
                                        </td>
                                        <td className={TD}><RiskChip risk={policy.risk_level} /></td>
                                        <td className={TD}>
                                            <div className="flex items-center gap-2.5">
                                                <span className="w-8 text-right font-semibold tabular-nums">{policy.violation_count}</span>
                                                <span aria-hidden="true" className="h-1.5 flex-1 rounded-full bg-[var(--d-surface)]">
                                                    <span className="block h-1.5 rounded-full bg-foreground" style={{ width: `${(policy.violation_count / peak) * 100}%` }} />
                                                </span>
                                            </div>
                                        </td>
                                        <td className={TD}><ModeSwitch policy={policy} /></td>
                                        <td className={TD}><ActiveSwitch policy={policy} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Panel>

                {selected && (
                    <EmberPanel aria-label="Policy detail" className="max-w-full flex-[1_1_380px]">
                        <div className="flex items-center justify-between gap-3">
                            <span className="font-mono text-[0.8125rem] opacity-90">
                                {selected.policy_id}
                                {selected.version ? ` · ${selected.version}` : ""}
                            </span>
                            <span className="inline-flex h-6 items-center rounded-full bg-white/20 px-2.5 text-xs font-medium">
                                {selected.status === "Disabled" ? "Off" : selected.enforcement_mode === "Audit Only" ? "Audit only" : "Enforcing"}
                            </span>
                        </div>
                        <div>
                            <p className="text-[1.5rem] font-semibold leading-tight tracking-[-0.02em]">{selected.name}</p>
                            <p className="mt-2.5 text-sm leading-relaxed opacity-90">{selected.description}</p>
                        </div>
                        <div className="flex gap-7">
                            <div>
                                <p className="text-[2rem] font-semibold leading-none tabular-nums">{selected.violation_count}</p>
                                <p className="mt-1.5 text-xs opacity-85">violations, 7 days</p>
                            </div>
                            <div>
                                <p className="text-[2rem] font-semibold leading-none tabular-nums">{selected.risk_level}</p>
                                <p className="mt-1.5 text-xs opacity-85">risk level</p>
                            </div>
                        </div>
                        <pre className="whitespace-pre-wrap rounded-[18px] border border-white/20 bg-white/[0.05] p-4 font-mono text-[0.78rem] leading-[1.7]">
                            {ruleText(selected)}
                        </pre>
                        <dl className="grid grid-cols-2 gap-3 text-[0.8125rem]">
                            <div>
                                <dt className="opacity-80">Regulation</dt>
                                <dd className="mt-1 font-medium">{selected.regulation}</dd>
                            </div>
                            <div>
                                <dt className="opacity-80">Last reviewed</dt>
                                <dd className="mt-1 font-medium">{selected.last_reviewed ?? "Not recorded"}</dd>
                            </div>
                        </dl>
                        <div className="mt-auto flex flex-wrap gap-2">
                            <PillButton variant="white" onClick={onViewEvents}>See its events ↗</PillButton>
                            <PillButton variant="whiteOutline" onClick={onViewHistory}>Change history</PillButton>
                        </div>
                    </EmberPanel>
                )}
            </div>
        </>
    );
}
