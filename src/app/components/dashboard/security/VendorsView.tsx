import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSecurity } from "../../security-context";
import { DELETION_STEPS } from "../../security-types";
import { PageHeader } from "../ui";
import { SubTabs, Toolbar } from "../kit";
import { VendorPosture } from "./VendorPosture";
import { CanaryProbes } from "./CanaryProbes";
import { DeletionRequests } from "./DeletionRequests";

export type VendorTab = "posture" | "canaries" | "deletion";

/** AI vendors: what each one promised, whether SURO can prove it, and how data gets deleted */
export function VendorsView() {
    const { vendors, deletions } = useSecurity();
    const [params, setParams] = useSearchParams();
    const tab = (["posture", "canaries", "deletion"] as const).find((t) => t === params.get("tab")) ?? "posture";
    const [focusDeletion, setFocusDeletion] = useState<string | null>(null);
    const setTab = (next: VendorTab) =>
        setParams((prev) => {
            const p = new URLSearchParams(prev);
            if (next === "posture") p.delete("tab");
            else p.set("tab", next);
            return p;
        });

    const trainingOff = vendors.filter((v) => v.training === "Off by contract and setting").length;
    const hits = vendors.filter((v) => v.canary.result === "Hit").length;
    const open = deletions.filter((d) => d.step < DELETION_STEPS.length - 1).length;
    const verified = vendors.filter((v) => v.controls.verify === "Met").length;

    return (
        <>
            <PageHeader
                title="AI vendors"
                lead="What each vendor promised about your data, and the evidence that it kept the promise."
                stats={[
                    { label: "Training off, in contract", value: `${trainingOff}/${vendors.length}` },
                    { label: "Verified by canary", value: `${verified}/${vendors.length}` },
                    { label: "Canary hits", value: hits, note: hits > 0 ? <span className="text-xs font-medium text-[var(--d-bad-fg)]">needs action</span> : undefined },
                    { label: "Open deletions", value: open },
                ]}
            />
            <Toolbar>
                <SubTabs<VendorTab>
                    label="Vendor views"
                    value={tab}
                    onChange={setTab}
                    tabs={[
                        { id: "posture", label: "Posture", count: vendors.length },
                        { id: "canaries", label: "Canary probes", count: hits || undefined },
                        { id: "deletion", label: "Deletion requests", count: open },
                    ]}
                />
            </Toolbar>
            {tab === "posture" && (
                <VendorPosture
                    onOpenDeletion={(id) => {
                        setFocusDeletion(id);
                        setTab("deletion");
                    }}
                />
            )}
            {tab === "canaries" && <CanaryProbes />}
            {tab === "deletion" && <DeletionRequests key={focusDeletion ?? "list"} focusId={focusDeletion} />}
        </>
    );
}
