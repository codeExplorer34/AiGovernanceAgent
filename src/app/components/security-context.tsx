import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useGovernance } from "./governance-context";
import { mockDeletionRequests, mockMcpServers, mockVendors } from "./mock-security";
import { anchorToNow } from "./dashboard/sampleTime";
import { DELETION_STEPS, METHOD_FOR, type AiVendor, type ApprovalStep, type DataLocation, type DeletionRequest, type McpServer } from "./security-types";
import type { RiskLevel, ShadowAIStatus } from "./types";

export interface McpRequestDraft {
    name: string;
    client: McpServer["client"];
    data_scope: string;
    tools: string[];
    location: string;
    reason: string;
    risk: RiskLevel;
}

interface SecurityContextValue {
    mcpServers: McpServer[];
    vendors: AiVendor[];
    deletions: DeletionRequest[];
    /** Allowlist, send back or block an MCP server; recorded in the audit log */
    decideMcp: (serverId: string, status: ShadowAIStatus, note: string) => void;
    /** Files a new MCP allowlist request, routed to the security lead and then the CISO */
    requestMcp: (draft: McpRequestDraft) => string;
    /** Runs the canary probe for a vendor. Simulated in the demo: the result is the sample result. */
    probeVendor: (vendorId: string) => AiVendor["canary"]["result"];
    /** Moves a deletion request to its next step */
    advanceDeletion: (requestId: string, note?: string) => void;
    /** Opens a deletion request for a vendor, with the method that fits where the data sits */
    requestDeletion: (vendorId: string, location: DataLocation) => string;
}

const SecurityContext = createContext<SecurityContextValue | undefined>(undefined);

const settledChain = (chain: readonly ApprovalStep[], approve: boolean): ApprovalStep[] => {
    const at = new Date().toISOString();
    return chain.map((step) =>
        step.state === "Submitted" ? step : { ...step, state: approve ? "Approved" : "Sent back", at: step.at ?? at }
    );
};

/** State for the CISO views. Every change is written to the same hash-chained audit log as the rest of the dashboard. */
export function SecurityProvider({ children }: { children: React.ReactNode }) {
    const { recordControlChange } = useGovernance();
    const [mcpServers, setMcpServers] = useState<McpServer[]>(() => anchorToNow(mockMcpServers));
    const [vendors, setVendors] = useState<AiVendor[]>(() => anchorToNow(mockVendors));
    const [deletions, setDeletions] = useState<DeletionRequest[]>(() => anchorToNow(mockDeletionRequests));

    const decideMcp = useCallback(
        (serverId: string, status: ShadowAIStatus, note: string) => {
            const server = mcpServers.find((s) => s.server_id === serverId);
            if (!server) return;
            setMcpServers((prev) =>
                prev.map((s) =>
                    s.server_id === serverId
                        ? { ...s, status, mdm_locked: status === "Approved" ? true : s.mdm_locked, chain: status === "Under Review" ? s.chain : settledChain(s.chain, status === "Approved") }
                        : s
                )
            );
            recordControlChange({
                category: "Shadow AI",
                target_id: server.server_id,
                target_name: `MCP server ${server.name}`,
                action: status === "Approved" ? `Allowlisted ${server.name} behind the MCP gateway` : status === "Unapproved" ? `Blocked ${server.name}` : `Sent ${server.name} back for changes`,
                previous_state: server.status,
                new_state: status,
                rationale: note,
            });
        },
        [mcpServers, recordControlChange]
    );

    const requestMcp = useCallback(
        (draft: McpRequestDraft) => {
            const server_id = `mcp_${String(100 + mcpServers.length).padStart(3, "0")}`;
            const now = new Date().toISOString();
            const server: McpServer = {
                ...draft,
                server_id,
                publisher: "Community",
                found_in: "Endpoint scan",
                transport: "stdio",
                endpoints: 1,
                status: "Under Review",
                mdm_locked: false,
                requested_by: "admin@company.com",
                first_seen: now,
                chain: [
                    { role: "Requested", person: "You", state: "Submitted", at: now },
                    { role: "Security lead", person: "Priya Raman", state: "Waiting" },
                    { role: "CISO", person: "You", state: "Next" },
                ],
            };
            setMcpServers((prev) => [server, ...prev]);
            recordControlChange({
                category: "Shadow AI",
                target_id: server_id,
                target_name: `MCP server ${draft.name}`,
                action: `Requested allowlisting for ${draft.name}`,
                new_state: "Under Review",
                rationale: draft.reason,
            });
            return server_id;
        },
        [mcpServers.length, recordControlChange]
    );

    const probeVendor = useCallback(
        (vendorId: string) => {
            const vendor = vendors.find((v) => v.vendor_id === vendorId);
            if (!vendor) return "Not probed" as const;
            // Simulated: the demo keeps each vendor's sample outcome; a never-probed vendor comes back clean
            const result = vendor.canary.result === "Hit" ? "Hit" : "Clean";
            const probes = 20 * vendor.canary.seeded;
            setVendors((prev) =>
                prev.map((v) =>
                    v.vendor_id === vendorId
                        ? {
                              ...v,
                              canary: { ...v.canary, last_probe: new Date().toISOString(), prompts_tried: v.canary.prompts_tried + probes, result },
                              controls: { ...v.controls, verify: result === "Clean" ? "Met" : v.controls.verify },
                          }
                        : v
                )
            );
            recordControlChange({
                category: "Vendor Review",
                target_id: vendor.vendor_id,
                target_name: vendor.name,
                action: `Ran canary probe on ${vendor.name}: ${probes} prompts, ${result === "Hit" ? "seeded record found" : "no seeded record found"}`,
                previous_state: vendor.canary.result,
                new_state: result,
                rationale: "Simulated probe in the demo.",
            });
            return result;
        },
        [vendors, recordControlChange]
    );

    const advanceDeletion = useCallback(
        (requestId: string, note?: string) => {
            const request = deletions.find((d) => d.request_id === requestId);
            if (!request || request.step >= DELETION_STEPS.length - 1) return;
            setDeletions((prev) => prev.map((d) => (d.request_id === requestId ? { ...d, step: d.step + 1 } : d)));
            recordControlChange({
                category: "Data Deletion",
                target_id: request.request_id,
                target_name: request.subject,
                action: `Marked ${request.request_id} as ${DELETION_STEPS[request.step + 1].toLowerCase()}`,
                previous_state: DELETION_STEPS[request.step],
                new_state: DELETION_STEPS[request.step + 1],
                rationale: note ? `${note} (method: ${request.method})` : request.method,
            });
        },
        [deletions, recordControlChange]
    );

    const requestDeletion = useCallback(
        (vendorId: string, location: DataLocation) => {
            const vendor = vendors.find((v) => v.vendor_id === vendorId);
            const request_id = `DEL-0${413 + deletions.length - mockDeletionRequests.length}`;
            const now = Date.now();
            const request: DeletionRequest = {
                request_id,
                subject: "Data subject (new request)",
                trigger: "Erasure request",
                regulation: "GDPR Art. 17",
                vendor_id: vendorId,
                location,
                method: METHOD_FOR[location],
                received_at: new Date(now).toISOString(),
                due_at: new Date(now + 30 * 86_400_000).toISOString(),
                step: 0,
            };
            setDeletions((prev) => [request, ...prev]);
            recordControlChange({
                category: "Data Deletion",
                target_id: request_id,
                target_name: vendor?.name ?? vendorId,
                action: `Opened deletion request ${request_id} for ${vendor?.name ?? vendorId}`,
                new_state: DELETION_STEPS[0],
                rationale: METHOD_FOR[location],
            });
            return request_id;
        },
        [vendors, deletions.length, recordControlChange]
    );

    const value = useMemo(
        () => ({ mcpServers, vendors, deletions, decideMcp, requestMcp, probeVendor, advanceDeletion, requestDeletion }),
        [mcpServers, vendors, deletions, decideMcp, requestMcp, probeVendor, advanceDeletion, requestDeletion]
    );
    return <SecurityContext.Provider value={value}>{children}</SecurityContext.Provider>;
}

export function useSecurity(): SecurityContextValue {
    const context = useContext(SecurityContext);
    if (!context) throw new Error("useSecurity must be used inside SecurityProvider");
    return context;
}
