import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeading } from "../Section";

type Stage = "In the demo" | "Building next";

/** The four controls SURO scores every AI vendor on. The demo scores them on sample data; enforcing them is the gateway's job. */
const CONTROLS: readonly { title: string; text: string }[] = [
    { title: "Minimise", text: "Redact or tokenise personal data before it leaves, so the vendor never holds the real values." },
    { title: "Mediate", text: "Send traffic through your own gateway, only to endpoints that don't train, and log every call." },
    { title: "Contain", text: "Prefer your own tenancy and keys you hold, so revoking a key covers backups too." },
    { title: "Verify", text: "Seed fake canary records, then probe the vendor's model for them. A hit is evidence of a breach." },
];

const MCP_STEPS: readonly { title: string; text: string; stage: Stage }[] = [
    { title: "Find", text: "Every MCP server on laptops and in repos, with the data it can reach.", stage: "In the demo" },
    { title: "Allowlist", text: "Approve, send back or block each server through a security lead and the CISO.", stage: "In the demo" },
    { title: "Enforce", text: "Approved servers behind an MCP gateway; client settings locked through MDM.", stage: "Building next" },
];

const DELETION: readonly { where: string; how: string }[] = [
    { where: "RAG index", how: "Delete the record and re-index" },
    { where: "Per-tenant adapter", how: "Retrain the adapter without it" },
    { where: "Shared model weights", how: "Retrain or retire, per contract" },
    { where: "Prompt logs", how: "Purge, or revoke the key" },
];

function StageTag({ stage }: { stage: Stage }) {
    return (
        <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-[0.6875rem] uppercase tracking-[0.06em] ${stage === "In the demo" ? "bg-dusk/15 text-[#a9c4e8]" : "bg-ember/15 text-ember-soft"}`}
        >
            {stage}
        </span>
    );
}

function DemoLink({ to, children }: { to: string; children: React.ReactNode }) {
    return (
        <Link to={to} className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ember transition-colors hover:text-ember-soft">
            {children} <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
    );
}

export function VendorProof() {
    return (
        <Section id="proof">
            <SectionHeading eyebrow="Proof, not promises" title="A no-training clause you can't check" quiet="is a hope, not a control." />
            <p className="mt-6 max-w-[40rem] text-[1.0625rem] text-muted-foreground">
                SURO scores every AI vendor on four controls, so you can see which promises rest on a contract, which on a setting, and which on nothing.
            </p>

            <ol className="mt-12 grid gap-x-10 gap-y-8 border-t border-white/[0.14] pt-8 sm:grid-cols-2 lg:grid-cols-4">
                {CONTROLS.map((control, index) => (
                    <li key={control.title}>
                        <p className="font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</p>
                        <h3 className="mt-1.5 text-[1.375rem]">{control.title}</h3>
                        <p className="mt-2 text-[0.9375rem] text-muted-foreground">{control.text}</p>
                    </li>
                ))}
            </ol>
            <p className="mt-8 text-sm text-subtle">
                In the demo, vendors are scored on sample data and canary probes are simulated. Running real probes is building next.
            </p>

            <div className="mt-16 grid gap-6 lg:grid-cols-2">
                <div className="glass rounded-[1.25rem] p-7 md:p-9">
                    <h3 className="text-[1.75rem]">Shadow MCP</h3>
                    <p className="mt-2 max-w-[32rem] text-[0.9375rem] text-muted-foreground">
                        AI tools that connect to MCP servers IT never approved: the new shadow IT, often with a production credential in a config file.
                    </p>
                    <ol className="mt-7 border-t border-white/10">
                        {MCP_STEPS.map((step) => (
                            <li key={step.title} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-white/10 py-4 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-baseline">
                                <span className="font-serif text-xl">{step.title}</span>
                                <span className="text-[0.9375rem] text-muted-foreground">{step.text}</span>
                                <span className="col-start-2 sm:col-start-auto">
                                    <StageTag stage={step.stage} />
                                </span>
                            </li>
                        ))}
                    </ol>
                    <DemoLink to="/dashboard/shadow-ai?tab=mcp">See the MCP inventory</DemoLink>
                </div>

                <div className="glass rounded-[1.25rem] p-7 md:p-9">
                    <h3 className="text-[1.75rem]">Deletion that holds up</h3>
                    <p className="mt-2 max-w-[32rem] text-[0.9375rem] text-muted-foreground">
                        When consent is withdrawn or a contract ends, how you delete depends on where the data went. Deleting a dataset doesn't remove what a model
                        learned.
                    </p>
                    <dl className="mt-7 border-t border-white/10">
                        {DELETION.map((row) => (
                            <div key={row.where} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-4 border-b border-white/10 py-4">
                                <dt className="font-serif text-xl">{row.where}</dt>
                                <dd className="text-[0.9375rem] text-muted-foreground">{row.how}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className="mt-4 text-sm text-subtle">The demo tracks sample requests under GDPR Article 17 and India's DPDP Act 2023.</p>
                    <DemoLink to="/dashboard/vendors?tab=deletion">See deletion requests</DemoLink>
                </div>
            </div>
        </Section>
    );
}
