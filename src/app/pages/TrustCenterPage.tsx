import React from "react";
import { ArrowRight, Cpu, Globe, Key, ShieldCheck } from "lucide-react";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Section, SectionHeading } from "../components/marketing/Section";
import { mailto } from "../components/marketing/site";

const SECURITY_PILLARS = [
    {
        icon: Key,
        title: "Encryption at rest",
        text: "All interaction logs and behavioral metadata are encrypted using AES-256, with customer-managed keys (CMK) available on Enterprise tiers.",
        specs: ["AES-256", "FIPS 140-2", "CMK support"],
    },
    {
        icon: Cpu,
        title: "Zero-training guarantee",
        text: "SURO never uses your interaction data to train our models or any third-party models. Your corporate intelligence stays yours.",
        specs: ["No model training", "Prompt isolation", "Data TTL"],
    },
    {
        icon: Globe,
        title: "Sovereign deployment",
        text: "Deploy SURO in your own VPC on AWS or Azure, or keep data within the EU, US or APAC to satisfy residency requirements.",
        specs: ["Regional pinning", "VPC native", "Audit logs"],
    },
    {
        icon: ShieldCheck,
        title: "Continuous compliance",
        text: "The engine maps every AI interaction to NIST AI RMF and EU AI Act requirements in real time, leaving an immutable audit trail for regulators.",
        specs: ["NIST aligned", "EU AI Act ready", "SOC 2 Type II"],
    },
];

const FRAMEWORKS = ["SOC 2 Type II", "ISO 27001", "HIPAA", "GDPR"];

const RESOURCES = [
    { title: "Privacy policy", text: "How we handle and protect operational metadata." },
    { title: "Infrastructure FAQ", text: "Technical details on VPC and on-prem deployments." },
    { title: "Security whitepaper", text: "An in-depth look at our behavioral interception logic." },
];

export function TrustCenterPage() {
    return (
        <PageShell>
            <PageHero
                eyebrow="Trust & security"
                title="Security at"
                quiet="machine speed."
                lead="Governance needs more than rules. SURO is built so your organization can work with LLMs while keeping full control of its data."
                image="/images/redesign/dusk-valley-card.jpg"
                imagePosition="center 45%"
            />

            <Section>
                <div className="grid gap-5 md:grid-cols-2">
                    {SECURITY_PILLARS.map(({ icon: Icon, title, text, specs }) => (
                        <article key={title} className="flex flex-col rounded-[1.25rem] border border-border bg-card p-7 md:p-9">
                            <Icon className="size-[1.375rem] text-ember" strokeWidth={1.5} aria-hidden="true" />
                            <h2 className="mt-10 text-[1.75rem]">{title}</h2>
                            <p className="mb-8 mt-3 text-[0.9375rem] text-muted-foreground">{text}</p>
                            <p className="mt-auto border-t border-border pt-5 font-mono text-xs text-muted-foreground">
                                {specs.join(" · ")}
                            </p>
                        </article>
                    ))}
                </div>
            </Section>

            <Section tone="raised">
                <div className="grid items-end gap-12 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <SectionHeading eyebrow="Frameworks" title="Designed to align" quiet="with what your auditors already use." />
                        <p className="mt-6 max-w-[34rem] text-muted-foreground">
                            SURO's enterprise architecture follows the major global security and privacy frameworks. Architecture and security
                            papers are available for qualified enterprise evaluations.
                        </p>
                    </div>
                    <ul className="border-t border-border">
                        {FRAMEWORKS.map((framework) => (
                            <li key={framework} className="border-b border-border py-5 font-serif text-2xl">
                                {framework}
                            </li>
                        ))}
                    </ul>
                </div>
            </Section>

            <Section>
                <SectionHeading eyebrow="Documents" title="Read the details." quiet="Available on request." />
                <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-3">
                    {RESOURCES.map((resource) => (
                        <div key={resource.title}>
                            <h3>{resource.title}</h3>
                            <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">{resource.text}</p>
                            <a
                                href={mailto(`Request: ${resource.title}`)}
                                className="mt-5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ember transition-colors hover:text-ember-soft"
                            >
                                Request by email <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                            </a>
                        </div>
                    ))}
                </div>
            </Section>
        </PageShell>
    );
}
