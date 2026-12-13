import React from "react";
import { Link } from "react-router-dom";
import { Check, Minus } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { ACCESS_PLANS, ACCESS_ROWS, type AccessCell, type AccessPlan } from "./site";

function Cell({ value }: { value: AccessCell }) {
    if (value === true) {
        return (
            <>
                <Check className="size-4 text-dusk" aria-hidden="true" />
                <span className="sr-only">Included</span>
            </>
        );
    }
    if (value === false) {
        return (
            <>
                <Minus className="size-4 text-white/30" aria-hidden="true" />
                <span className="sr-only">Not included</span>
            </>
        );
    }
    return <span className="text-[0.8125rem] text-[#c3cbd6]">{value}</span>;
}

function PlanHead({ plan }: { plan: AccessPlan }) {
    return (
        <div className="flex h-full flex-col">
            <p className={cn("text-sm font-medium", plan.highlight ? "text-ember-soft" : "text-foreground")}>{plan.name}</p>
            <p className="mt-3 font-serif text-[2.5rem] leading-none tracking-tight">{plan.price}</p>
            <p className="mt-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-muted-foreground">{plan.note}</p>
            <p className="mt-4 flex-1 text-[0.875rem] leading-snug text-muted-foreground">{plan.description}</p>
            <Button asChild size="pill" variant={plan.highlight ? "default" : "ghost"} className={cn("mt-6 w-full", !plan.highlight && "glass hover:bg-white/10")}>
                <Link to={plan.cta.to}>{plan.cta.label}</Link>
            </Button>
        </div>
    );
}

/** Wide screens: plans as columns, features as ruled rows, the design-partner column lit in ember */
function ComparisonTable() {
    return (
        <table className="w-full border-separate border-spacing-0 text-left md:table">
            <caption className="sr-only">What each way of using SURO includes</caption>
            <colgroup>
                <col className="w-[31%]" />
                {ACCESS_PLANS.map((plan) => (
                    <col key={plan.id} className="w-[23%]" />
                ))}
            </colgroup>
            <thead>
                <tr>
                    <td className="align-bottom pb-8 pr-8">
                        <p className="max-w-[16rem] text-[0.9375rem] text-muted-foreground">
                            SURO is an MVP. Nothing here is sold yet, so nothing has a price yet.
                        </p>
                    </td>
                    {ACCESS_PLANS.map((plan) => (
                        <th
                            key={plan.id}
                            scope="col"
                            className={cn("px-6 pb-8 pt-7 align-top font-normal", plan.highlight && "rounded-t-[1.5rem] bg-ember/[0.09] shadow-[inset_0_1px_0_rgba(242,170,120,0.45)]")}
                        >
                            <PlanHead plan={plan} />
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {ACCESS_ROWS.map((row, index) => (
                    <tr key={row.feature}>
                        <th scope="row" className="border-t border-white/[0.1] py-4 pr-8 align-top font-normal">
                            <span className="block text-[0.9375rem] text-foreground">{row.feature}</span>
                            <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">{row.detail}</span>
                        </th>
                        {ACCESS_PLANS.map((plan) => (
                            <td
                                key={plan.id}
                                className={cn(
                                    "border-t border-white/[0.1] px-6 py-4 align-top",
                                    plan.highlight && "bg-ember/[0.09]",
                                    plan.highlight && index === ACCESS_ROWS.length - 1 && "rounded-b-[1.5rem]"
                                )}
                            >
                                <Cell value={row.cells[plan.id]} />
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

/** Phones: one ruled list per plan, so nothing scrolls sideways */
function PlanLists() {
    return (
        <div className="grid gap-5 md:hidden">
            {ACCESS_PLANS.map((plan) => (
                <section key={plan.id} aria-label={plan.name} className={cn("rounded-[1.5rem] p-6", plan.highlight ? "bg-ember/[0.09] shadow-[inset_0_1px_0_rgba(242,170,120,0.45)]" : "glass")}>
                    <PlanHead plan={plan} />
                    <ul className="mt-6">
                        {ACCESS_ROWS.map((row) => (
                            <li key={row.feature} className="flex items-start justify-between gap-4 border-t border-white/[0.1] py-3 text-[0.875rem]">
                                <span className="text-[#dfe5ec]">{row.feature}</span>
                                <span className="flex shrink-0 justify-end text-right">
                                    <Cell value={row.cells[plan.id]} />
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}

export function PricingTiers() {
    return (
        <>
            <div className="glass hidden rounded-[1.75rem] p-8 md:block lg:p-10">
                <ComparisonTable />
            </div>
            <PlanLists />
        </>
    );
}
