import { describe, expect, it } from "vitest";
import { computeIntegrityHash } from "./governance-context";

describe("computeIntegrityHash", () => {
    it("is stable for the same payload", () => {
        expect(computeIntegrityHash("entry-1")).toBe(computeIntegrityHash("entry-1"));
    });

    it("changes when one character changes, so an edited entry breaks the chain", () => {
        expect(computeIntegrityHash("entry-1")).not.toBe(computeIntegrityHash("entry-2"));
    });

    it("returns 16 hex characters", () => {
        expect(computeIntegrityHash("anything")).toMatch(/^[0-9a-f]{16}$/);
    });
});
