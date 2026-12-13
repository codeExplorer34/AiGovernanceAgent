import { describe, expect, it } from "vitest";
import { SAMPLE_OFFSET_MS, anchorToNow, trendLabels } from "./sampleTime";

describe("anchorToNow", () => {
    it("moves the newest sample event to a few minutes ago", () => {
        const moved = Date.parse(anchorToNow("2026-02-04T14:32:18Z"));
        const age = Date.now() - moved;
        expect(age).toBeGreaterThan(2 * 60 * 1000);
        expect(age).toBeLessThan(4 * 60 * 1000);
    });

    it("shifts nested timestamps and dates but leaves other strings alone", () => {
        const input = { id: "evt_1", at: "2026-02-03T16:40:00Z", day: "2026-02-01", tags: ["2026-02-04T08:00:00Z", "GDPR"] };
        const output = anchorToNow(input);
        expect(output.id).toBe("evt_1");
        expect(output.tags[1]).toBe("GDPR");
        expect(Date.parse(output.at) - Date.parse(input.at)).toBe(SAMPLE_OFFSET_MS);
        expect(output.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(input.at).toBe("2026-02-03T16:40:00Z");
    });
});

describe("trendLabels", () => {
    it("ends on today and counts back one day at a time", () => {
        expect(trendLabels(3, new Date(2026, 11, 13))).toEqual(["Dec 11", "Dec 12", "Dec 13"]);
    });
});
