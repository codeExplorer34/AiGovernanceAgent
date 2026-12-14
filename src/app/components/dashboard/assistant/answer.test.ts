import { describe, expect, it } from "vitest";
import { mockControlAuditLogs, mockEvents, mockMetrics, mockPolicies, mockShadowAI } from "../../mock-data";
import { mockDeletionRequests, mockMcpServers, mockVendors } from "../../mock-security";
import { answer, type AssistantData } from "./answer";

const data: AssistantData = {
    events: mockEvents,
    policies: mockPolicies,
    shadowAI: mockShadowAI,
    controlAuditLogs: mockControlAuditLogs,
    metrics: { ...mockMetrics },
    mcpServers: mockMcpServers,
    vendors: mockVendors,
    deletions: mockDeletionRequests,
};

describe("assistant answer", () => {
    it("explains a known event and offers to open it", () => {
        const reply = answer("Explain evt_2026_003", data);
        expect(reply.text).toMatch(/^evt_2026_003 was flagged/);
        expect(reply.actions).toEqual([{ kind: "event", label: "Open evt_2026_003", eventId: "evt_2026_003" }]);
    });

    it("says so when an event doesn't exist instead of inventing one", () => {
        expect(answer("what about evt_9999_999?", data).text).toBe("There's no event called evt_9999_999 in this dashboard.");
    });

    it("finds a policy by ID in any casing", () => {
        const reply = answer("what does p102 do", data);
        expect(reply.text.startsWith("P-102 ·")).toBe(true);
        expect(reply.actions?.[0]).toMatchObject({ kind: "policy", policyId: "P-102" });
    });

    it("counts pending reviews from the data", () => {
        const pending = mockEvents.filter((e) => e.decision === "Flagged" && (e.review_status ?? "Pending") === "Pending").length;
        const tools = mockShadowAI.filter((s) => s.status === "Under Review").length;
        expect(answer("What needs my review?", data).text).toBe(
            `${pending + tools} items are waiting: ${pending} flagged requests and ${tools} AI tools under review.`
        );
    });

    it("reports decision counts from the metrics", () => {
        const reply = answer("How many requests were blocked?", data);
        expect(reply.text).toContain(mockMetrics.blocked_count.toLocaleString("en-US"));
        expect(reply.actions?.[0]).toMatchObject({ kind: "decision", decision: "Blocked" });
    });

    it("answers the unapproved-tools question about shadow AI, not reviews", () => {
        expect(answer("Which shadow AI tools are unapproved?", data).text).toMatch(/^SURO has found \d+ AI tools in use/);
    });

    it("summarises a team's activity", () => {
        expect(answer("how is Finance doing", data).text).toMatch(/^Finance has \d+ recorded requests/);
    });

    it("admits when nothing matches", () => {
        expect(answer("quarterly revenue forecast", data).text).toContain("I couldn't find anything");
    });

    it("answers an empty question with what it can do", () => {
        expect(answer("   ", data).text).toContain("I answer from the data in this dashboard");
    });

    it("lists MCP servers that aren't allowlisted and links to the MCP tab", () => {
        const open = mockMcpServers.filter((m) => m.status !== "Approved").length;
        const reply = answer("Which MCP servers aren't allowlisted?", data);
        expect(reply.text).toContain(`${open} aren't allowlisted yet`);
        expect(reply.actions?.[0]).toMatchObject({ kind: "view", view: "shadow-ai", tab: "mcp" });
    });

    it("explains one MCP server by name", () => {
        expect(answer("tell me about postgres-prod", data).text).toMatch(/^postgres-prod is not allowlisted/);
    });

    it("reports the canary hit when asked about training", () => {
        expect(answer("Is any vendor training on our data?", data).text).toContain("Notewise completed a seeded canary record");
    });

    it("counts open deletion requests", () => {
        expect(answer("Which deletions are due?", data).text).toBe(`${mockDeletionRequests.filter((d) => d.step < 3).length} deletion requests are open.`);
    });
});
