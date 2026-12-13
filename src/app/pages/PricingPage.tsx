import React from "react";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { PricingTiers } from "../components/marketing/PricingTiers";
import { ClosingCta } from "../components/marketing/ClosingCta";
import { Container } from "../components/marketing/Section";
import { mailto } from "../components/marketing/site";
import { Faq } from "../components/marketing/landing/Faq";
import { Button } from "../components/ui/button";
import { usePageMeta } from "../hooks/usePageMeta";

export function PricingPage() {
    usePageMeta({ title: "Pricing", description: "Simple pricing for AI governance, from a free pilot to dedicated, in-region deployments." });
    return (
        <PageShell
            closing={
                <ClosingCta
                    title="Need a custom"
                    quiet="deployment architecture?"
                    text="Tell me about your cloud, your regions and your regulators, and we can work out what fits."
                >
                    <Button asChild size="pill">
                        <a href={mailto("Custom deployment request")}>Discuss requirements</a>
                    </Button>
                </ClosingCta>
            }
        >
            <PageHero
                eyebrow="Pricing"
                title="Simple architecture,"
                quiet="enterprise scale."
                lead="Choose the level of enforcement that fits your organization's risk appetite and regulatory landscape."
                image="/images/redesign/dune-lone.jpg"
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
