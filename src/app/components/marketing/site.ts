export const LINKEDIN_URL = "https://www.linkedin.com/in/suhayb-muzammil-shaik-13985231a/";
export const GITHUB_URL = "https://github.com/codeExplorer34";
export const CONTACT_EMAIL = "suhaybshaik@outlook.com";

export function mailto(subject: string, body?: string): string {
    const bodyParam = body ? `&body=${encodeURIComponent(body)}` : "";
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}${bodyParam}`;
}

interface SiteLink {
    to: string;
    label: string;
}

export const NAV_LINKS: readonly SiteLink[] = [
    { to: "/#platform", label: "Platform" },
    { to: "/sandbox", label: "Sandbox" },
    { to: "/calculator", label: "Calculator" },
    { to: "/pricing", label: "Pricing" },
];

/** Grouped under "Company" in the navbar: the pages a compliance buyer checks before a call */
export const COMPANY_LINKS: readonly (SiteLink & { text: string })[] = [
    { to: "/trust", label: "Trust Center", text: "How your data is handled" },
    { to: "/standards", label: "Standards", text: "How policies are written and logged" },
    { to: "/about", label: "About", text: "Where the MVP stands, and who builds it" },
];

export const FOOTER_LINKS: readonly { title: string; links: readonly SiteLink[] }[] = [
    {
        title: "Product",
        links: [
            { to: "/#platform", label: "Platform" },
            { to: "/dashboard", label: "Dashboard" },
            { to: "/sandbox", label: "Policy Playground" },
            { to: "/calculator", label: "Risk Calculator" },
            { to: "/pricing", label: "Pricing" },
        ],
    },
    {
        title: "Company",
        links: [
            { to: "/about", label: "About" },
            { to: "/trust", label: "Trust Center" },
            { to: "/standards", label: "Standards" },
            { to: "/contact", label: "Contact" },
        ],
    },
];

export interface PricingTier {
    name: string;
    price: string;
    period?: string;
    description: string;
    features: readonly string[];
    cta: string;
    highlight?: boolean;
}

export const PRICING_TIERS: readonly PricingTier[] = [
    {
        name: "Starter",
        price: "$499",
        period: "per month",
        description: "For small teams auditing AI usage and setting a governance baseline.",
        features: [
            "Up to 50 monthly users",
            "Core policy engine",
            "Standard interceptors",
            "Basic PII redaction",
            "Web dashboard",
            "Email support",
        ],
        cta: "Start a pilot",
    },
    {
        name: "Enterprise",
        price: "Custom",
        description: "For growing companies that need full control of the infrastructure.",
        features: [
            "Unlimited monthly users",
            "Custom policy YAML schema",
            "VPC-native deployment",
            "SSO and SCIM",
            "Air-gapped metadata engine",
            "Behavioral anomaly scoring",
            "24/7 priority SLA",
        ],
        cta: "Request a demo",
        highlight: true,
    },
    {
        name: "Sovereign",
        price: "Custom",
        description: "For governments and regulated sectors that need strict isolation.",
        features: [
            "On-prem and air-gapped support",
            "Custom regulatory templates",
            "Dedicated security engineer",
            "White-box protocol access",
            "Regional data residency",
            "Deterministic logic verification",
        ],
        cta: "Talk to us",
    },
];
