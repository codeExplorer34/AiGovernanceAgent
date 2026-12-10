import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast, Toaster } from "sonner";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Container, Eyebrow } from "../components/marketing/Section";
import { mailto } from "../components/marketing/site";
import { Button } from "../components/ui/button";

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

const CONTENTS = [
    ...PROTOCOL_SPECS.map(({ id, title }) => ({ id, title })),
    { id: "enforcement-logic", title: "Enforcement logic" },
];

const COPIED_MESSAGE_MS = 2000;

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
        <div className="overflow-hidden rounded-[1.25rem] border border-border bg-surface">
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

export function StandardsPage() {
    return (
        <PageShell>
            <PageHero
                eyebrow="Technical standards"
                title="The SURO"
                quiet="protocol."
                lead="How corporate policy becomes governance code: the schema for rules, the scoring engine, and what happens to each request."
            />
            <Container className="grid grid-cols-1 gap-12 pb-24 pt-8 md:pb-32 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-20">
                <nav aria-label="On this page" className="self-start lg:sticky lg:top-28">
                    <p className="mb-3 text-sm font-medium">On this page</p>
                    <ul className="text-[0.9375rem]">
                        {CONTENTS.map((item) => (
                            <li key={item.id}>
                                <a href={`#${item.id}`} className="block py-2 text-muted-foreground transition-colors hover:text-foreground">
                                    {item.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="space-y-20">
                    {PROTOCOL_SPECS.map((spec) => (
                        <section key={spec.id} id={spec.id} className="scroll-mt-28">
                            <h2 className="text-[2rem]">{spec.title}</h2>
                            <p className="mb-7 mt-3 max-w-[38rem] text-muted-foreground">{spec.text}</p>
                            <CodeBlock file={spec.file} code={spec.code} />
                        </section>
                    ))}

                    <section id="enforcement-logic" className="scroll-mt-28 rounded-[1.25rem] border border-border bg-dusk-deep p-7 md:p-10">
                        <Eyebrow>Layers 4 to 7</Eyebrow>
                        <h2 className="text-[2rem]">Enforcement logic</h2>
                        <p className="mt-4 max-w-[38rem] text-[#c3cedd]">
                            SURO runs every request through a multi-layered behavioral filter and parses it for intent before it is routed
                            on. The standard is open, so you can add your own governance modules to the stream.
                        </p>
                        <Button asChild size="pill" className="mt-8">
                            <a href={mailto("SDK access request")}>Request SDK access</a>
                        </Button>
                    </section>
                </div>
            </Container>
            <Toaster theme="dark" position="bottom-right" />
        </PageShell>
    );
}
