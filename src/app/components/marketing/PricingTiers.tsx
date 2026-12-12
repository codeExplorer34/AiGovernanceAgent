import React from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { mailto, PRICING_TIERS, type PricingTier } from "./site";

function TierCard({ tier }: { tier: PricingTier }) {
    return (
        <article className={cn("glass flex flex-col rounded-[1.5rem] p-7 md:p-9", tier.highlight && "glass-hot")}>
            <div className="flex items-center justify-between gap-4">
                <h3 className="font-sans text-lg font-medium tracking-normal">{tier.name}</h3>
                {tier.highlight && (
                    <span className="rounded-full border border-ember-soft/60 px-3 py-1 text-[0.6875rem] uppercase tracking-[0.08em] text-ember-soft">
                        Full platform
                    </span>
                )}
            </div>
            <p className="mt-8 flex items-baseline gap-2">
                <span className="font-serif text-[3.25rem] leading-none tracking-tight tabular-nums">{tier.price}</span>
                {tier.period && <span className="text-sm text-muted-foreground">{tier.period}</span>}
            </p>
            <p className="mt-4 text-[0.9375rem] text-muted-foreground md:min-h-12">{tier.description}</p>
            <ul className="mb-9 mt-8 flex-1 text-sm">
                {tier.features.map((feature) => (
                    <li key={feature} className="border-t border-white/[0.08] py-3 text-[#dfe5ec] last:border-b">
                        {feature}
                    </li>
                ))}
            </ul>
            <Button
                asChild
                size="pill"
                variant={tier.highlight ? "default" : "ghost"}
                className={cn("w-full", !tier.highlight && "glass hover:bg-white/10")}
            >
                <a href={mailto(`SURO ${tier.name} plan`)}>{tier.cta}</a>
            </Button>
        </article>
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
