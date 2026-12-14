import React, { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../lib/utils";
import { toast, Toaster } from "sonner";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Container } from "../components/marketing/Section";
import { mailto } from "../components/marketing/site";
import { Button } from "../components/ui/button";
import { usePageMeta } from "../hooks/usePageMeta";

const PROTOCOL_SPECS = [
    {
        id: "policy-schema",
        title: "Policy YAML schema",
        file: "policy.yaml",
        text: "Define governance rules in a human-readable YAML format that compiles down to machine-intent filters.",
        code: `version: "2.1"
policies:
  - id: "block_pii_egress"
    intercept: "egress"
    layers: ["regex", "nlp_entity"]
    match: ["email", "ssn", "cc_number"]
    action: "redact"
    metadata: { route: "quarantine" }`,
    },
    {
        id: "risk-scoring",
        title: "Risk scoring engine",
        file: "risk-engine.json",
        text: "JSON configuration for behavioral anomaly detection and threat level weighting.",
        code: `{
  "engine_type": "behavioral_v4",
  "thresholds": {
    "anomaly": 0.85,
    "pii_leak": 0.95
  },
  "score_weights": {
    "intent_alignment": 0.4,
    "data_sensitivity": 0.6
  }
}`,
    },
];

/** Specs for what's building next. Shown as drafts: the format may change before the gateway ships. */
const DRAFT_SPECS = [
    {
        id: "mcp-allowlist",
        title: "MCP allowlist",
        file: "mcp-allowlist.yaml",
        text: "Which MCP servers AI tools may connect to, what each may do, and who approved it. The MCP gateway enforces it; MDM pushes the same list to clients so people can't add their own.",
        code: `version: "0.1-draft"
servers:
  - name: "github"
    transport: "http"
    tools: ["search_code", "get_pull_request"]
    access: "read"
    approved_by: ["security_lead", "ciso"]
  - name: "postgres-prod"
    action: "block"
    reason: "Production credential in a client config"
default: "block"`,
    },
    {
        id: "vendor-controls",
        title: "Vendor controls",
        file: "vendor-controls.yaml",
        text: "The four controls each AI vendor is scored on, and how deletion works for each place data can end up. Verify runs canary probes: fake records seeded in traffic, then checked for in the vendor's model.",
        code: `version: "0.1-draft"
vendor: "example-llm"
controls:
  minimise: { tokenise: ["email", "pan", "aadhaar"] }
  mediate:  { via: "suro-gateway", endpoints: "no_training_only" }
  contain:  { keys: "customer_held", tenancy: "dedicated" }
  verify:   { canaries: 12, probe_every: "30d" }
deletion:
  rag_index: "delete_record"
  tenant_adapter: "retrain_without"
  shared_weights: "retrain_or_retire"
  triggers: ["consent_withdrawn", "purpose_ended", "contract_ended"]`,
    },
];

const CONTENTS = [
    ...PROTOCOL_SPECS.map(({ id, title }) => ({ id, title })),
    { id: "enforcement-logic", title: "Enforcement logic" },
    ...DRAFT_SPECS.map(({ id, title }) => ({ id, title })),
];

/** The path a request takes, drawn from the two specs above */
const ENFORCEMENT_STEPS = [
    {
        title: "Intercept",
        text: "The request is captured at the egress point named in the policy, before it reaches any model.",
        spec: 'intercept: "egress"',
    },
    {
        title: "Match",
        text: "Each layer runs in order: fast regex patterns first, then entity recognition for names and identifiers.",
        spec: 'layers: ["regex", "nlp_entity"]',
    },
    {
        title: "Score",
        text: "Intent and data sensitivity are weighted into one risk score and compared against the thresholds.",
        spec: '"anomaly": 0.85',
    },
    {
        title: "Act",
        text: "The matching rule decides the outcome: redact the values, block the request, or route it to quarantine for review.",
        spec: 'action: "redact"',
    },
];

const COPIED_MESSAGE_MS = 2000;

/** Tracks which section is in view, so the contents list can mark it */
function useActiveSection(ids: readonly string[]): string {
    const [active, setActive] = useState(ids[0]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((entry) => entry.isIntersecting);
                if (visible.length > 0) setActive(visible[0].target.id);
            },
            { rootMargin: "-30% 0px -60% 0px" }
        );
        ids.forEach((id) => {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        });
        return () => observer.disconnect();
    }, [ids]);

    return active;
}

function SectionNumber({ index }: { index: number }) {
    return <p className="mb-4 font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</p>;
}

function CodeBlock({ file, code }: { file: string; code: string }) {
    const [copied, setCopied] = useState(false);

    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), COPIED_MESSAGE_MS);
        } catch {
            toast.error("Couldn't copy. Select the code and copy it by hand.");
        }
    };

    return (
        <div className="overflow-hidden rounded-[1.25rem] glass">
            <div className="flex items-center justify-between border-b border-border py-2 pl-6 pr-3">
                <span className="font-mono text-xs text-muted-foreground">{file}</span>
                <Button variant="ghost" size="sm" onClick={copyCode} className="text-muted-foreground">
                    {copied ? <Check strokeWidth={1.5} /> : <Copy strokeWidth={1.5} />}
                    {copied ? "Copied" : "Copy"}
                </Button>
            </div>
            <pre className="overflow-x-auto p-6 font-mono text-sm leading-7 text-[#c9d6e8]">
                <code>{code}</code>
            </pre>
        </div>
    );
}

const SECTION_IDS = CONTENTS.map((item) => item.id);

export function StandardsPage() {
    usePageMeta({ title: "Technical standards", description: "The SURO standard: how policies are written, evaluated, logged and explained." });
    const active = useActiveSection(SECTION_IDS);

    return (
        <PageShell>
            <PageHero
                eyebrow="Technical standards"
                title="The SURO"
                quiet="protocol."
                lead="How corporate policy becomes governance code: the schema for rules, the scoring engine, what happens to each request, and drafts for the MCP allowlist and vendor controls."
            />
            <Container className="grid grid-cols-1 gap-12 pb-24 pt-8 md:pb-32 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-20">
                <nav aria-label="On this page" className="self-start lg:sticky lg:top-28">
                    <p className="mb-3 text-sm font-medium">On this page</p>
                    <ul className="border-l border-white/10 text-[0.9375rem]">
                        {CONTENTS.map((item) => (
                            <li key={item.id}>
                                <a
                                    href={`#${item.id}`}
                                    aria-current={active === item.id ? "location" : undefined}
                                    className={cn(
                                        "-ml-px block border-l py-2 pl-4 transition-colors",
                                        active === item.id
                                            ? "border-ember text-foreground"
                                            : "border-transparent text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    {item.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="space-y-20">
                    {PROTOCOL_SPECS.map((spec, index) => (
                        <section key={spec.id} id={spec.id} className="scroll-mt-28">
                            <SectionNumber index={index} />
                            <h2 className="text-[2rem]">{spec.title}</h2>
                            <p className="mb-7 mt-3 max-w-[38rem] text-muted-foreground">{spec.text}</p>
                            <CodeBlock file={spec.file} code={spec.code} />
                        </section>
                    ))}

                    <section id="enforcement-logic" className="scroll-mt-28">
                        <SectionNumber index={PROTOCOL_SPECS.length} />
                        <h2 className="text-[2rem]">Enforcement logic</h2>
                        <p className="mb-10 mt-3 max-w-[38rem] text-muted-foreground">
                            Every request takes the same four steps through layers 4 to 7. The standard is open, so you can add your own
                            governance modules at any step.
                        </p>
                        <ol className="border-b border-white/[0.12]">
                            {ENFORCEMENT_STEPS.map((step, index) => (
                                <li
                                    key={step.title}
                                    className="grid gap-x-10 gap-y-3 border-t border-white/[0.12] py-7 md:grid-cols-[10rem_minmax(0,1fr)_auto] md:items-baseline"
                                >
                                    <h3 className="flex items-baseline gap-3 font-serif text-2xl">
                                        <span className="font-mono text-xs text-subtle">{index + 1}</span>
                                        {step.title}
                                    </h3>
                                    <p className="max-w-[30rem] text-[0.9375rem] text-muted-foreground">{step.text}</p>
                                    <code className="justify-self-start whitespace-nowrap rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 font-mono text-xs text-[#c9d6e8]">
                                        {step.spec}
                                    </code>
                                </li>
                            ))}
                        </ol>
                        <Button asChild size="pill" className="mt-10">
                            <a href={mailto("SDK access request")}>Request SDK access</a>
                        </Button>
                    </section>

                    {DRAFT_SPECS.map((spec, index) => (
                        <section key={spec.id} id={spec.id} className="scroll-mt-28">
                            <SectionNumber index={PROTOCOL_SPECS.length + 1 + index} />
                            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                                <h2 className="text-[2rem]">{spec.title}</h2>
                                <span className="rounded-full bg-ember/15 px-2.5 py-0.5 font-mono text-[0.6875rem] uppercase tracking-[0.06em] text-ember-soft">
                                    Draft · building next
                                </span>
                            </div>
                            <p className="mb-7 mt-3 max-w-[38rem] text-muted-foreground">{spec.text}</p>
                            <CodeBlock file={spec.file} code={spec.code} />
                        </section>
                    ))}
                </div>
            </Container>
            <Toaster theme="dark" position="bottom-right" />
        </PageShell>
    );
}
