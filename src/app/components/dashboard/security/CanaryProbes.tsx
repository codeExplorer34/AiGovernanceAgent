import React from "react";
import { FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { useSecurity } from "../../security-context";
import { RelativeTime } from "../RelativeTime";
import { Panel, PillButton, TD, TH, fmt } from "../ui";
import { InsightNote, StatusDot } from "../kit";
import { canaryTone } from "./VendorPosture";

/** Seeded fake records per vendor and the probes that look for them: the "Verify" control */
export function CanaryProbes() {
    const { vendors, probeVendor } = useSecurity();
    const hit = vendors.find((v) => v.canary.result === "Hit");
    return (
        <Panel className="flex flex-col gap-5">
            <InsightNote>
                SURO plants fake but realistic records (a customer, an account number, a phrase) in traffic to each vendor, then asks the vendor's model to complete them. A model
                that completes a canary has seen data it promised not to train on. <strong className="font-medium text-foreground">In this demo the probes are simulated.</strong>
            </InsightNote>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-separate border-spacing-0">
                    <thead>
                        <tr>
                            <th scope="col" className={TH}>Vendor</th>
                            <th scope="col" className={`${TH} text-right`}>Canaries</th>
                            <th scope="col" className={TH}>Seeded</th>
                            <th scope="col" className={TH}>Last probe</th>
                            <th scope="col" className={`${TH} text-right`}>Prompts tried</th>
                            <th scope="col" className={TH}>Result</th>
                            <th scope="col" className={`${TH} text-right`}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vendors.map((vendor) => (
                            <tr key={vendor.vendor_id}>
                                <td className={TD}>
                                    <p className="font-medium">{vendor.name}</p>
                                    <p className="text-xs text-muted-foreground">{vendor.product}</p>
                                </td>
                                <td className={`${TD} text-right tabular-nums`}>{vendor.canary.seeded}</td>
                                <td className={`${TD} text-[0.8125rem] text-[var(--d-text-2)]`}><RelativeTime iso={vendor.canary.seeded_at} /></td>
                                <td className={`${TD} text-[0.8125rem] text-[var(--d-text-2)]`}>{vendor.canary.last_probe ? <RelativeTime iso={vendor.canary.last_probe} /> : "Never"}</td>
                                <td className={`${TD} text-right tabular-nums`}>{fmt(vendor.canary.prompts_tried)}</td>
                                <td className={TD}><StatusDot tone={canaryTone(vendor.canary.result)}>{vendor.canary.result}</StatusDot></td>
                                <td className={`${TD} text-right`}>
                                    <PillButton
                                        size="sm"
                                        onClick={() => {
                                            const result = probeVendor(vendor.vendor_id);
                                            if (result === "Hit") toast.error(`Canary found at ${vendor.name}. Evidence saved to the audit log.`);
                                            else toast.success(`${vendor.name}: no seeded record found.`);
                                        }}
                                    >
                                        <FlaskConical aria-hidden="true" /> Probe
                                    </PillButton>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {hit?.canary.evidence && (
                <div className="rounded-2xl border border-[var(--d-bad-fg)]/30 bg-[var(--d-bad-bg)] px-4 py-3 text-sm">
                    <p className="font-medium text-foreground">Evidence: {hit.name}</p>
                    <p className="mt-1 text-[var(--d-text-2)]">{hit.canary.evidence}</p>
                </div>
            )}
        </Panel>
    );
}
