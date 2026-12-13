import React, { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { toast, Toaster } from "sonner";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Section, SectionHeading } from "../components/marketing/Section";
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from "../components/marketing/site";
import { Button } from "../components/ui/button";
import { ContactForm } from "../components/marketing/contact/ContactForm";
import { usePageMeta } from "../hooks/usePageMeta";
import { photo } from "../lib/photos";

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
    { href: LINKEDIN_URL, title: "LinkedIn", text: "what I'm building" },
    { href: GITHUB_URL, title: "GitHub", text: "the source code" },
];

export function ContactPage() {
    usePageMeta({ title: "Contact", description: "Book a SURO pilot walkthrough or send a question. Replies within two working days." });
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
                image="hero-dusk-horizon"
                imagePosition="center 62%"
            >
                <Button asChild size="pill">
                    <a href="#book">Book a walkthrough</a>
                </Button>
                <Button asChild size="pill" variant="ghost" className="glass hover:bg-white/10">
                    <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                        Connect on LinkedIn
                    </a>
                </Button>
            </PageHero>

            <Section
                id="book"
                backdrop={
                    <>
                        <img
                            {...photo("dune-arch")}
                            alt=""
                            data-parallax
                            className="absolute inset-0 h-full w-full object-cover object-[50%_55%] opacity-60"
                        />
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-background via-background/30 to-background" />
                    </>
                }
            >
                <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:items-start lg:gap-20">
                    <div>
                        <SectionHeading eyebrow="Get in touch" title="See SURO on your use case." quiet="Or just ask." />
                        <p className="mt-6 max-w-[28rem] text-[#d3dae3]">
                            A walkthrough is 30 minutes on a call: the live demo, then your models, teams and regulations. SURO is an MVP, so your
                            feedback shapes what gets built next.
                        </p>
                        <ul className="mt-10 border-t border-white/[0.14]">
                            <li className="flex items-center justify-between gap-4 border-b border-white/[0.14] py-4">
                                <a href={`mailto:${CONTACT_EMAIL}`} className="min-w-0 truncate transition-colors hover:text-ember-soft">
                                    {CONTACT_EMAIL}
                                </a>
                                <button
                                    type="button"
                                    onClick={copyEmail}
                                    className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm text-[#d3dae3] transition-colors hover:bg-white/10"
                                >
                                    {copied ? <Check className="size-4" strokeWidth={1.5} /> : <Copy className="size-4" strokeWidth={1.5} />}
                                    {copied ? "Copied" : "Copy"}
                                </button>
                            </li>
                            {PROFILES.map((profile) => (
                                <li key={profile.title} className="border-b border-white/[0.14]">
                                    <a
                                        href={profile.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between gap-4 py-4 transition-colors hover:text-ember-soft"
                                    >
                                        <span>
                                            {profile.title} <span className="text-muted-foreground">· {profile.text}</span>
                                        </span>
                                        <ArrowUpRight className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <ContactForm />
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
