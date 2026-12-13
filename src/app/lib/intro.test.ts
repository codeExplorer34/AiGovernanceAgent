import { describe, expect, it, vi } from "vitest";
import { afterIntro, isIntroPlaying } from "./intro";

describe("intro", () => {
    it("never plays without a browser window, and runs waiting work at once", () => {
        expect(isIntroPlaying()).toBe(false);
        const run = vi.fn();
        afterIntro(run);
        expect(run).toHaveBeenCalledOnce();
    });
});
