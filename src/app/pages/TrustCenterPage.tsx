import React from "react";
import { ArrowRight, Download } from "lucide-react";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Section, SectionHeading } from "../components/marketing/Section";
import { CONTACT_EMAIL, mailto } from "../components/marketing/site";
import { usePageMeta } from "../hooks/usePageMeta";

/** What the MVP actually does with data today. Each line is checkable in the code or the demo. */
const FACTS = [
    {
        title: "Sample data only",
        text: "Every request, team, person and AI tool in the demo is sample data written for it. SURO holds no customer data, because it has no customers' traffic yet.",
        specs: ["No customer data", "No sign-up", "No accounts"],
    },
    {
        title: "It runs in your browser",
        text: "The governance console, Policy Playground and risk calculator run entirely in your browser. There is no SURO backend, so nothing you type into them is sent anywhere.",
        specs: ["No backend", "Nothing uploaded", "Resets on reload", "Canary probes simulated"],
    },
    {
        title: "An audit log that shows edits",
        text: "Each audit entry stores the hash of the entry before it, and the Audit log view recomputes the chain, so an edited or removed entry breaks it. The demo uses a lightweight hash to show the idea; it is not a cryptographic guarantee.",
        specs: ["Hash-chained entries", "Chain check in the demo", "CSV export"],
    },
    {
        title: "Contact through your own email",
        text: "The contact form writes an email in your own mail app for you to check and send. No form service receives or stores what you write.",
        specs: ["No form backend", "You press send"],
    },
];

/** How the gateway is designed to treat customer data. Commitments for what's being built, not controls in place today. */
const GATEWAY_COMMITMENTS = [
    { title: "Minimise", text: "Personal data is redacted or tokenised before a prompt leaves, and the token vault stays with you." },
    { title: "Mediate", text: "Traffic goes only to vendor endpoints that don't train on it, and every call is logged with its reason." },
    { title: "Contain", text: "Encryption keys you hold, so revoking a key makes logs and backups unreadable too." },
    { title: "Verify", text: "Canary records in vendor traffic, probed on a schedule, so a no-training promise can be checked." },
];

const THIRD_PARTIES = [
    { name: "Vercel", role: "Hosts this site and counts page views with Vercel Web Analytics.", data: "Page visits, no form or demo input" },
    { name: "Your email provider", role: "Only if you choose to send the email the contact form writes.", data: "The message you send" },
];

const STATUS = [
    { item: "SOC 2", state: "Not started", note: "Comes after the gateway handles real data." },
    { item: "ISO 27001", state: "Not started", note: "Same: there is no production system to certify yet." },
    { item: "Penetration test", state: "Not yet", note: "Planned before any design partner sends real traffic." },
    { item: "Data processing agreement", state: "Not needed yet", note: "SURO processes no customer data today." },
];

export function TrustCenterPage() {
    usePageMeta({ title: "Trust Center", description: "What SURO does with data today, who else is involved, its certification status, and how to report a security issue." });
    return (
        <PageShell>
            <PageHero
                eyebrow="Trust & security"
                title="What we do with data,"
                quiet="stated plainly."
                lead="SURO is an MVP that runs on sample data. Here is exactly what that means for security today, what isn't in place yet, and how to report a problem."
                image="dusk-valley-card"
                imagePosition="center 45%"
            />

            <Section>
                <SectionHeading eyebrow="Today" title="Four facts about the MVP." quiet="Each one you can check in the demo." />
                <ol className="mt-14 border-b border-white/[0.12] md:mt-[4.5rem]">
                    {FACTS.map(({ title, text, specs }, index) => (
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
                                        <li key={spec} className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs text-[#dfe5ec]">
                                            {spec}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </li>
                    ))}
                </ol>
            </Section>

            <Section>
                <SectionHeading eyebrow="When the gateway ships" title="How it will treat your data." quiet="Design commitments, not controls in place yet." />
                <ol className="mt-12 grid gap-x-10 gap-y-8 border-t border-white/[0.14] pt-8 sm:grid-cols-2 lg:grid-cols-4">
                    {GATEWAY_COMMITMENTS.map((item, index) => (
                        <li key={item.title}>
                            <p className="font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</p>
                            <h3 className="mt-1.5 text-[1.375rem]">{item.title}</h3>
                            <p className="mt-2 text-[0.9375rem] text-muted-foreground">{item.text}</p>
                        </li>
                    ))}
                </ol>
            </Section>

            <Section tone="raised">
                <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <SectionHeading eyebrow="Third parties" title="Who else is involved." quiet="Two, and only for this site." />
                        <ul className="mt-10 border-t border-border">
                            {THIRD_PARTIES.map((party) => (
                                <li key={party.name} className="border-b border-border py-5">
                                    <p className="font-serif text-2xl">{party.name}</p>
                                    <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">{party.role}</p>
                                    <p className="mt-1 font-mono text-xs text-[#c3cbd6]">{party.data}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <SectionHeading eyebrow="Status" title="Certifications." quiet="None yet, and why." />
                        <dl className="mt-10 border-t border-border">
                            {STATUS.map((row) => (
                                <div key={row.item} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-border py-5">
                                    <dt className="text-[1.0625rem]">{row.item}</dt>
                                    <dd className="text-right font-mono text-xs uppercase tracking-[0.08em] text-ember-soft">{row.state}</dd>
                                    <dd className="col-span-2 text-[0.9375rem] text-muted-foreground">{row.note}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </Section>

            <Section>
                <SectionHeading eyebrow="Documents" title="Report an issue," quiet="or take the details with you." />
                <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-3">
                    <div>
                        <h3>Responsible disclosure</h3>
                        <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">
                            Found a security problem in the site or the demo? Email {CONTACT_EMAIL}. We'll reply as soon as we can.
                        </p>
                        <a href={mailto("Security report")} className="mt-5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ember transition-colors hover:text-ember-soft">
                            Report a security issue <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                        </a>
                    </div>
                    <div>
                        <h3>Security overview</h3>
                        <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">This page as a short document: the MVP's data handling, third parties and status.</p>
                        <a
                            href="/suro-security-overview.md"
                            download
                            className="mt-5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ember transition-colors hover:text-ember-soft"
                        >
                            Download (Markdown) <Download className="size-4" strokeWidth={1.5} aria-hidden="true" />
                        </a>
                    </div>
                    <div>
                        <h3>security.txt</h3>
                        <p className="mt-2.5 text-[0.9375rem] text-muted-foreground">The standard file security researchers look for, with the contact above.</p>
                        <a
                            href="/.well-known/security.txt"
                            className="mt-5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-ember transition-colors hover:text-ember-soft"
                        >
                            View security.txt <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </Section>
        </PageShell>
    );
}
