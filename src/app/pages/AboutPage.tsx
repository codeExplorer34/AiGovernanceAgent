import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { ClosingCta } from "../components/marketing/ClosingCta";
import { Section, SectionHeading } from "../components/marketing/Section";
import { LINKEDIN_URL, mailto } from "../components/marketing/site";
import { Button } from "../components/ui/button";

const GAPS = [
    {
        title: "Behavioral blindspot",
        text: "Traditional security tools check credentials and network traffic. When an AI agent makes an authorized API call that violates strategic intent, Zero Trust can't help. SURO monitors the why behind every action.",
    },
    {
        title: "Regulatory drift",
        text: "Static policies can't keep pace with generative evolution. When models drift, compliance breaks, and organizations are exposed to litigation and EU AI Act penalties.",
    },
    {
        title: "Behavioral anomaly",
        text: "Real-time scoring of agent actions against intent.",
    },
    {
        title: "Ecosystem vision",
        text: "Cross-cloud oversight of non-human identity sprawl.",
    },
];

const CAPABILITIES = [
    { title: "Behavioral oversight", text: "Intent scoring for autonomous agent actions." },
    { title: "Meta-security layer", text: "Oversight of security vaults and firewalls." },
    { title: "Audit persistence", text: "A compliance data lake across the whole ecosystem." },
    { title: "Governance gateway", text: "Every packet analyzed for PII, malicious intent and policy violations in under 180ms." },
    { title: "Proactive detection", text: "Finds unauthorized API calls and the Shadow AI that firewalls ignore." },
];

const STEPS = [
    { title: "Intercept", text: "Real-time capture of all AI traffic." },
    { title: "Enforce", text: "Instant policy check and sanitization." },
    { title: "Explain", text: "Everything logged with human reasoning." },
];

const MILESTONES = [
    {
        year: "2023",
        title: "Inception & charter",
        text: "Formation of the SURO governance core and the first deterministic governance protocols for enterprise AI.",
    },
    {
        year: "2024",
        title: "Enterprise pilot",
        text: "First pilot with a Tier-1 financial institution, under NDA. 5M governance requests processed with zero-failure compliance.",
    },
    {
        year: "2025",
        title: "Protocol V2",
        text: "Scaling to 15M monthly requests across a Fortune 500 footprint, with human-readable audit narratives built in.",
    },
    {
        year: "2026",
        title: "Behavioral standard",
        text: "Establishing the standard for intent alignment, with SURO as the oversight layer for autonomous agents.",
    },
];

const STATS = [
    { value: "73%", text: "Enterprises lacking real-time AI usage visibility.", source: "Gartner, 2024" },
    { value: "3.2x", text: "Return on automated regulatory interception.", source: "Forrester Alpha" },
    { value: "95%", text: "Reduction in PII exfiltration via LLM prompts.", source: "Internal pilot" },
    { value: "<200ms", text: "Real-time governance enforcement threshold.", source: "SURO Core" },
];

const PRINCIPLES = [
    { value: "100%", label: "Explainable decisions" },
    { value: "<30s", label: "Escalation SLA" },
];

const TEAM = [
    {
        name: "Suhayb Muzammil Shaik",
        role: "Founder & CEO",
        bio: "Visionary leader focused on aligning machine intent with human values. Previously Lead Architect in mission-critical autonomous systems at Scale AI.",
        linkedin: LINKEDIN_URL,
    },
    {
        name: "Rohan Rao",
        role: "Founder & CTO",
        bio: "Specialist in distributed governance and high-performance interceptors. Leading the technical evolution of the SURO Core.",
        linkedin: "https://www.linkedin.com/in/rohanrao2/",
    },
];

const STANDARDS = ["GDPR", "SOX", "HIPAA", "NIST AI RMF", "EU AI Act", "PCI DSS", "ISO 27001", "CCPA"];
const STACK = ["OpenAI", "Python", "FastAPI", "LangChain", "PostgreSQL", "GitHub", "TypeScript", "React"];

const CORPORATE = [
    {
        title: "Partners & investors",
        text: "Backed by leading venture capital firms focused on the future of secure AI infrastructure.",
        action: "Investor enquiries",
    },
    {
        title: "Press & media",
        text: "For inquiries about SURO Core developments and AI governance regulation.",
        action: "Media enquiries",
    },
    {
        title: "Careers",
        text: "Join a team of engineers and policy experts building the control layer for machine intent.",
        action: "Ask about open roles",
    },
];

const textLinkClass =
    "inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ember transition-colors hover:text-ember-soft";

export function AboutPage() {
    return (
        <PageShell>
            <PageHero
                eyebrow="About SURO"
                title="Pioneering"
                quiet="AI governance."
                lead="SURO was founded to solve the enterprise AI governance crisis before it becomes a regulatory catastrophe. We build the control layer that stands between your AI tools and your liability."
                image="/images/redesign/hero-dusk-horizon.jpg"
                imagePosition="center 62%"
            >
                <Button asChild size="pill">
                    <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                        Connect on LinkedIn
                    </a>
                </Button>
                <Button asChild size="pill" variant="outline" className="border-white/35 hover:bg-white/10">
                    <a href={mailto("Whitepaper request")}>Request the whitepaper</a>
                </Button>
            </PageHero>

            <Section>
                <SectionHeading eyebrow="The problem" title="The intelligence deficit." quiet="Four things today's tools can't see." />
                <div className="mt-14 grid gap-5 md:mt-[4.5rem] md:grid-cols-2 lg:grid-cols-[1.4fr_1fr]">
                    {GAPS.map((gap) => (
                        <article key={gap.title} className="rounded-[1.25rem] border border-border bg-card p-7 md:p-9">
                            <h3>{gap.title}</h3>
                            <p className="mt-3 max-w-[34rem] text-[0.9375rem] text-muted-foreground">{gap.text}</p>
                        </article>
                    ))}
                </div>
            </Section>

            <Section tone="raised">
                <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <SectionHeading
                            eyebrow="The solution"
                            title="Infrastructure secures the gate."
                            quiet="SURO governs the behavior."
                        />
                        <p className="mt-6 max-w-[32rem] text-[1.0625rem] text-muted-foreground">
                            One governance brain that monitors intent alignment, detects behavioral drift, and keeps every autonomous agent in
                            your ecosystem compliant.
                        </p>
                    </div>
                    <dl className="border-t border-border">
                        {CAPABILITIES.map((capability) => (
                            <div key={capability.title} className="grid gap-1 border-b border-border py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                                <dt className="font-medium">{capability.title}</dt>
                                <dd className="text-[0.9375rem] text-muted-foreground">{capability.text}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </Section>

            <Section>
                <div className="flex flex-wrap items-end justify-between gap-8">
                    <SectionHeading eyebrow="How it works" title="From policy to production," quiet="with no model call unverified." />
                    <Link to="/standards" className={textLinkClass}>
                        Read the protocol specs <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                </div>
                <ol className="mt-14 grid gap-10 md:mt-[4.5rem] md:grid-cols-3 md:gap-12">
                    {STEPS.map((step, index) => (
                        <li key={step.title} className="border-t border-border pt-7">
                            <p className="mb-4 font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</p>
                            <h3>{step.title}</h3>
                            <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">{step.text}</p>
                        </li>
                    ))}
                </ol>
            </Section>

            <Section tone="raised">
                <SectionHeading eyebrow="Timeline" title="How SURO" quiet="got here." />
                <ol className="mt-14 border-t border-border">
                    {MILESTONES.map((milestone) => (
                        <li
                            key={milestone.year}
                            className="grid gap-x-10 gap-y-2 border-b border-border py-7 md:grid-cols-[7rem_16rem_1fr] md:items-baseline"
                        >
                            <span className="font-serif text-2xl text-ember tabular-nums">{milestone.year}</span>
                            <h3>{milestone.title}</h3>
                            <p className="text-[0.9375rem] text-muted-foreground">{milestone.text}</p>
                        </li>
                    ))}
                </ol>
            </Section>

            <Section>
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <SectionHeading eyebrow="Our philosophy" title="A human in the loop," quiet="by design." />
                        <p className="mt-6 max-w-[32rem] text-[1.0625rem] text-muted-foreground">
                            High-risk decisions are escalated to people. Routine compliance checks are automated, so reviewers spend their
                            time where judgment matters.
                        </p>
                    </div>
                    <dl className="grid grid-cols-2 rounded-[1.25rem] border border-border bg-dusk-deep p-7 md:p-10">
                        {PRINCIPLES.map((principle) => (
                            <div key={principle.label} className="flex flex-col-reverse justify-end gap-2">
                                <dt className="text-sm text-[#c3cedd]">{principle.label}</dt>
                                <dd className="font-serif text-[clamp(2.5rem,5vw,4rem)] leading-none">{principle.value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </Section>

            <Section tone="raised">
                <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
                    <div>
                        <SectionHeading eyebrow="Leadership" title="Who builds" quiet="SURO." />
                        <p className="mt-6 text-muted-foreground">
                            The founding team brings together expertise in AI safety, distributed systems and enterprise risk management.
                        </p>
                    </div>
                    <div className="grid gap-5 md:grid-cols-2">
                        {TEAM.map((member) => (
                            <article key={member.name} className="flex flex-col rounded-[1.25rem] border border-border bg-card p-7 md:p-8">
                                <h3>{member.name}</h3>
                                <p className="mt-1 text-sm text-ember">{member.role}</p>
                                <p className="mb-5 mt-5 text-[0.9375rem] text-muted-foreground">{member.bio}</p>
                                <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className={`${textLinkClass} mt-auto`}>
                                    LinkedIn <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                </a>
                            </article>
                        ))}
                    </div>
                </div>
            </Section>

            <Section>
                <SectionHeading eyebrow="Assessment" title="The case for governance," quiet="in four numbers." />
                <dl className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 md:mt-[4.5rem] lg:grid-cols-4">
                    {STATS.map((stat) => (
                        <div key={stat.value} className="flex flex-col border-t border-border pt-6">
                            <dd className="order-first font-serif text-5xl leading-none">{stat.value}</dd>
                            <dt className="mt-5 text-[0.9375rem]">{stat.text}</dt>
                            <dd className="mt-2 text-sm text-muted-foreground">{stat.source}</dd>
                        </div>
                    ))}
                </dl>
                <Button asChild size="pill" className="mt-14">
                    <Link to="/calculator">Calculate your own risk</Link>
                </Button>
            </Section>

            <Section tone="raised">
                <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <SectionHeading eyebrow="Compliance" title="Built for" quiet="regulated industries." />
                        <p className="mt-6 max-w-[32rem] text-muted-foreground">
                            Pre-configured policies map to the major frameworks, with a direct translation layer for the EU AI Act and the NIST
                            AI Risk Management Framework. Every generative interaction keeps its full lineage.
                        </p>
                    </div>
                    <ul className="grid grid-cols-2 self-end border-t border-border">
                        {STANDARDS.map((standard) => (
                            <li key={standard} className="border-b border-border py-4 font-serif text-xl">
                                {standard}
                            </li>
                        ))}
                    </ul>
                </div>
                <p className="mt-16 border-t border-border pt-8 text-[0.9375rem] text-muted-foreground">
                    <span className="text-foreground">Built with</span> {STACK.join(", ")}
                </p>
            </Section>

            <Section>
                <div className="grid gap-x-12 gap-y-10 md:grid-cols-3">
                    {CORPORATE.map((item) => (
                        <div key={item.title}>
                            <h3>{item.title}</h3>
                            <p className="mb-4 mt-2.5 text-[0.9375rem] text-muted-foreground">{item.text}</p>
                            <a href={mailto(item.action)} className={textLinkClass}>
                                {item.action} <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                            </a>
                        </div>
                    ))}
                </div>
            </Section>

            <ClosingCta
                title="Let's build"
                quiet="something."
                text="I built SURO to explore what principled AI governance looks like when you actually implement it. If this resonates with the work you're doing, I'd love to connect."
            >
                <Button asChild size="pill">
                    <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                        Connect on LinkedIn
                    </a>
                </Button>
            </ClosingCta>
        </PageShell>
    );
}
