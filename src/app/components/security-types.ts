import type { RiskLevel, ShadowAIStatus } from "./types";

/** One person's step in an approval chain, as in "Requested · Security review · CISO" */
export interface ApprovalStep {
    role: string;
    person: string;
    state: "Submitted" | "Approved" | "Waiting" | "Waiting on you" | "Next" | "Sent back";
    at?: string;
}

/** An MCP server found on an endpoint or in a repo: shadow MCP until it is allowlisted */
export interface McpServer {
    server_id: string;
    name: string;
    publisher: "Official" | "Community" | "Internal";
    client: "Cursor" | "Claude Desktop" | "VS Code" | "Windsurf";
    found_in: "Endpoint scan" | "Repo config";
    location: string;
    transport: "stdio" | "HTTP";
    tools: readonly string[];
    data_scope: string;
    endpoints: number;
    status: ShadowAIStatus;
    risk: RiskLevel;
    mdm_locked: boolean;
    requested_by: string;
    first_seen: string;
    reason: string;
    chain: readonly ApprovalStep[];
}

/** How well one vendor account meets each of the four controls: minimise, mediate, contain, verify */
export type ControlState = "Met" | "Partial" | "Gap";

export interface CanaryProbe {
    seeded: number;
    seeded_at: string;
    last_probe?: string;
    prompts_tried: number;
    result: "Clean" | "Hit" | "Not probed";
    evidence?: string;
}

/** An AI vendor account and what is known, and verified, about its data handling */
export interface AiVendor {
    vendor_id: string;
    name: string;
    product: string;
    account: "Enterprise" | "Team" | "Consumer" | "Self-hosted";
    teams: readonly string[];
    training: "Off by contract and setting" | "Off by setting only" | "Allowed" | "Unknown";
    retention: string;
    region: string;
    keys: "Customer-held" | "Vendor-held";
    dpa: "Signed" | "In review" | "None";
    requests_30d: number;
    controls: Record<"minimise" | "mediate" | "contain" | "verify", ControlState>;
    canary: CanaryProbe;
    note: string;
}

export type DeletionTrigger = "Consent withdrawn" | "Purpose ended" | "Contract ended" | "Erasure request";
export type DataLocation = "RAG index" | "Per-tenant adapter" | "Shared model weights" | "Prompt logs";

export const DELETION_STEPS = ["Received", "Located", "Deleted at vendor", "Verified"] as const;

/** A data-subject deletion, tracked to the vendor that holds the data and how that vendor can delete it */
export interface DeletionRequest {
    request_id: string;
    subject: string;
    trigger: DeletionTrigger;
    regulation: string;
    vendor_id: string;
    location: DataLocation;
    method: string;
    received_at: string;
    due_at: string;
    step: number;
}

/** The deletion method that fits where the data sits, from the specialist's guidance */
export const METHOD_FOR: Record<DataLocation, string> = {
    "RAG index": "Record delete: remove the document and re-index",
    "Per-tenant adapter": "Retrain the tenant adapter without the record",
    "Shared model weights": "Retrain or retire the model, per contract",
    "Prompt logs": "Purge logs, or revoke the key that encrypts them",
};
