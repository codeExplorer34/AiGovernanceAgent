import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { useGovernance } from "../governance-context";
import type { GovernanceSettings, RiskLevel } from "../types";
import { EmberPanel, PageHeader, Panel, PanelHeader, PillButton } from "./ui";
import { DashSelect } from "./DashSelect";

type Threshold = GovernanceSettings["default_risk_threshold"];
type AlertKey = "high_risk_alerts" | "shadow_ai_alerts" | "policy_violation_alerts" | "daily_summary_report";

const THRESHOLDS: readonly { value: Threshold; label: string; hint: string }[] = [
    { value: "low", label: "Low", hint: "Strict: hold anything above low risk" },
    { value: "medium", label: "Medium", hint: "Balanced: hold anything above medium risk" },
    { value: "high", label: "High", hint: "Relaxed: hold nothing automatically" },
];

// Requests above the threshold are held for review, as the setting has always meant
const HELD_AT: Record<Threshold, readonly RiskLevel[]> = { low: ["Medium", "High"], medium: ["High"], high: [] };

const ALERTS: readonly { key: AlertKey; label: string; hint: string }[] = [
    { key: "high_risk_alerts", label: "High-risk events", hint: "Right away, to the compliance contact" },
    { key: "shadow_ai_alerts", label: "New shadow AI tools", hint: "When a tool is seen for the first time" },
    { key: "policy_violation_alerts", label: "Policy violations", hint: "Grouped every hour" },
    { key: "daily_summary_report", label: "Daily summary", hint: "Each weekday morning" },
];

const INTEGRATIONS = [
    { mark: "Si", name: "SIEM", hint: "Forward every audit entry to your SIEM", cta: "Configure", note: "SIEM forwarding needs the backend gateway." },
    { mark: "Sl", name: "Slack", hint: "Send review requests to a channel", cta: "Connect", note: "Slack sign-in needs the backend gateway." },
    { mark: "Ap", name: "API access", hint: "Read-only keys for your own reports", cta: "Manage keys", note: "Key management comes with an enterprise deployment." },
] as const;

const RETENTION: readonly { value: GovernanceSettings["retention_period"]; label: string }[] = [
    { value: "7years", label: "7 years" },
    { value: "5years", label: "5 years" },
    { value: "3years", label: "3 years" },
    { value: "1year", label: "1 year" },
    { value: "indefinite", label: "Indefinite" },
];

const FIELD = "h-11 rounded-xl border border-[var(--d-line-strong)] bg-background px-3.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]";

export function SettingsView() {
    const { settings, updateSettings, events } = useGovernance();
    const [draft, setDraft] = useState<GovernanceSettings>(settings);
    useEffect(() => setDraft(settings), [settings]);

    const dirty = JSON.stringify(draft) !== JSON.stringify(settings);
    const update = <K extends keyof GovernanceSettings>(key: K, value: GovernanceSettings[K]) => setDraft((prev) => ({ ...prev, [key]: value }));
    const held = events.filter((e) => HELD_AT[draft.default_risk_threshold].includes(e.risk_level)).length;

    const save = () => {
        const result = updateSettings(draft);
        if (!result.ok) {
            toast.error("Retention too short", { description: result.warning });
            return;
        }
        toast.success("Settings saved and written to the audit log.");
    };

    return (
        <>
            <PageHeader title="Settings" lead="Organization defaults, alerts and connections. Every change is written to the audit log.">
                <PillButton disabled={!dirty} onClick={() => setDraft(settings)}>Discard</PillButton>
                <PillButton variant="solid" disabled={!dirty} onClick={save}>Save changes</PillButton>
            </PageHeader>

            <div className="flex flex-wrap items-start gap-4">
                <div className="flex min-w-0 flex-[999_1_640px] flex-col gap-4">
                    <Panel>
                        <PanelHeader title="Organization" />
                        <div className="flex flex-wrap gap-4">
                            <label className="flex flex-[1_1_240px] flex-col gap-1.5 text-[0.8125rem] text-[var(--d-text-2)]">
                                Organization name
                                <input value={draft.organization_name} onChange={(e) => update("organization_name", e.target.value)} className={FIELD} />
                            </label>
                            <label className="flex flex-[1_1_240px] flex-col gap-1.5 text-[0.8125rem] text-[var(--d-text-2)]">
                                Compliance contact
                                <input type="email" value={draft.compliance_email} onChange={(e) => update("compliance_email", e.target.value)} className={FIELD} />
                            </label>
                            <div className="flex flex-[1_1_240px] flex-col gap-1.5 text-[0.8125rem] text-[var(--d-text-2)]">
                                <label htmlFor="retention-period">Audit log retention</label>
                                <DashSelect<GovernanceSettings["retention_period"]>
                                    id="retention-period"
                                    label="Audit log retention"
                                    look="field"
                                    value={draft.retention_period}
                                    onChange={(value) => update("retention_period", value)}
                                    options={RETENTION}
                                />
                            </div>
                        </div>
                        <p className="mt-3 text-xs text-muted-foreground">While SOX or HIPAA policies are active, retention must stay at 7 years or more.</p>
                    </Panel>

                    <div className="flex flex-wrap gap-4">
                        <Panel className="flex-[1_1_320px]">
                            <PanelHeader title="Notifications" className="mb-1.5" />
                            <ul>
                                {ALERTS.map((alert) => {
                                    const on = draft[alert.key];
                                    return (
                                        <li key={alert.key} className="flex items-center justify-between gap-4 border-t border-[var(--d-line)] py-3.5">
                                            <div>
                                                <p className="text-sm font-medium">{alert.label}</p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">{alert.hint}</p>
                                            </div>
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={on}
                                                aria-label={alert.label}
                                                onClick={() => update(alert.key, !on)}
                                                className={cn(
                                                    "flex h-7 w-12 shrink-0 rounded-full p-[3px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]",
                                                    on ? "justify-end bg-[#E98A52]" : "justify-start bg-[var(--d-track)]"
                                                )}
                                            >
                                                <span className="size-[22px] rounded-full bg-white shadow" />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </Panel>

                        <Panel className="flex-[1_1_320px]">
                            <PanelHeader title="Integrations" className="mb-1.5" />
                            <ul>
                                {INTEGRATIONS.map((item) => (
                                    <li key={item.name} className="flex items-center gap-3 border-t border-[var(--d-line)] py-3.5">
                                        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--d-surface)] text-[0.8125rem] font-semibold">
                                            {item.mark}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-medium">{item.name}</p>
                                            <p className="mt-0.5 text-xs text-muted-foreground">{item.hint}</p>
                                        </div>
                                        <PillButton size="sm" onClick={() => toast.info(item.note)}>{item.cta}</PillButton>
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    </div>
                </div>

                <EmberPanel aria-label="Default risk threshold" className="max-w-full flex-[1_1_360px]">
                    <p className="text-[0.9375rem] font-semibold">Default risk threshold</p>
                    <div>
                        <p className="text-[4.5rem] font-semibold leading-[0.95] tracking-[-0.03em]">
                            {THRESHOLDS.find((t) => t.value === draft.default_risk_threshold)?.label}
                        </p>
                        <p className="mt-2 text-[0.8125rem] opacity-90">{THRESHOLDS.find((t) => t.value === draft.default_risk_threshold)?.hint}</p>
                    </div>
                    <div role="radiogroup" aria-label="Risk threshold" className="flex rounded-full bg-[rgba(21,23,27,0.2)] p-1">
                        {THRESHOLDS.map((t) => {
                            const active = t.value === draft.default_risk_threshold;
                            return (
                                <button
                                    key={t.value}
                                    type="button"
                                    role="radio"
                                    aria-checked={active}
                                    onClick={() => update("default_risk_threshold", t.value)}
                                    className={cn(
                                        "h-10 flex-1 rounded-full text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white",
                                        active ? "bg-white text-[#15171B]" : "text-white/85 hover:text-white"
                                    )}
                                >
                                    {t.label}
                                </button>
                            );
                        })}
                    </div>
                    <div className="rounded-[18px] border border-white/25 bg-[rgba(21,23,27,0.16)] p-4">
                        <p className="font-mono text-[0.6875rem] font-semibold tracking-[0.08em] opacity-90">AT THIS SETTING</p>
                        <p className="mt-2.5 text-[1.625rem] font-semibold">
                            {held} of {events.length}
                        </p>
                        <p className="text-xs opacity-85">sample events would be held for review</p>
                    </div>
                    {dirty && <p className="mt-auto text-xs opacity-90">Unsaved changes. Save to apply them.</p>}
                </EmberPanel>
            </div>
        </>
    );
}
