import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { PageShell } from "../components/marketing/PageShell";
import { Section, SectionHeading } from "../components/marketing/Section";
import { PricingTiers } from "../components/marketing/PricingTiers";
import { ClosingCta } from "../components/marketing/ClosingCta";
import { LINKEDIN_URL } from "../components/marketing/site";
import { Hero } from "../components/marketing/landing/Hero";
import { WhyNow } from "../components/marketing/landing/WhyNow";
import { GovernanceStack } from "../components/marketing/landing/GovernanceStack";
import { VerbMarquee } from "../components/marketing/landing/VerbMarquee";
import { Platform } from "../components/marketing/landing/Platform";
import { AuditNarrative } from "../components/marketing/landing/AuditNarrative";
import { ControlPlane } from "../components/marketing/landing/ControlPlane";
import { Comparison } from "../components/marketing/landing/Comparison";
import { Personas } from "../components/marketing/landing/Personas";
import { Faq } from "../components/marketing/landing/Faq";
import { useScrollControls } from "../components/ui/SmoothScrollProvider";
import { Button } from "../components/ui/button";

export function LandingPage() {
    const { hash, key } = useLocation();
    const { scrollTo } = useScrollControls();

    // The page is lazy loaded, so the browser's own jump to #section runs too early
    useEffect(() => {
        if (!hash) return;
        const target = document.getElementById(hash.slice(1));
        if (target) scrollTo(target);
    }, [hash, key, scrollTo]);

    return (
        <PageShell>
            <Hero />
            <WhyNow />
            <GovernanceStack />
            <Platform />
            <AuditNarrative />
            <ControlPlane />
            <VerbMarquee />
            <Comparison />
            <Personas />
            <Section id="pricing" className="md:pt-40">
                <SectionHeading eyebrow="Pricing" align="center" title="Start with a pilot." quiet="Scale to the enterprise." />
                <div className="mt-14 md:mt-[4.5rem]">
                    <PricingTiers />
                </div>
            </Section>
            <Faq />
            <ClosingCta
                title="AI doesn't stop."
                quiet="Neither does oversight."
                text="From your first policy to every model call in the company, SURO keeps watch."
            >
                <Button asChild size="pill">
                    <Link to="/dashboard">View demo</Link>
                </Button>
                <Button asChild size="pill" variant="outline" className="border-white/35 hover:bg-white/10">
                    <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                        Connect on LinkedIn
                    </a>
                </Button>
            </ClosingCta>
        </PageShell>
    );
}
