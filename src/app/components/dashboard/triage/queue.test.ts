import { describe, expect, it } from "vitest";
import { mockEvents, mockShadowAI } from "../../mock-data";
import { mockDeletionRequests, mockMcpServers, mockVendors } from "../../mock-security";
import { buildQueue, dueLabel } from "./queue";

const sources = {
    events: mockEvents,
    shadowAI: mockShadowAI,
    mcpServers: mockMcpServers,
    vendors: mockVendors,
    deletions: mockDeletionRequests,
    local: {},
};

describe("buildQueue", () => {
    const queue = buildQueue(sources);

    it("collects pending work from every source", () => {
        const kinds = new Set(queue.map((item) => item.kind));
        expect([...kinds].sort()).toEqual(["AI tool", "Canary hit", "Deletion", "MCP server", "Request"]);
    });

    it("leaves out approved items", () => {
        expect(queue.some((item) => item.kind === "MCP server" && item.ref === "mcp_001")).toBe(false);
        expect(queue.some((item) => item.kind === "AI tool" && mockShadowAI.find((t) => t.detection_id === item.ref)?.status === "Approved")).toBe(false);
    });

    it("puts high severity first", () => {
        const firstLow = queue.findIndex((item) => item.severity !== "High");
        expect(queue.slice(firstLow).some((item) => item.severity === "High")).toBe(false);
    });

    it("drops closed items and marks escalated ones", () => {
        const [first, second] = queue;
        const next = buildQueue({ ...sources, local: { [first.key]: "Closed", [second.key]: "Escalated" } });
        expect(next.some((item) => item.key === first.key)).toBe(false);
        const escalated = next.find((item) => item.key === second.key);
        expect(escalated?.status).toBe("Escalated");
        expect(escalated?.actions).not.toContain("escalate");
    });
});

describe("dueLabel", () => {
    const now = Date.parse("2026-12-14T12:00:00Z");
    it("reads a future deadline", () => {
        expect(dueLabel("2026-12-14T15:00:00Z", now)).toEqual({ text: "Due in 3h", overdue: false });
    });
    it("reads a missed one", () => {
        expect(dueLabel("2026-12-12T12:00:00Z", now)).toEqual({ text: "Overdue 2d", overdue: true });
    });
});
