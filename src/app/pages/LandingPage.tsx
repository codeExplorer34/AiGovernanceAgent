import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { PageShell } from "../components/marketing/PageShell";
import { Section, SectionHeading } from "../components/marketing/Section";
import { PricingTiers } from "../components/marketing/PricingTiers";
import { ClosingCta } from "../components/marketing/ClosingCta";
import { LINKEDIN_URL } from "../components/marketing/site";
import { Hero } from "../components/marketing/landing/Hero";
import { WhyNow } from "../components/marketing/landing/WhyNow";
import { LiveDashboard } from "../components/marketing/landing/LiveDashboard";
import { OneRequest } from "../components/marketing/landing/OneRequest";
import { Platform } from "../components/marketing/landing/Platform";
import { AuditNarrative } from "../components/marketing/landing/AuditNarrative";
import { ControlPlane } from "../components/marketing/landing/ControlPlane";
import { Comparison } from "../components/marketing/landing/Comparison";
import { VendorProof } from "../components/marketing/landing/VendorProof";
import { Personas } from "../components/marketing/landing/Personas";
import { Faq } from "../components/marketing/landing/Faq";
import { useScrollControls } from "../components/ui/SmoothScrollProvider";
import { Button } from "../components/ui/button";
import { usePageMeta } from "../hooks/usePageMeta";
import { Magnetic } from "../components/ui/Magnetic";
import { photo } from "../lib/photos";

export function LandingPage() {
    usePageMeta({ description: "SURO watches every model call, enforces policy as code, and writes the audit narrative your regulator will ask for." });
    const { hash, key } = useLocation();
    const { scrollTo } = useScrollControls();

    // The page is lazy loaded, so the browser's own jump to #section runs too early
    useEffect(() => {
        if (!hash) return;
        const target = document.getElementById(hash.slice(1));
        if (target) scrollTo(target);
    }, [hash, key, scrollTo]);

    return (
        <PageShell
            closing={
                <ClosingCta
                    title="AI doesn't stop."
                    quiet="Neither does oversight."
                    text="From your first policy to every model call in the company, SURO keeps watch."
                >
                    <Magnetic>
                        <Button asChild size="pill">
                            <Link to="/dashboard">Explore the live demo</Link>
                        </Button>
                    </Magnetic>
                    <Button asChild size="pill" variant="outline" className="border-white/30 bg-background/30 backdrop-blur-sm">
                        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                            Connect on LinkedIn
                        </a>
                    </Button>
                </ClosingCta>
            }
        >
            <Hero />
            <WhyNow />
            <OneRequest />
            <LiveDashboard />
            <Platform />
            <AuditNarrative />
            <ControlPlane />
            <VendorProof />
            <Comparison />
            <Personas />
            <Section
                id="pricing"
                className="md:py-40"
                backdrop={
                    <>
                        <img
                            {...photo("dune-lone")}
                            alt=""
                            loading="lazy"
                            data-parallax
                            className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-[linear-gradient(180deg,var(--background)_0%,rgb(10_13_19/0.35)_22%,rgb(10_13_19/0.45)_78%,var(--background)_100%)]"
                        />
                    </>
                }
            >
                <SectionHeading eyebrow="Pricing" align="center" title="Start with a pilot." quiet="Scale to the enterprise." />
                <div className="mt-14 md:mt-[4.5rem]">
                    <PricingTiers />
                </div>
            </Section>
            <Faq />
        </PageShell>
    );
}
