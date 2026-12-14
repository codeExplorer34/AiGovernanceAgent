import React, { useState } from "react";
import { Building2, FlaskConical, Globe, KeyRound, ScrollText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../../lib/utils";
import { useSecurity } from "../../security-context";
import type { AiVendor, ControlState, DataLocation } from "../../security-types";
import { RelativeTime } from "../RelativeTime";
import { Panel, PillButton, fmt, type Tone } from "../ui";
import { Breakdown, DetailPanel, DotText, IdChip, InsightNote, LIST_TD, LIST_TH, SectionLabel, SplitLayout, StackedBar, StatTiles, StatusDot, rowClass } from "../kit";

export const CONTROLS = [
    { key: "minimise", label: "Minimise", text: "PII is redacted or tokenised before it leaves" },
    { key: "mediate", label: "Mediate", text: "Traffic goes through the gateway to no-training endpoints only" },
    { key: "contain", label: "Contain", text: "Runs in your tenancy, with keys you hold" },
    { key: "verify", label: "Verify", text: "Canary records are seeded and probed" },
] as const;

const CONTROL_TONE: Record<ControlState, Tone> = { Met: "allowed", Partial: "flagged", Gap: "blocked" };
const CONTROL_DOT: Record<ControlState, string> = { Met: "bg-[#3E9A6A]", Partial: "bg-[#D99A1E]", Gap: "bg-[#E5603F]" };

export const trainingTone = (v: AiVendor): Tone =>
    v.training === "Off by contract and setting" ? "allowed" : v.training === "Off by setting only" ? "flagged" : "blocked";

export const canaryTone = (result: AiVendor["canary"]["result"]): Tone => (result === "Clean" ? "allowed" : result === "Hit" ? "blocked" : "neutral");

/** A hit is the one canary result that needs action, so only a hit gets a badge */
export function CanaryResult({ result }: { result: AiVendor["canary"]["result"] }) {
    return result === "Hit" ? <StatusDot tone="blocked">Hit</StatusDot> : <DotText tone={canaryTone(result)}>{result}</DotText>;
}

const DEFAULT_LOCATION: Record<AiVendor["account"], DataLocation> = {
    Enterprise: "RAG index",
    Team: "Prompt logs",
    Consumer: "Shared model weights",
    "Self-hosted": "Per-tenant adapter",
};

function ControlDots({ vendor }: { vendor: AiVendor }) {
    return (
        <span className="flex gap-1" aria-label={CONTROLS.map((c) => `${c.label}: ${vendor.controls[c.key]}`).join(", ")}>
            {CONTROLS.map((c) => (
                <span key={c.key} title={`${c.label}: ${vendor.controls[c.key]}`} className={cn("h-2 w-4 rounded-full", CONTROL_DOT[vendor.controls[c.key]])} />
            ))}
        </span>
    );
}

function VendorDetail({ vendor, onClose, onOpenDeletion }: { vendor: AiVendor; onClose: () => void; onOpenDeletion: (id: string) => void }) {
    const { probeVendor, requestDeletion } = useSecurity();
    return (
        <DetailPanel
            label="Vendor details"
            id={<IdChip id={vendor.vendor_id} icon={<Building2 className="size-3" aria-hidden="true" />} />}
            status={<StatusDot tone={trainingTone(vendor)}>Training: {vendor.training === "Allowed" ? "allowed" : vendor.training === "Unknown" ? "unknown" : "off"}</StatusDot>}
            title={vendor.name}
            subtitle={`${vendor.product} · ${vendor.account} account`}
            onClose={onClose}
            footer={
                <>
                    <PillButton
                        onClick={() => {
                            const id = requestDeletion(vendor.vendor_id, DEFAULT_LOCATION[vendor.account]);
                            toast.success(`${id} opened for ${vendor.name}.`);
                            onOpenDeletion(id);
                        }}
                    >
                        <Trash2 aria-hidden="true" /> Request deletion
                    </PillButton>
                    <PillButton
                        variant="solid"
                        onClick={() => {
                            const result = probeVendor(vendor.vendor_id);
                            if (result === "Hit") toast.error(`Canary found at ${vendor.name}. Evidence saved to the audit log.`);
                            else toast.success(`${vendor.name}: no seeded record found.`);
                        }}
                    >
                        <FlaskConical aria-hidden="true" /> Run canary probe
                    </PillButton>
                </>
            }
        >
            <StatTiles
                tiles={[
                    { icon: <ScrollText />, label: "Requests, 30 days", value: fmt(vendor.requests_30d) },
                    { icon: <Globe />, label: "Region", value: vendor.region },
                    { icon: <KeyRound />, label: "Keys", value: vendor.keys },
                ]}
            />
            <p className="text-sm leading-relaxed">{vendor.note}</p>
            <div className="flex flex-col gap-2">
                <SectionLabel>The four controls</SectionLabel>
                <ul className="flex flex-col gap-2.5">
                    {CONTROLS.map((c) => (
                        <li key={c.key} className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium">{c.label}</p>
                                <p className="text-xs text-muted-foreground">{c.text}</p>
                            </div>
                            <DotText tone={CONTROL_TONE[vendor.controls[c.key]]}>{vendor.controls[c.key]}</DotText>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="flex flex-col gap-2">
                <SectionLabel>Contract and evidence</SectionLabel>
                <Breakdown
                    rows={[
                        { label: "Training on your data", value: vendor.training },
                        { label: "Retention", value: vendor.retention },
                        { label: "Data processing agreement", value: vendor.dpa },
                        { label: "Canaries seeded", value: `${vendor.canary.seeded} records` },
                        {
                            label: "Last probe",
                            value: vendor.canary.last_probe ? (
                                <span className="inline-flex items-center gap-2">
                                    <CanaryResult result={vendor.canary.result} />
                                    <RelativeTime iso={vendor.canary.last_probe} className="text-xs text-muted-foreground" />
                                </span>
                            ) : (
                                "Not probed yet"
                            ),
                        },
                    ]}
                />
            </div>
            {vendor.canary.evidence && <InsightNote>{vendor.canary.evidence}</InsightNote>}
        </DetailPanel>
    );
}

export function VendorPosture({ onOpenDeletion }: { onOpenDeletion: (id: string) => void }) {
    const { vendors } = useSecurity();
    const [selectedId, setSelectedId] = useState<string | null>(vendors.find((v) => v.canary.result === "Hit")?.vendor_id ?? vendors[0]?.vendor_id ?? null);
    const selected = vendors.find((v) => v.vendor_id === selectedId) ?? null;
    const total = vendors.reduce((sum, v) => sum + v.requests_30d, 0);
    const share = (match: (v: AiVendor) => boolean) => vendors.filter(match).reduce((sum, v) => sum + v.requests_30d, 0);
    const offBoth = share((v) => v.training === "Off by contract and setting");
    const offSetting = share((v) => v.training === "Off by setting only");
    const allowed = total - offBoth - offSetting;
    const pct = (n: number) => `${Math.round((n / total) * 100)}%`;
    const weakest = vendors.find((v) => v.training === "Off by setting only");

    return (
        <SplitLayout
            list={
                <Panel className="flex flex-col gap-5">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] table-fixed border-separate border-spacing-y-1">
                            <thead>
                                <tr>
                                    <th scope="col" className={`${LIST_TH} w-[28%]`}>Vendor and account</th>
                                    <th scope="col" className={`${LIST_TH} w-[28%]`}>Training on your data</th>
                                    <th scope="col" className={`${LIST_TH} w-[11%] text-right`}>Requests</th>
                                    <th scope="col" className={`${LIST_TH} w-[16%]`}>Controls</th>
                                    <th scope="col" className={`${LIST_TH} w-[17%]`}>Canary</th>
                                </tr>
                            </thead>
                            <tbody>
                                {vendors.map((vendor) => (
                                    <tr
                                        key={vendor.vendor_id}
                                        tabIndex={0}
                                        aria-selected={vendor.vendor_id === selectedId}
                                        onClick={() => setSelectedId(vendor.vendor_id)}
                                        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSelectedId(vendor.vendor_id))}
                                        className={rowClass(vendor.vendor_id === selectedId)}
                                    >
                                        <td className={LIST_TD}>
                                            <div className="flex items-center gap-3">
                                                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--d-surface)] text-xs font-semibold text-[var(--d-text-2)]">
                                                    {vendor.name.slice(0, 2).toUpperCase()}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="font-medium">{vendor.name}</p>
                                                    <p className="truncate text-xs text-muted-foreground">{vendor.account} · {vendor.teams.join(", ")}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className={LIST_TD}>
                                            <DotText tone={trainingTone(vendor)}>{vendor.training}</DotText>
                                            <span className="mt-1 block text-xs text-muted-foreground">Retention: {vendor.retention}</span>
                                        </td>
                                        <td className={`${LIST_TD} text-right tabular-nums`}>{fmt(vendor.requests_30d)}</td>
                                        <td className={LIST_TD}><ControlDots vendor={vendor} /></td>
                                        <td className={LIST_TD}><CanaryResult result={vendor.canary.result} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <StackedBar
                        title="Requests by training posture"
                        aside={`${fmt(total)} requests in 30 days`}
                        segments={[
                            { label: "Off by contract and setting", value: offBoth, display: pct(offBoth), color: "#3E9A6A" },
                            { label: "Off by setting only", value: offSetting, display: pct(offSetting), color: "#D99A1E" },
                            { label: "Allowed or unknown", value: allowed, display: pct(allowed), color: "#E5603F" },
                        ]}
                    />
                    {weakest && (
                        <InsightNote>
                            {weakest.name} turns training off with an admin setting only, and its DPA is {weakest.dpa.toLowerCase()}. A setting anyone with admin rights can change is a hope,
                            not a control: get it in the contract, or route the traffic through the gateway.
                        </InsightNote>
                    )}
                </Panel>
            }
            detail={
                selected ? (
                    <VendorDetail vendor={selected} onClose={() => setSelectedId(null)} onOpenDeletion={onOpenDeletion} />
                ) : (
                    <Panel className="flex min-h-[18rem] flex-col items-center justify-center gap-2 text-center">
                        <p className="font-medium">No vendor selected</p>
                        <p className="max-w-[16rem] text-sm text-muted-foreground">Pick a vendor to see its controls and evidence.</p>
                    </Panel>
                )
            }
        />
    );
}
