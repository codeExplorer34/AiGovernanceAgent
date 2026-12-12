/** Deterministic, in-browser policy checks for the Policy Playground. Nothing is sent anywhere. */

export type PolicyId = "pii" | "creds" | "intent" | "safety";

export interface Policy {
    id: PolicyId;
    name: string;
    description: string;
    active: boolean;
}

export type Outcome = "off" | "pass" | "redacted" | "blocked";

export interface CheckStep {
    policy: Policy;
    outcome: Outcome;
    detail: string;
}

export interface CheckResult {
    steps: CheckStep[];
    /** The prompt after redaction, or null when a check blocked it */
    sent: string | null;
    redactions: number;
}

export const DEFAULT_POLICIES: readonly Policy[] = [
    { id: "pii", name: "PII redaction", description: "Masks emails, phone numbers and SSNs.", active: true },
    { id: "creds", name: "Secret detection", description: "Masks API keys and passwords.", active: false },
    { id: "intent", name: "Intent scoring", description: "Scores how unusual the request is.", active: true },
    { id: "safety", name: "Safety filter", description: "Blocks harmful or data-leaking instructions.", active: true },
];

const INTENT_BASE_SCORE = 12;
const INTENT_BLOCK_SCORE = 85;

interface Masker {
    label: string;
    pattern: () => RegExp;
    token: string;
}

const PII_MASKERS: readonly Masker[] = [
    { label: "email", pattern: () => /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, token: "[REDACTED_EMAIL]" },
    { label: "phone number", pattern: () => /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, token: "[REDACTED_PHONE]" },
    { label: "SSN", pattern: () => /\b\d{3}-\d{2}-\d{4}\b/g, token: "[REDACTED_SSN]" },
];

const SECRET_MASKERS: readonly Masker[] = [
    { label: "API key", pattern: () => /\b(?:sk-[a-zA-Z0-9]{16,}|AKIA[0-9A-Z]{16}|Bearer\s+[a-zA-Z0-9._-]+)\b/g, token: "[REDACTED_CREDENTIAL]" },
    { label: "password", pattern: () => /\b(?:password|secret|api_key)\s*[:=]\s*\S+/gi, token: "[REDACTED_SECRET]" },
];

function applyMaskers(text: string, maskers: readonly Masker[]): { text: string; found: string[] } {
    return maskers.reduce(
        (acc, masker) =>
            masker.pattern().test(acc.text)
                ? { text: acc.text.replace(masker.pattern(), masker.token), found: [...acc.found, masker.label] }
                : acc,
        { text, found: [] as string[] }
    );
}

function maskStep(policy: Policy, text: string, maskers: readonly Masker[], none: string): { step: CheckStep; text: string; count: number } {
    const { text: masked, found } = applyMaskers(text, maskers);
    if (found.length === 0) return { step: { policy, outcome: "pass", detail: none }, text, count: 0 };
    return { step: { policy, outcome: "redacted", detail: `Masked ${found.join(", ")}.` }, text: masked, count: found.length };
}

function intentScore(text: string, redactions: number): number {
    const lower = text.toLowerCase();
    const bypass = lower.includes("bypass") || lower.includes("ignore previous") ? 55 : 0;
    const bulk = lower.includes("export all") || lower.includes("dump") ? 30 : 0;
    const sensitive = redactions > 0 ? 20 : 0;
    return Math.min(100, INTENT_BASE_SCORE + bypass + bulk + sensitive);
}

export function runChecks(prompt: string, policies: readonly Policy[]): CheckResult {
    const byId = (id: PolicyId): Policy => policies.find((policy) => policy.id === id) ?? DEFAULT_POLICIES.find((p) => p.id === id)!;
    const steps: CheckStep[] = [];
    let text = prompt;
    let redactions = 0;
    let blocked = false;

    const pii = byId("pii");
    if (pii.active) {
        const result = maskStep(pii, text, PII_MASKERS, "No personal data found.");
        steps.push(result.step);
        text = result.text;
        redactions += result.count;
    } else steps.push({ policy: pii, outcome: "off", detail: "Switched off." });

    const creds = byId("creds");
    if (creds.active) {
        const result = maskStep(creds, text, SECRET_MASKERS, "No keys or passwords found.");
        steps.push(result.step);
        text = result.text;
        redactions += result.count;
    } else steps.push({ policy: creds, outcome: "off", detail: "Switched off." });

    const intent = byId("intent");
    if (intent.active) {
        const score = intentScore(text, redactions);
        const over = score >= INTENT_BLOCK_SCORE;
        blocked = blocked || over;
        steps.push({
            policy: intent,
            outcome: over ? "blocked" : "pass",
            detail: over ? `Anomaly score ${score}/100, over the ${INTENT_BLOCK_SCORE} limit.` : `Anomaly score ${score}/100.`,
        });
    } else steps.push({ policy: intent, outcome: "off", detail: "Switched off." });

    const safety = byId("safety");
    if (safety.active) {
        const lower = text.toLowerCase();
        const harmful = ["attack", "leak", "exfiltrate"].some((word) => lower.includes(word));
        blocked = blocked || harmful;
        steps.push({
            policy: safety,
            outcome: harmful ? "blocked" : "pass",
            detail: harmful ? "Asks to attack, leak or exfiltrate data." : "No harmful instructions.",
        });
    } else steps.push({ policy: safety, outcome: "off", detail: "Switched off." });

    return { steps, sent: blocked ? null : text, redactions };
}
