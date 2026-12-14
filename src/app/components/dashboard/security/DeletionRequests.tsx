import React, { useState } from "react";
import { CalendarClock, Database, Scale, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../../lib/utils";
import { useSecurity } from "../../security-context";
import { DELETION_STEPS, type DeletionRequest } from "../../security-types";
import { RelativeTime } from "../RelativeTime";
import { Panel, PillButton } from "../ui";
import { useReason } from "../ReasonDialog";
import { Breakdown, DetailPanel, IdChip, InsightNote, LIST_TD, LIST_TH, SectionLabel, SplitLayout, StatTiles, StatusDot, rowClass } from "../kit";

const isDone = (r: DeletionRequest) => r.step >= DELETION_STEPS.length - 1;
const daysLeft = (iso: string) => Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000);

function Steps({ step }: { step: number }) {
    return (
        <ol className="flex flex-col gap-2.5">
            {DELETION_STEPS.map((label, index) => (
                <li key={label} className="flex items-center gap-3 text-sm">
                    <span
                        aria-hidden="true"
                        className={cn(
                            "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                            index < step || (index === step && index === DELETION_STEPS.length - 1) ? "bg-[var(--d-ok-bg)] text-[var(--d-ok-fg)]" : index === step ? "bg-[#D9622B] text-white" : "bg-[var(--d-surface)] text-muted-foreground"
                        )}
                    >
                        {index + 1}
                    </span>
                    <span className={index <= step ? "font-medium" : "text-muted-foreground"}>{label}</span>
                    {index === step && !(index === DELETION_STEPS.length - 1) && <span className="ml-auto text-xs text-muted-foreground">Current</span>}
                </li>
            ))}
        </ol>
    );
}

export function DeletionRequests({ focusId }: { focusId: string | null }) {
    const { deletions, vendors, advanceDeletion } = useSecurity();
    const askReason = useReason();
    const [selectedId, setSelectedId] = useState<string | null>(focusId ?? deletions[0]?.request_id ?? null);
    const selected = deletions.find((d) => d.request_id === selectedId) ?? null;
    const vendorName = (id: string) => vendors.find((v) => v.vendor_id === id)?.name ?? id;
    const weights = deletions.find((d) => d.location === "Shared model weights" && !isDone(d));

    return (
        <SplitLayout
            list={
                <Panel className="flex flex-col gap-5">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] border-separate border-spacing-y-1">
                            <thead>
                                <tr>
                                    <th scope="col" className={`${LIST_TH} w-[12%]`}>Request</th>
                                    <th scope="col" className={`${LIST_TH} w-[24%]`}>Subject and trigger</th>
                                    <th scope="col" className={`${LIST_TH} w-[18%]`}>Vendor</th>
                                    <th scope="col" className={`${LIST_TH} w-[18%]`}>Where the data sits</th>
                                    <th scope="col" className={`${LIST_TH} w-[12%]`}>Due</th>
                                    <th scope="col" className={`${LIST_TH} w-[16%]`}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {deletions.map((request) => {
                                    const left = daysLeft(request.due_at);
                                    return (
                                        <tr
                                            key={request.request_id}
                                            tabIndex={0}
                                            aria-selected={request.request_id === selected?.request_id}
                                            onClick={() => setSelectedId(request.request_id)}
                                            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSelectedId(request.request_id))}
                                            className={rowClass(request.request_id === selected?.request_id)}
                                        >
                                            <td className={LIST_TD}><IdChip id={request.request_id} icon={<Trash2 className="size-3" aria-hidden="true" />} /></td>
                                            <td className={LIST_TD}>
                                                <p className="font-medium">{request.subject}</p>
                                                <p className="text-xs text-muted-foreground">{request.trigger} · {request.regulation}</p>
                                            </td>
                                            <td className={LIST_TD}>{vendorName(request.vendor_id)}</td>
                                            <td className={`${LIST_TD} text-[var(--d-text-2)]`}>{request.location}</td>
                                            <td className={`${LIST_TD} tabular-nums ${!isDone(request) && left <= 7 ? "text-[var(--d-warn-fg)]" : "text-[var(--d-text-2)]"}`}>
                                                {isDone(request) ? "Done" : left >= 0 ? `${left} days` : `${-left} days late`}
                                            </td>
                                            <td className={LIST_TD}>
                                                <StatusDot tone={isDone(request) ? "allowed" : request.step === 0 ? "info" : "flagged"}>{DELETION_STEPS[request.step]}</StatusDot>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <InsightNote>
                        {weights
                            ? `${weights.request_id} reached ${vendorName(weights.vendor_id)}'s shared model weights. Deleting the dataset doesn't remove what a model learned, so this needs the "retrain or retire" clause, not a file delete.`
                            : "Every open request has a deletion method that works for where its data sits."}
                    </InsightNote>
                </Panel>
            }
            detail={
                selected ? (
                    <DetailPanel
                        label="Deletion request details"
                        id={<IdChip id={selected.request_id} icon={<Trash2 className="size-3" aria-hidden="true" />} />}
                        status={<StatusDot tone={isDone(selected) ? "allowed" : "flagged"}>{DELETION_STEPS[selected.step]}</StatusDot>}
                        title={selected.subject}
                        subtitle={`${selected.trigger} · ${vendorName(selected.vendor_id)}`}
                        onClose={() => setSelectedId(null)}
                        footer={
                            isDone(selected) ? (
                                <p className="mr-auto text-sm text-muted-foreground">Deleted and verified. The record is in the audit log.</p>
                            ) : (
                                <PillButton
                                    variant="solid"
                                    onClick={async () => {
                                        const reason = await askReason({
                                            title: `Mark ${selected.request_id} ${DELETION_STEPS[selected.step + 1].toLowerCase()}`,
                                            detail: "Say what confirms this step, such as the vendor's ticket or the probe result.",
                                            confirmLabel: `Mark ${DELETION_STEPS[selected.step + 1].toLowerCase()}`,
                                            placeholder: "e.g. Vendor confirmed purge in ticket LUM-8812",
                                        });
                                        if (!reason) return;
                                        advanceDeletion(selected.request_id, reason);
                                        toast.success(`${selected.request_id}: ${DELETION_STEPS[selected.step + 1].toLowerCase()}.`);
                                    }}
                                >
                                    Mark {DELETION_STEPS[selected.step + 1].toLowerCase()}
                                </PillButton>
                            )
                        }
                    >
                        <StatTiles
                            tiles={[
                                { icon: <Scale />, label: "Basis", value: selected.regulation },
                                { icon: <Database />, label: "Data sits in", value: selected.location },
                                { icon: <CalendarClock />, label: "Due", value: isDone(selected) ? "Done" : daysLeft(selected.due_at) >= 0 ? `In ${daysLeft(selected.due_at)} days` : `${-daysLeft(selected.due_at)} days late` },
                            ]}
                        />
                        <div className="flex flex-col gap-2">
                            <SectionLabel>How it gets deleted</SectionLabel>
                            <p className="text-sm leading-relaxed">{selected.method}.</p>
                            <Breakdown
                                rows={[
                                    { label: "Received", value: <RelativeTime iso={selected.received_at} /> },
                                    { label: "Verified by", value: "A canary probe after deletion" },
                                ]}
                            />
                        </div>
                        <div className="flex flex-col gap-3">
                            <SectionLabel>Progress</SectionLabel>
                            <Steps step={selected.step} />
                        </div>
                    </DetailPanel>
                ) : (
                    <Panel className="flex min-h-[18rem] flex-col items-center justify-center gap-2 text-center">
                        <p className="font-medium">No request selected</p>
                        <p className="max-w-[16rem] text-sm text-muted-foreground">Pick a request to see where the data sits and how it gets deleted.</p>
                    </Panel>
                )
            }
        />
    );
}
