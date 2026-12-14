import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { downloadTextFile, useGovernance } from "../governance-context";
import type { AIEvent, ReviewStatus } from "../types";
import { Chip, EMBER_PANEL, PillButton, nameOf, statusTone } from "./ui";
import { RelativeTime } from "./RelativeTime";
import { useReason } from "./ReasonDialog";

interface EventDetailProps {
    event: AIEvent;
    onClose: () => void;
    onViewPolicy: (policyId: string) => void;
    className?: string;
}

const DISPOSITIONS: readonly { status: ReviewStatus; label: string }[] = [
    { status: "Approved", label: "✓ Allow" },
    { status: "Escalated", label: "Escalate" },
    { status: "Remediated", label: "Mark remediated" },
];

function ReviewBox({ event }: { event: AIEvent }) {
    const { reviewFlaggedEvent } = useGovernance();
    const [notes, setNotes] = useState(event.reviewer_notes ?? "");
    const status = event.review_status ?? "Pending";

    useEffect(() => setNotes(event.reviewer_notes ?? ""), [event.event_id, event.reviewer_notes]);

    const askReason = useReason();
    const decide = async (next: ReviewStatus) => {
        const typed = notes.trim();
        const reason =
            typed.length >= 8
                ? typed
                : await askReason({
                      title: `${next === "Approved" ? "Allow" : next === "Escalated" ? "Escalate" : "Close"} ${event.event_id}`,
                      detail: `${event.app} → ${event.model}, ${event.data_type.toLowerCase()}. The reason is written to the audit log with your name.`,
                      confirmLabel: next === "Approved" ? "Allow request" : next === "Escalated" ? "Escalate" : "Mark remediated",
                  });
        if (!reason) return;
        reviewFlaggedEvent(event.event_id, next, reason);
        setNotes(reason);
        toast.success(`${event.event_id} marked ${next.toLowerCase()} and logged.`);
    };

    return (
        <div className="flex flex-col gap-3 rounded-[18px] bg-[var(--d-surface)] p-4">
            <div className="flex items-center justify-between gap-3">
                <label htmlFor={`notes-${event.event_id}`} className="text-sm font-semibold">
                    {status === "Pending" ? "Waiting for your review" : "Review"}
                </label>
                <Chip tone={statusTone(status)}>{status}</Chip>
            </div>
            {event.reviewer && event.reviewed_at && (
                <p className="text-xs text-muted-foreground">
                    Decided by {event.reviewer} on {format(new Date(event.reviewed_at), "PPp")}
                </p>
            )}
            <textarea
                id={`notes-${event.event_id}`}
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Reason for the audit log (required)"
                className="resize-none rounded-xl border border-[var(--d-line-strong)] bg-background px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
            />
            <div className="flex flex-wrap gap-2">
                {DISPOSITIONS.map(({ status: next, label }, index) => (
                    <PillButton key={next} variant={index === 0 ? "solid" : "ghost"} onClick={() => decide(next)}>
                        {label}
                    </PillButton>
                ))}
            </div>
        </div>
    );
}

export function EventDetail({ event, onClose, onViewPolicy, className }: EventDetailProps) {
    const policies = event.triggered_policies ?? (event.policy_triggered ? [event.policy_triggered] : []);
    const entities = event.detected_entities ?? [];

    const exportEvidence = () => {
        const packet = { exported_at: new Date().toISOString(), platform: "SURO AI Governance", event };
        downloadTextFile(`suro-evidence-${event.event_id}.json`, JSON.stringify(packet, null, 2), "application/json");
        toast.success(`Exported the evidence packet for ${event.event_id}.`);
    };

    return (
        <div className={cn("overflow-hidden rounded-[28px] border border-border bg-card", className)}>
            <div className={cn("p-[22px]", EMBER_PANEL)}>
                <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[0.8125rem] opacity-90">
                        {event.event_id} · <RelativeTime iso={event.timestamp} />
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close event detail"
                        className="flex size-9 items-center justify-center rounded-full border border-white/40 outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                </div>
                <p className="mt-[18px] text-[2rem] font-semibold leading-none tracking-[-0.02em]">{event.decision}</p>
                <p className="mt-1.5 text-sm opacity-90">
                    {event.app} → {event.model}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex h-6 items-center rounded-full bg-white/20 px-2.5 text-xs font-medium">{event.risk_level} risk</span>
                    {event.policy_triggered && (
                        <span className="inline-flex h-6 items-center rounded-full bg-white/20 px-2.5 text-xs font-medium">
                            {policies.join(", ")} {event.policy_version}
                        </span>
                    )}
                    {event.regulation_mapping && (
                        <span className="inline-flex h-6 items-center rounded-full bg-white/20 px-2.5 text-xs font-medium">{event.regulation_mapping}</span>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-[18px] p-5 md:px-[22px]">
                <section>
                    <h3 className="font-mono text-xs font-semibold tracking-[0.08em] text-muted-foreground">WHY SURO DECIDED</h3>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed">{event.explanation ?? "No explanation was recorded for this event."}</p>
                </section>

                <section>
                    <h3 className="font-mono text-xs font-semibold tracking-[0.08em] text-muted-foreground">DETECTED IN THE PROMPT</h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                        {entities.length === 0 ? (
                            <span className="text-sm text-muted-foreground">Nothing sensitive found.</span>
                        ) : (
                            entities.map((entity) => (
                                <Chip key={entity} tone="blocked" className="font-mono">
                                    {entity}
                                </Chip>
                            ))
                        )}
                    </div>
                </section>

                <dl className="grid grid-cols-2 gap-3.5 border-t border-[var(--d-line)] pt-4">
                    {[
                        ["Requested by", event.user ? nameOf(event.user) : "Unknown"],
                        ["Team", event.team],
                        ["Data type", event.data_type],
                        ["Event time", format(new Date(event.timestamp), "PPp")],
                    ].map(([label, value]) => (
                        <div key={label}>
                            <dt className="text-xs text-muted-foreground">{label}</dt>
                            <dd className="mt-1 text-sm">{value}</dd>
                        </div>
                    ))}
                    {event.integrity_hash && (
                        <>
                            <div>
                                <dt className="text-xs text-muted-foreground">Integrity hash</dt>
                                <dd className="mt-1 truncate font-mono text-[0.8125rem]">{event.integrity_hash} ✓</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">Previous hash</dt>
                                <dd className="mt-1 truncate font-mono text-[0.8125rem] text-muted-foreground">{event.previous_hash}</dd>
                            </div>
                        </>
                    )}
                </dl>

                {event.decision === "Flagged" && <ReviewBox event={event} />}

                <div className="flex flex-wrap gap-2">
                    <PillButton onClick={exportEvidence}>Export evidence</PillButton>
                    {event.policy_triggered && (
                        <PillButton onClick={() => onViewPolicy(event.policy_triggered as string)}>View policy {event.policy_triggered} ↗</PillButton>
                    )}
                </div>
            </div>
        </div>
    );
}

/** The same detail as a slide-over, for every view except wide AI activity */
export function EventDrawer({ event, onClose, onViewPolicy }: Omit<EventDetailProps, "className">) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`Event ${event.event_id}`}>
            <button type="button" aria-label="Close event detail" onClick={onClose} className="absolute inset-0 bg-black/55" />
            <div className="relative h-full w-full max-w-[30rem] overflow-y-auto p-3 duration-300 animate-in slide-in-from-right">
                <EventDetail event={event} onClose={onClose} onViewPolicy={onViewPolicy} />
            </div>
        </div>
    );
}
