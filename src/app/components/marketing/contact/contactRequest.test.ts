import { describe, expect, it } from "vitest";
import { EMPTY_DETAILS, composeMessage, validateStep } from "./contactRequest";

describe("validateStep", () => {
    it("asks for a name and company on the first walkthrough step", () => {
        expect(validateStep("walkthrough", 0, EMPTY_DETAILS)).toMatchObject({ name: "Enter your name.", company: "Enter your company or project." });
    });

    it("needs a real message for a question", () => {
        expect(validateStep("question", 0, { ...EMPTY_DETAILS, name: "Ada", message: "hi" }).message).toBeDefined();
        expect(validateStep("question", 0, { ...EMPTY_DETAILS, name: "Ada", message: "How does the audit log work?" })).toEqual({});
    });
});

describe("composeMessage", () => {
    it("writes a walkthrough email that leaves out empty optional lines", () => {
        const { subject, body } = composeMessage("walkthrough", {
            ...EMPTY_DETAILS,
            name: "Ada",
            company: "Acme",
            govern: ["AI agents"],
            timing: "This week",
        });
        expect(subject).toBe("SURO walkthrough request from Acme");
        expect(body).toContain("What we want to govern: AI agents");
        expect(body).not.toContain("Team size");
        expect(body.trim().endsWith("Thanks,\nAda")).toBe(true);
    });
});
