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

/** How someone can use SURO today. Only what exists or is plainly marked as planned; no invented prices. */
export interface AccessPlan {
    id: "demo" | "partner" | "production";
    name: string;
    price: string;
    note: string;
    description: string;
    cta: { label: string; to: string };
    highlight?: boolean;
}

export const ACCESS_PLANS: readonly AccessPlan[] = [
    {
        id: "demo",
        name: "Demo",
        price: "Free",
        note: "Open now",
        description: "Everything on this site, on sample data. No sign-up.",
        cta: { label: "Explore the demo", to: "/dashboard" },
    },
    {
        id: "partner",
        name: "Design partner",
        price: "Free",
        note: "During the MVP",
        description: "Shape the gateway with us and pilot it on your own traffic as it's built.",
        cta: { label: "Become a design partner", to: "/contact" },
        highlight: true,
    },
    {
        id: "production",
        name: "Production",
        price: "Not priced",
        note: "When the gateway ships",
        description: "Paid plans will be set once SURO enforces policy on real traffic.",
        cta: { label: "Ask to be told", to: "/contact" },
    },
];

/** A cell is included, planned (with when), or not part of the plan */
export type AccessCell = true | false | string;

export interface AccessRow {
    feature: string;
    detail: string;
    cells: Record<AccessPlan["id"], AccessCell>;
}

export const ACCESS_ROWS: readonly AccessRow[] = [
    { feature: "Governance console", detail: "Overview, AI activity, policies, Shadow AI, AI vendors and the audit log", cells: { demo: "Sample data", partner: true, production: true } },
    { feature: "Shadow MCP inventory", detail: "MCP servers on laptops and in repos, with approvals", cells: { demo: "Sample data", partner: true, production: true } },
    { feature: "Vendor proof", detail: "Training posture, canary probes and deletion tracking", cells: { demo: "Simulated", partner: "Early access, building next", production: "Planned" } },
    { feature: "Audit narratives", detail: "A plain-language reason for every decision", cells: { demo: true, partner: true, production: true } },
    { feature: "Policy Playground", detail: "Test a prompt against the policies", cells: { demo: true, partner: true, production: true } },
    { feature: "Risk calculator", detail: "Estimate exposure from your own numbers", cells: { demo: true, partner: true, production: true } },
    { feature: "Your policies, reviewed together", detail: "Map your rules and regulators with us", cells: { demo: false, partner: true, production: true } },
    { feature: "Governance gateway", detail: "Enforces policy on real model traffic", cells: { demo: false, partner: "Early access, building next", production: "Planned" } },
    { feature: "Policy as code", detail: "Versioned YAML policies with a tamper-evident trail", cells: { demo: false, partner: "Early access, building next", production: "Planned" } },
    { feature: "MCP gateway", detail: "Allowlist in front of MCP servers, with an endpoint and repo scanner", cells: { demo: false, partner: "Early access, building next", production: "Planned" } },
    { feature: "Integrations", detail: "Report exports, SIEM and Slack alerts, role-based access", cells: { demo: false, partner: false, production: "Later" } },
    { feature: "Support", detail: "How you reach us", cells: { demo: "Email", partner: "Direct with the founders", production: "To be set" } },
];

