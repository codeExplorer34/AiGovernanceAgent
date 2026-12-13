import { CONTACT_EMAIL } from "../site";

export type ContactIntent = "walkthrough" | "question";

export interface ContactDetails {
    name: string;
    company: string;
    role: string;
    teamSize: string;
    govern: readonly string[];
    regulations: readonly string[];
    timing: string;
    message: string;
}

export type FieldErrors = Partial<Record<keyof ContactDetails, string>>;

export const EMPTY_DETAILS: ContactDetails = {
    name: "",
    company: "",
    role: "",
    teamSize: "",
    govern: [],
    regulations: [],
    timing: "",
    message: "",
};

export const TEAM_SIZES = ["Under 50", "50–500", "500–5,000", "5,000+"];
export const GOVERN_OPTIONS = ["Chat assistants", "Internal AI apps", "AI agents", "Shadow AI"];
export const REGULATION_OPTIONS = ["GDPR", "HIPAA", "SOX", "GLBA", "EU AI Act", "Not sure yet"];
export const TIMING_OPTIONS = ["This week", "In the next month", "Just exploring"];

export const WALKTHROUGH_STEPS = ["About you", "Your setup", "Timing"] as const;

const MAX_MESSAGE = 1500;

/** Checks the fields shown on one step. An empty result means the step can move on. */
export function validateStep(intent: ContactIntent, step: number, details: ContactDetails): FieldErrors {
    const errors: FieldErrors = {};
    const needsIdentity = intent === "question" || step === 0;

    if (needsIdentity) {
        if (details.name.trim().length < 2) errors.name = "Enter your name.";
    }
    if (intent === "walkthrough" && step === 0 && !details.company.trim()) errors.company = "Enter your company or project.";
    if (intent === "walkthrough" && step === 1 && details.govern.length === 0) errors.govern = "Pick at least one.";
    if (intent === "walkthrough" && step === 2 && !details.timing) errors.timing = "Pick when suits you.";
    if (intent === "question" && details.message.trim().length < 10) errors.message = "Write a sentence or two so we can help.";
    if (details.message.length > MAX_MESSAGE) errors.message = `Keep it under ${MAX_MESSAGE} characters.`;
    return errors;
}

const greeting = "Hi Suhayb,";

/** The email the visitor's app opens with, written out and ready to send. */
export function composeMessage(intent: ContactIntent, details: ContactDetails): { subject: string; body: string } {
    const name = details.name.trim();
    const note = details.message.trim();
    const signOff = ["Thanks,", name];

    if (intent === "question") {
        return {
            subject: "A question about SURO",
            body: [greeting, "", note, "", ...signOff].join("\n"),
        };
    }

    const optional = (label: string, value: string) => (value.trim() ? [`${label}: ${value.trim()}`] : []);
    return {
        subject: `SURO walkthrough request from ${details.company.trim()}`,
        body: [
            greeting,
            "",
            `I'd like to book a SURO walkthrough for ${details.company.trim()}.`,
            "",
            `What we want to govern: ${details.govern.join(", ")}`,
            ...optional("Team size", details.teamSize),
            ...optional("Regulations we answer to", details.regulations.join(", ")),
            `Timing: ${details.timing}`,
            ...optional("My role", details.role),
            ...(note ? ["", note] : []),
            "",
            ...signOff,
        ].join("\n"),
    };
}

/** Opens the visitor's email app with the message written and addressed, ready for them to check and send. */
export function openEmailDraft(intent: ContactIntent, details: ContactDetails): void {
    const { subject, body } = composeMessage(intent, details);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
