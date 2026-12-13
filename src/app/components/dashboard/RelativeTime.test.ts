import { describe, expect, it } from "vitest";
import { relativeTime } from "./RelativeTime";

const now = Date.parse("2026-12-13T12:00:00Z");
const ago = (ms: number) => new Date(now - ms).toISOString();

describe("relativeTime", () => {
    it.each([
        [10_000, "just now"],
        [4 * 60_000, "4 min ago"],
        [3 * 3_600_000, "3 h ago"],
        [30 * 3_600_000, "yesterday"],
    ])("%i ms ago reads %s", (ms, expected) => {
        expect(relativeTime(ago(ms), now)).toBe(expected);
    });

    it("falls back to a date after two days", () => {
        expect(relativeTime(ago(5 * 86_400_000), now)).toBe("Dec 8");
    });

    it("never reads as the future", () => {
        expect(relativeTime(new Date(now + 60_000).toISOString(), now)).toBe("just now");
    });
});
