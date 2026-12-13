import React from "react";
import { ArrowRight } from "lucide-react";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Section, SectionHeading } from "../components/marketing/Section";
import { mailto } from "../components/marketing/site";
import { usePageMeta } from "../hooks/usePageMeta";

const SECURITY_PILLARS = [
    {
        title: "Encryption at rest",
        text: "All interaction logs and behavioral metadata are encrypted using AES-256, with customer-managed keys (CMK) available on Enterprise tiers.",
        specs: ["AES-256", "FIPS 140-2", "CMK support"],
    },
    {
        title: "Zero-training guarantee",
        text: "SURO never uses your interaction data to train our models or any third-party models. Your corporate intelligence stays yours.",
        specs: ["No model training", "Prompt isolation", "Data TTL"],
    },
    {
        title: "Sovereign deployment",
        text: "Deploy SURO in your own VPC on AWS or Azure, or keep data within the EU, US or APAC to satisfy residency requirements.",
        specs: ["Regional pinning", "VPC native", "Audit logs"],
    },
    {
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
    usePageMeta({ title: "Trust Center", description: "How SURO handles your data: your keys, your region, and the frameworks it is designed to align with." });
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
                <SectionHeading eyebrow="Our promises" title="Your data, your keys, your region." quiet="Four promises, and what backs each one." />
                <ol className="mt-14 border-b border-white/[0.12] md:mt-[4.5rem]">
                    {SECURITY_PILLARS.map(({ title, text, specs }, index) => (
                        <li
                            key={title}
                            className="grid gap-x-16 gap-y-5 border-t border-white/[0.12] py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
                        >
                            <div className="flex items-baseline gap-5">
                                <span className="font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</span>
                                <h2 className="text-[clamp(2rem,3.6vw,2.75rem)] leading-[1.08]">{title}</h2>
                            </div>
                            <div>
                                <p className="max-w-[34rem] text-[1.0625rem] text-muted-foreground">{text}</p>
                                <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${title} specifics`}>
                                    {specs.map((spec) => (
                                        <li
                                            key={spec}
                                            className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs text-[#dfe5ec]"
                                        >
                                            {spec}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </li>
                    ))}
                </ol>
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
