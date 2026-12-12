import React, { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { toast, Toaster } from "sonner";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Section, SectionHeading } from "../components/marketing/Section";
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "../components/marketing/site";
import { Button } from "../components/ui/button";

const COPIED_MESSAGE_MS = 2000;

const INTERESTS = [
    "AI safety and governance roles",
    "Full-stack engineering positions",
    "Research collaborations",
    "Open source contributions",
    "Hackathons and competitions",
    "Interesting problems to solve",
];

const PROFILES = [
    { href: LINKEDIN_URL, title: "LinkedIn", text: "The best place to connect. See what I'm working on and building.", action: "Connect" },
    { href: GITHUB_URL, title: "GitHub", text: "The source code behind SURO and my other projects.", action: "View source" },
];

const rowClass = "flex flex-col gap-5 border-b border-border py-8 sm:flex-row sm:items-center sm:justify-between";

export function ContactPage() {
    const [copied, setCopied] = useState(false);

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(CONTACT_EMAIL);
            setCopied(true);
            setTimeout(() => setCopied(false), COPIED_MESSAGE_MS);
        } catch {
            toast.error(`Couldn't copy. The address is ${CONTACT_EMAIL}`);
        }
    };

    return (
        <PageShell>
            <PageHero
                eyebrow="Open to collaborate"
                title="Let's build"
                quiet="together."
                lead="I'm Suhayb, a builder focused on AI governance, safety and infrastructure. SURO is my exploration of what responsible AI adoption looks like in practice."
                image="/images/redesign/hero-dusk-horizon.jpg"
                imagePosition="center 62%"
            >
                <Button asChild size="pill">
                    <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                        Connect on LinkedIn
                    </a>
                </Button>
            </PageHero>

            <Section>
                <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-20">
                    <div>
                        <SectionHeading title="Reach out." quiet="I read every message." />
                        <p className="mt-6 text-muted-foreground">
                            If you're working on something in this space, researching AI governance, or just want to talk, get in touch.
                        </p>
                    </div>
                    <div className="border-t border-border">
                        <div className="border-b border-border pb-10 pt-8">
                            <h3 className="text-sm font-medium text-muted-foreground">Email</h3>
                            <a
                                href={`mailto:${CONTACT_EMAIL}`}
                                className="mt-3 inline-block break-all font-serif text-[clamp(1.75rem,3.4vw,2.75rem)] leading-tight transition-colors hover:text-ember-soft"
                            >
                                {CONTACT_EMAIL}
                            </a>
                            <div className="mt-6 flex flex-wrap gap-3">
                                <Button asChild size="pill">
                                    <a href={`mailto:${CONTACT_EMAIL}`}>Write an email</a>
                                </Button>
                                <Button variant="ghost" size="pill" onClick={copyEmail} className="glass hover:bg-white/10">
                                    {copied ? <Check strokeWidth={1.5} /> : <Copy strokeWidth={1.5} />}
                                    {copied ? "Copied" : "Copy address"}
                                </Button>
                            </div>
                        </div>
                        {PROFILES.map((profile) => (
                            <div key={profile.title} className={rowClass}>
                                <div>
                                    <h3>{profile.title}</h3>
                                    <p className="mt-1.5 text-muted-foreground">{profile.text}</p>
                                </div>
                                <Button asChild variant="ghost" size="pill" className="glass self-start hover:bg-white/10 sm:self-auto">
                                    <a href={profile.href} target="_blank" rel="noopener noreferrer">
                                        {profile.action} <ArrowUpRight strokeWidth={1.5} />
                                    </a>
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </Section>

            <Section tone="raised">
                <SectionHeading eyebrow="What I'm interested in" title="Roles, research" quiet="and good problems." />
                <ul className="mt-12 grid gap-x-12 sm:grid-cols-2">
                    {INTERESTS.map((interest) => (
                        <li key={interest} className="border-t border-border py-5 text-[1.0625rem]">
                            {interest}
                        </li>
                    ))}
                </ul>
            </Section>
            <Toaster theme="dark" position="bottom-right" />
        </PageShell>
    );
}
