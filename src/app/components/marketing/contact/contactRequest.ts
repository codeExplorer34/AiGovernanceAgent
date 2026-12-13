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
 * FormSubmit emails each submission to the address in the URL; no account or key is needed.
 * VITE_CONTACT_ENDPOINT overrides it, for example with FormSubmit's private alias or a Formspree URL.
 */
const DEFAULT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
const REQUEST_TIMEOUT_MS = 12000;

function contactEndpoint(): string {
    const configured = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim();
    return configured || DEFAULT_ENDPOINT;
}

/** Fields the email shows, in order, plus FormSubmit's own settings */
function payload(intent: ContactIntent, details: ContactDetails, subject: string): Record<string, string> {
    const list = (items: readonly string[]) => items.join(", ") || "—";
    const shared = { name: details.name.trim(), email: details.email.trim() };
    const fields =
        intent === "question"
            ? { ...shared, message: details.message.trim() }
            : {
                  ...shared,
                  company: details.company.trim(),
                  role: details.role.trim() || "—",
                  team_size: details.teamSize || "—",
                  wants_to_govern: list(details.govern),
                  regulations: list(details.regulations),
                  timing: details.timing,
                  message: details.message.trim() || "—",
              };
    return { ...fields, _subject: `SURO · ${subject}`, _template: "table", _captcha: "false" };
}

/** Sends the request to the form service. Throws when it can't be delivered, so the form can offer the email app instead. */
export async function submitContact(intent: ContactIntent, details: ContactDetails): Promise<SubmitResult> {
    const { subject } = composeMessage(intent, details);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(contactEndpoint(), {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload(intent, details, subject)),
            signal: controller.signal,
        });
        const data: unknown = await response.json().catch(() => null);
        // FormSubmit answers 200 with success "false" when the form isn't activated yet
        const refused = typeof data === "object" && data !== null && "success" in data && String(data.success) === "false";
        if (!response.ok || refused) throw new Error(`The form service didn't accept the request (${response.status})`);
        return { sent: "endpoint" };
    } finally {
        window.clearTimeout(timer);
    }
}

/** Fallback: opens the visitor's email app with the request already written. */
export function openInEmailApp(intent: ContactIntent, details: ContactDetails): SubmitResult {
    const { subject, body } = composeMessage(intent, details);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { sent: "email-app" };
}
