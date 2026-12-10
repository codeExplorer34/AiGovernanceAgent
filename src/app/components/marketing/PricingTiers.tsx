import React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { mailto, PRICING_TIERS, type PricingTier } from "./site";

function TierCard({ tier }: { tier: PricingTier }) {
    return (
        <div
            className={cn(
                "flex flex-col rounded-[1.25rem] border border-border p-7 md:p-9",
                tier.highlight ? "bg-dusk-deep" : "bg-card"
            )}
        >
            <div className="flex items-center justify-between">
                <h3 className="font-sans text-lg font-medium tracking-normal">{tier.name}</h3>
                {tier.highlight && (
                    <span className="rounded-full bg-ember px-2.5 py-1 text-xs font-medium text-background">Full platform</span>
                )}
            </div>
            <p className="mt-5 flex items-baseline gap-2">
                <span className="font-serif text-[2.75rem] leading-none tabular-nums">{tier.price}</span>
                {tier.period && <span className="text-sm text-muted-foreground">{tier.period}</span>}
            </p>
            <p className="mt-3 text-sm text-muted-foreground md:min-h-12">{tier.description}</p>
            <Button asChild size="pill" variant={tier.highlight ? "default" : "outline"} className="my-7">
                <a href={mailto(`SURO ${tier.name} plan`)}>{tier.cta}</a>
            </Button>
            <ul className="flex flex-col gap-3 text-sm">
                {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 size-4 shrink-0 text-ember" strokeWidth={1.75} aria-hidden="true" />
                        {feature}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function PricingTiers() {
    return (
        <div className="grid gap-5 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
                <TierCard key={tier.name} tier={tier} />
            ))}
        </div>
    );
}
