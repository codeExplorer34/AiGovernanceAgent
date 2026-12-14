import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { ClosingCta } from "../components/marketing/ClosingCta";
import { ProblemStatements } from "../components/marketing/about/ProblemStatements";
import { PromptJourney } from "../components/marketing/about/PromptJourney";
import { Section, SectionHeading } from "../components/marketing/Section";
import { LINKEDIN_URL } from "../components/marketing/site";
import { cn } from "../lib/utils";
import { Button } from "../components/ui/button";
import { usePageMeta } from "../hooks/usePageMeta";

type Status = "Working today" | "Building next" | "Later";

const STATUS_TONE: Record<Status, string> = {
    "Working today": "bg-dusk/15 text-[#a9c4e8]",
    "Building next": "bg-ember/15 text-ember-soft",
    Later: "bg-white/[0.06] text-muted-foreground",
};

const CAPABILITIES: readonly { title: string; text: string; status: Status }[] = [
    { title: "Governance console", text: "Overview, AI activity, policies, Shadow AI, AI vendors and audit log, on sample data.", status: "Working today" },
    { title: "Shadow MCP inventory", text: "MCP servers found on laptops and in repos, with an approval chain and MDM lock state, on sample data.", status: "Working today" },
    { title: "Vendor proof", text: "Each AI vendor scored on Minimise, Mediate, Contain and Verify, with simulated canary probes and deletion tracking.", status: "Working today" },
    { title: "Audit narratives", text: "A plain-language reason for every allowed, flagged or blocked request.", status: "Working today" },
    { title: "Policy Playground", text: "Type a prompt and see the sample policies allow, redact, flag or block it.", status: "Working today" },
    { title: "Governance gateway", text: "Sits between your apps and model vendors and enforces policy on real traffic.", status: "Building next" },
    { title: "Policy as code", text: "Policies written in YAML, versioned, and stored with a tamper-evident audit trail.", status: "Building next" },
    { title: "MCP gateway and scanner", text: "An allowlist in front of MCP servers, and a CLI that scans endpoints and repos for MCP configs.", status: "Building next" },
    { title: "Real canary probes", text: "Seed fake records in vendor traffic and probe vendor models for them, so a no-training clause can be checked.", status: "Building next" },
    { title: "Integrations", text: "Report exports, SIEM and Slack alerts, role-based access.", status: "Later" },
];

const MILESTONES: readonly { stage: string; title: string; text: string }[] = [
    {
        stage: "Now",
        title: "The MVP",
        text: "A working governance console, Policy Playground and risk calculator. Every number you see comes from sample data.",
    },
    {
        stage: "Next",
        title: "The gateway",
        text: "A Python and FastAPI gateway that applies YAML policies to live model calls and stores each decision with its narrative.",
    },
    {
        stage: "Later",
        title: "Pilots and integrations",
        text: "First design-partner pilots, report exports, SIEM and Slack integrations, and role-based access.",
    },
];

const MVP_FACTS = [
    { value: "7", text: "Views in the governance console, from Overview to Settings." },
    { value: "3", text: "Outcomes for every request: allowed, flagged or blocked, each with a reason." },
    { value: "5", text: "Frameworks the sample policies map to: GDPR, SOX, HIPAA, GLBA and internal IP." },
    { value: "0", text: "Real customer data. The demo runs entirely on sample requests." },
];

const PRINCIPLES = [
    { value: "100%", label: "Of decisions come with a written reason" },
    { value: "<30s", label: "Design target to answer a regulator's why" },
];

const TEAM = [
    {
        name: "Suhayb Muzammil Shaik",
        role: "Co-founder",
        bio: "Focused on aligning machine intent with human values. Previously Lead Architect in mission-critical autonomous systems at Scale AI.",
        linkedin: LINKEDIN_URL,
    },
    {
        name: "Rohan Rao",
        role: "Co-founder",
        bio: "Specialist in distributed governance and high-performance interceptors, leading the design of the SURO gateway.",
        linkedin: "https://www.linkedin.com/in/rohanrao2/",
    },
];

const MAPPED = ["GDPR", "SOX", "HIPAA", "GLBA", "Internal IP"];
const ROADMAP_FRAMEWORKS = ["EU AI Act", "NIST AI RMF", "ISO 42001"];

const CORPORATE = [
    {
        title: "Design partners",
        text: "We're looking for a few teams to shape the gateway and pilot it on real traffic.",
        action: "Become a design partner",
        to: "/contact",
    },
    {
        title: "Feedback",
        text: "Spotted something wrong in the demo, or a policy you'd want? Tell us.",
        action: "Send feedback",
        to: "/contact",
    },
    {
        title: "Build with us",
        text: "SURO is a two-person team. If governance is your kind of problem, say hello.",
        action: "Get in touch",
        to: "/contact",
    },
];

const textLinkClass =
    "inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ember transition-colors hover:text-ember-soft";

export function AboutPage() {
    usePageMeta({ title: "About", description: "Why SURO exists, where the MVP stands today, and who is building it." });
    return (
        <PageShell
            closing={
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
            }
        >
            <PageHero
                eyebrow="About SURO"
                title="AI governance,"
                quiet="built in the open."
                lead="SURO is an MVP. The governance console, Policy Playground and risk calculator work today on sample data. The gateway that enforces policy on real model traffic is what we're building next."
                image="dune-pair"
                imagePosition="center 62%"
            >
                <Button asChild size="pill">
                    <Link to="/dashboard">Explore the live demo</Link>
                </Button>
                <Button asChild size="pill" variant="ghost" className="glass hover:bg-white/10">
                    <Link to="/contact">Book a walkthrough</Link>
                </Button>
            </PageHero>

            <ProblemStatements />

            <Section tone="raised">
                <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <SectionHeading
                            eyebrow="What exists today"
                            title="Infrastructure secures the gate."
                            quiet="SURO governs the behavior."
                        />
                        <p className="mt-6 max-w-[32rem] text-[1.0625rem] text-muted-foreground">
                            Here is exactly what works in the MVP, and what is still being built. No feature on this site is claimed as live
                            unless you can try it.
                        </p>
                    </div>
                    <dl className="border-t border-border">
                        {CAPABILITIES.map((capability) => (
                            <div
                                key={capability.title}
                                className="grid gap-x-6 gap-y-1.5 border-b border-border py-5 sm:grid-cols-[11rem_1fr_auto] sm:items-baseline"
                            >
                                <dt className="font-medium">{capability.title}</dt>
                                <dd className="text-[0.9375rem] text-muted-foreground">{capability.text}</dd>
                                <dd className="sm:order-none">
                                    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs ${STATUS_TONE[capability.status]}`}>
                                        {capability.status}
                                    </span>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </Section>

            <PromptJourney />

            <Section tone="raised">
                <SectionHeading eyebrow="Roadmap" title="Where SURO is," quiet="and where it's going." />
                <ol className="mt-14 border-t border-border">
                    {MILESTONES.map((milestone) => (
                        <li
                            key={milestone.stage}
                            className="grid gap-x-10 gap-y-2 border-b border-border py-7 md:grid-cols-[7rem_16rem_1fr] md:items-baseline"
                        >
                            <span className="font-serif text-2xl text-ember">{milestone.stage}</span>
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
                    <dl className="grid grid-cols-2 border-y border-white/[0.12]">
                        {PRINCIPLES.map((principle) => (
                            <div
                                key={principle.label}
                                className="flex flex-col-reverse justify-end gap-4 py-10 first:border-r first:border-white/[0.12] first:pr-6 last:pl-6 md:first:pr-10 md:last:pl-10"
                            >
                                <dt className="text-[0.9375rem] text-muted-foreground">{principle.label}</dt>
                                <dd className="font-serif text-[clamp(3.5rem,7vw,6rem)] leading-none tracking-tight">{principle.value}</dd>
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
                            Two co-founders building SURO in the open, from the first policy to the first pilot.
                        </p>
                    </div>
                    <div className="grid gap-x-12 md:grid-cols-2">
                        {TEAM.map((member) => (
                            <article key={member.name} className="flex flex-col border-t border-white/[0.12] pt-8 pb-10 md:pb-0">
                                <p className="font-mono text-xs uppercase tracking-[0.08em] text-ember">{member.role}</p>
                                <h3 className="mt-4 text-[clamp(1.75rem,2.6vw,2.25rem)] leading-tight">{member.name}</h3>
                                <p className="mb-5 mt-4 text-[0.9375rem] text-muted-foreground">{member.bio}</p>
                                <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className={`${textLinkClass} mt-auto`}>
                                    LinkedIn <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                                </a>
                            </article>
                        ))}
                    </div>
                </div>
            </Section>

            <Section>
                <SectionHeading eyebrow="The MVP" title="What you can try today," quiet="in four numbers." />
                <dl className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 md:mt-[4.5rem] lg:grid-cols-4">
                    {MVP_FACTS.map((fact) => (
                        <div key={fact.text} className="flex flex-col border-t border-border pt-6">
                            <dd className="order-first font-serif text-5xl leading-none">{fact.value}</dd>
                            <dt className="mt-5 text-[0.9375rem]">{fact.text}</dt>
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
                        <SectionHeading eyebrow="Compliance" title="Designed for" quiet="regulated industries." />
                        <p className="mt-6 max-w-[32rem] text-muted-foreground">
                            The sample policies map each decision to the regulation behind it. SURO is not certified against any of these
                            frameworks; the mappings show how a decision would be explained to an auditor.
                        </p>
                    </div>
                    <div className="self-end">
                        <FrameworkList label="Mapped in the sample policies" items={MAPPED} />
                        <FrameworkList label="On the roadmap" items={ROADMAP_FRAMEWORKS} muted className="mt-8" />
                    </div>
                </div>
                <p className="mt-16 border-t border-border pt-8 text-[0.9375rem] text-muted-foreground">
                    <span className="text-foreground">Built with</span> React, TypeScript, Vite, Tailwind and GSAP. The gateway is planned in
                    Python and FastAPI.
                </p>
            </Section>

            <Section>
                <div className="grid gap-x-12 gap-y-10 md:grid-cols-3">
                    {CORPORATE.map((item) => (
                        <div key={item.title}>
                            <h3>{item.title}</h3>
                            <p className="mb-4 mt-2.5 text-[0.9375rem] text-muted-foreground">{item.text}</p>
                            <Link to={item.to} className={textLinkClass}>
                                {item.action} <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                            </Link>
                        </div>
                    ))}
                </div>
            </Section>

        </PageShell>
    );
}

interface FrameworkListProps {
    label: string;
    items: readonly string[];
    muted?: boolean;
    className?: string;
}

function FrameworkList({ label, items, muted = false, className }: FrameworkListProps) {
    return (
        <div className={className}>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-subtle">{label}</p>
            <ul className="mt-3 grid grid-cols-2 border-t border-border">
                {items.map((item) => (
                    <li key={item} className={cn("border-b border-border py-4 font-serif text-xl", muted && "text-muted-foreground")}>
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}
