import React, { useId, useState } from "react";
import { cn } from "../lib/utils";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Container } from "../components/marketing/Section";
import { mailto } from "../components/marketing/site";
import { Button } from "../components/ui/button";
import { Slider } from "../components/ui/slider";

const INDUSTRIES = [
    { name: "Financial services", riskFactor: 2.8, baseFine: 1200000 },
    { name: "Healthcare", riskFactor: 3.2, baseFine: 1500000 },
    { name: "Tech & SaaS", riskFactor: 1.5, baseFine: 450000 },
    { name: "Manufacturing", riskFactor: 1.1, baseFine: 250000 },
    { name: "Government", riskFactor: 2.5, baseFine: 800000 },
];

const DEFAULT_INDUSTRY = 2;
/** Share of the exposure the model assumes policy enforcement removes */
const RISK_REDUCTION = 0.94;
const LEAK_RATE = 0.005;
const MAX_SCORED_RISK = 5000000;

interface ExposureInput {
    employees: number;
    industryIndex: number;
    aiAdoption: number;
}

function estimateExposure({ employees, industryIndex, aiAdoption }: ExposureInput) {
    const industry = INDUSTRIES[industryIndex];
    const adoption = aiAdoption / 100;
    const totalRisk = Math.round(industry.baseFine * industry.riskFactor * (employees / 100) * adoption);

    return {
        totalRisk,
        leakProbability: Number((employees * adoption * LEAK_RATE).toFixed(2)),
        mitigated: Math.round(totalRisk * RISK_REDUCTION),
        score: Math.min(100, Math.round((totalRisk / MAX_SCORED_RISK) * 100)),
    };
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

interface RangeFieldProps {
    label: string;
    display: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (value: number) => void;
}

function RangeField({ label, display, value, min, max, step, onChange }: RangeFieldProps) {
    return (
        <div>
            <div className="mb-5 flex items-baseline justify-between gap-4">
                <span className="text-[0.9375rem] text-muted-foreground">{label}</span>
                <span className="font-serif text-2xl tabular-nums">{display}</span>
            </div>
            <Slider aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={([next]) => onChange(next)} />
        </div>
    );
}

export function RiskCalculatorPage() {
    const [employees, setEmployees] = useState(500);
    const [industryIndex, setIndustryIndex] = useState(DEFAULT_INDUSTRY);
    const [aiAdoption, setAiAdoption] = useState(40);
    const industryLabelId = useId();

    const { totalRisk, leakProbability, mitigated, score } = estimateExposure({ employees, industryIndex, aiAdoption });
    const remaining = totalRisk - mitigated;

    const reportLink = mailto(
        "Enterprise ROI analysis",
        `Industry: ${INDUSTRIES[industryIndex].name}, Workforce: ${employees}, AI adoption: ${aiAdoption}%, Projected exposure: ${currency.format(totalRisk)}`
    );

    return (
        <PageShell>
            <PageHero
                eyebrow="Risk calculator"
                image="/images/redesign/dune-arch.jpg"
                imagePosition="center 58%"
                title="Put a number on"
                quiet="your AI exposure."
                lead="Estimate the yearly liability of unmanaged LLM usage, and how much of it policy enforcement could take away."
            />
            <Container className="relative z-10 -mt-6 grid items-start gap-5 pb-24 md:-mt-24 md:pb-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <div className="space-y-11 rounded-[1.25rem] glass p-7 md:p-9">
                    <div>
                        <p id={industryLabelId} className="mb-4 text-[0.9375rem] text-muted-foreground">
                            Industry
                        </p>
                        <div role="group" aria-labelledby={industryLabelId} className="flex flex-wrap gap-2">
                            {INDUSTRIES.map((industry, index) => (
                                <button
                                    key={industry.name}
                                    type="button"
                                    aria-pressed={industryIndex === index}
                                    onClick={() => setIndustryIndex(index)}
                                    className={cn(
                                        "min-h-11 rounded-full border px-4 text-sm transition-colors",
                                        industryIndex === index
                                            ? "border-ember bg-ember/15 text-foreground"
                                            : "border-input text-muted-foreground hover:bg-accent hover:text-foreground"
                                    )}
                                >
                                    {industry.name}
                                </button>
                            ))}
                        </div>
                    </div>
                    <RangeField
                        label="People using AI at work"
                        display={employees.toLocaleString("en-US")}
                        value={employees}
                        min={100}
                        max={10000}
                        step={100}
                        onChange={setEmployees}
                    />
                    <RangeField
                        label="LLM adoption rate"
                        display={`${aiAdoption}%`}
                        value={aiAdoption}
                        min={0}
                        max={100}
                        step={5}
                        onChange={setAiAdoption}
                    />
                </div>

                <div className="glass glass-hot rounded-[1.25rem] p-7 md:p-10">
                    <p className="text-[0.9375rem] text-[#c3cedd]">Estimated exposure per year</p>
                    <p className="mt-2 font-serif text-[clamp(2.5rem,6vw,4.75rem)] leading-none tabular-nums" aria-live="polite">
                        {currency.format(totalRisk)}
                    </p>

                    <div className="mt-10 flex h-2.5 gap-0.5" aria-hidden="true">
                        <div className="rounded-l bg-dusk" style={{ flexGrow: RISK_REDUCTION, flexBasis: 0 }} />
                        <div className="rounded-r bg-ember" style={{ flexGrow: 1 - RISK_REDUCTION, flexBasis: 0 }} />
                    </div>
                    <dl className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                        <div>
                            <dt className="flex items-center gap-2 text-sm text-[#c3cedd]">
                                <span className="size-2 rounded-full bg-dusk" /> Mitigated with SURO
                            </dt>
                            <dd className="mt-1 font-serif text-2xl tabular-nums">{currency.format(mitigated)}</dd>
                        </div>
                        <div>
                            <dt className="flex items-center gap-2 text-sm text-[#c3cedd]">
                                <span className="size-2 rounded-full bg-ember" /> Remaining
                            </dt>
                            <dd className="mt-1 font-serif text-2xl tabular-nums">{currency.format(remaining)}</dd>
                        </div>
                        <div className="border-t border-border pt-5">
                            <dt className="text-sm text-[#c3cedd]">Leak probability</dt>
                            <dd className="mt-1 font-serif text-2xl tabular-nums">{leakProbability}%</dd>
                        </div>
                        <div className="border-t border-border pt-5">
                            <dt className="text-sm text-[#c3cedd]">Risk intensity</dt>
                            <dd className="mt-1 font-serif text-2xl tabular-nums">{score}/100</dd>
                        </div>
                    </dl>

                    <p className="mt-8 text-sm text-[#c3cedd]">
                        A simplified model. It weights a base fine by industry, headcount and adoption, and assumes enforcement covers{" "}
                        {RISK_REDUCTION * 100}% of the result.
                    </p>
                    <Button asChild size="pill" className="mt-7">
                        <a href={reportLink}>Request the full report</a>
                    </Button>
                </div>
            </Container>
        </PageShell>
    );
}
