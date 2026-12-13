import React from "react";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { PricingTiers } from "../components/marketing/PricingTiers";
import { ClosingCta } from "../components/marketing/ClosingCta";
import { Container } from "../components/marketing/Section";
import { Link } from "react-router-dom";
import { Faq } from "../components/marketing/landing/Faq";
import { Button } from "../components/ui/button";
import { usePageMeta } from "../hooks/usePageMeta";

export function PricingPage() {
    usePageMeta({ title: "Pricing", description: "SURO is an MVP: the demo is free and open, design partners pilot it free, and paid plans come when the gateway ships." });
    return (
        <PageShell
            closing={
                <ClosingCta
                    title="Want SURO on"
                    quiet="your own traffic?"
                    text="Tell us about your models, your data and your regulators. Design partners shape what the gateway enforces first."
                >
                    <Button asChild size="pill">
                        <Link to="/contact">Become a design partner</Link>
                    </Button>
                </ClosingCta>
            }
        >
            <PageHero
                eyebrow="Pricing"
                title="Free while it's"
                quiet="being built."
                lead="SURO is an MVP. Try the demo today, pilot the gateway with us as a design partner, and paid plans will follow once it runs on real traffic."
                image="dune-lone"
                imagePosition="center 45%"
                compact
            />
            <Container className="relative z-10 -mt-6 pb-20 md:-mt-20 md:pb-28">
                <PricingTiers />
            </Container>
            <Faq />
        </PageShell>
    );
}
