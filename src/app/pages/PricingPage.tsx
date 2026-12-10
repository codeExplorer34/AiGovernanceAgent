import React from "react";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { PricingTiers } from "../components/marketing/PricingTiers";
import { ClosingCta } from "../components/marketing/ClosingCta";
import { Section } from "../components/marketing/Section";
import { mailto } from "../components/marketing/site";
import { Faq } from "../components/marketing/landing/Faq";
import { Button } from "../components/ui/button";

export function PricingPage() {
    return (
        <PageShell>
            <PageHero
                eyebrow="Pricing"
                title="Simple architecture,"
                quiet="enterprise scale."
                lead="Choose the level of enforcement that fits your organization's risk appetite and regulatory landscape."
            />
            <Section className="pt-4 md:pt-6">
                <PricingTiers />
            </Section>
            <Faq />
            <ClosingCta
                title="Need a custom"
                quiet="deployment architecture?"
                text="Tell me about your cloud, your regions and your regulators, and we can work out what fits."
            >
                <Button asChild size="pill">
                    <a href={mailto("Custom deployment request")}>Discuss requirements</a>
                </Button>
            </ClosingCta>
        </PageShell>
    );
}
