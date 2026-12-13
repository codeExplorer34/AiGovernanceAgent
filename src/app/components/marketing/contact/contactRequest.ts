import { CONTACT_EMAIL } from "../site";

export type ContactIntent = "walkthrough" | "question";

export interface ContactDetails {
    name: string;
    email: string;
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
    email: "",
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_MESSAGE = 1500;

/** Checks the fields shown on one step. An empty result means the step can move on. */
export function validateStep(intent: ContactIntent, step: number, details: ContactDetails): FieldErrors {
    const errors: FieldErrors = {};
    const needsIdentity = intent === "question" || step === 0;

    if (needsIdentity) {
        if (details.name.trim().length < 2) errors.name = "Enter your name.";
        if (!EMAIL_PATTERN.test(details.email.trim())) errors.email = "Enter an email address like name@company.com.";
    }
    if (intent === "walkthrough" && step === 0 && !details.company.trim()) errors.company = "Enter your company or project.";
    if (intent === "walkthrough" && step === 1 && details.govern.length === 0) errors.govern = "Pick at least one.";
    if (intent === "walkthrough" && step === 2 && !details.timing) errors.timing = "Pick when suits you.";
    if (intent === "question" && details.message.trim().length < 10) errors.message = "Write a sentence or two so we can help.";
    if (details.message.length > MAX_MESSAGE) errors.message = `Keep it under ${MAX_MESSAGE} characters.`;
    return errors;
}

/** Plain-text version of the request, used as the email body. */
export function composeMessage(intent: ContactIntent, details: ContactDetails): { subject: string; body: string } {
    const trimmed = (value: string) => value.trim() || "—";
    if (intent === "question") {
        return {
            subject: `Question from ${details.name.trim()}`,
            body: [details.message.trim(), "", `${details.name.trim()} · ${details.email.trim()}`].join("\n"),
        };
    }
    return {
        subject: `Walkthrough request: ${details.company.trim()}`,
        body: [
            `Name: ${trimmed(details.name)}`,
            `Email: ${trimmed(details.email)}`,
            `Company: ${trimmed(details.company)}`,
            `Role: ${trimmed(details.role)}`,
            `Team size: ${trimmed(details.teamSize)}`,
            `Wants to govern: ${details.govern.join(", ") || "—"}`,
            `Regulations: ${details.regulations.join(", ") || "—"}`,
            `Timing: ${trimmed(details.timing)}`,
            "",
            details.message.trim(),
        ].join("\n"),
    };
}

export type SubmitResult = { sent: "endpoint" } | { sent: "email-app" };

/**
 * Posts to VITE_CONTACT_ENDPOINT when one is configured (a form service such as Formspree).
 * Without one, opens the visitor's email app with the request filled in.
 */
export async function submitContact(intent: ContactIntent, details: ContactDetails): Promise<SubmitResult> {
    const { subject, body } = composeMessage(intent, details);
    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;

    if (endpoint) {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ intent, subject, ...details, _replyto: details.email.trim() }),
        });
        if (!response.ok) throw new Error(`The form service answered ${response.status}`);
        return { sent: "endpoint" };
    }

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { sent: "email-app" };
}
