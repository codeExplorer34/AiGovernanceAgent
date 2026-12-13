import React, { useId, useState } from "react";
import { cn } from "../lib/utils";
import { PageShell } from "../components/marketing/PageShell";
import { PageHero } from "../components/marketing/PageHero";
import { Container, Eyebrow } from "../components/marketing/Section";
import { mailto } from "../components/marketing/site";
import { Button } from "../components/ui/button";
import { Slider } from "../components/ui/slider";
import { usePageMeta } from "../hooks/usePageMeta";

interface Industry {
    name: string;
    riskFactor: number;
    baseFine: number;
}

const INDUSTRIES: readonly Industry[] = [
    { name: "Financial services", riskFactor: 2.8, baseFine: 1200000 },
    { name: "Healthcare", riskFactor: 3.2, baseFine: 1500000 },
    { name: "Tech & SaaS", riskFactor: 1.5, baseFine: 450000 },
    { name: "Manufacturing", riskFactor: 1.1, baseFine: 250000 },
    { name: "Government", riskFactor: 2.5, baseFine: 800000 },
];

const DEFAULT_INDUSTRY = 2;
/** Share of the exposure the model assumes policy enforcement removes */
const RISK_REDUCTION = 0.94;
/** Chance per AI user per year that a prompt leaks sensitive data */
const LEAK_RATE = 0.005;
/** Exposure that scores 100 on risk intensity */
const MAX_SCORED_RISK = 5000000;
const PEOPLE_PER_UNIT = 100;

interface ExposureInput {
    employees: number;
    industryIndex: number;
    aiAdoption: number;
}

interface Exposure {
    totalRisk: number;
    mitigated: number;
    remaining: number;
    leakProbability: number;
    score: number;
}

function estimateExposure({ employees, industryIndex, aiAdoption }: ExposureInput): Exposure {
    const industry = INDUSTRIES[industryIndex];
    const adoption = aiAdoption / 100;
    const totalRisk = Math.round(industry.baseFine * industry.riskFactor * (employees / PEOPLE_PER_UNIT) * adoption);
    const mitigated = Math.round(totalRisk * RISK_REDUCTION);

    return {
        totalRisk,
        mitigated,
        remaining: totalRisk - mitigated,
        leakProbability: Number((employees * adoption * LEAK_RATE).toFixed(2)),
        score: Math.min(100, Math.round((totalRisk / MAX_SCORED_RISK) * 100)),
    };
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function StepLabel({ step, id, children }: { step: number; id?: string; children: React.ReactNode }) {
    return (
        <p id={id} className="flex items-baseline gap-3 text-[0.9375rem] text-muted-foreground">
            <span className="font-mono text-xs text-ember">0{step}</span>
            {children}
        </p>
    );
}

interface RangeFieldProps {
    step: number;
    label: string;
    display: string;
    value: number;
    min: number;
    max: number;
    increment: number;
    onChange: (value: number) => void;
}

function RangeField({ step, label, display, value, min, max, increment, onChange }: RangeFieldProps) {
    return (
        <div>
            <div className="mb-5 flex items-baseline justify-between gap-4">
                <StepLabel step={step}>{label}</StepLabel>
                <span className="font-serif text-[2rem] leading-none tabular-nums">{display}</span>
            </div>
            <Slider aria-label={label} value={[value]} min={min} max={max} step={increment} onValueChange={([next]) => onChange(next)} />
        </div>
    );
}

interface ComparisonBarProps {
    label: string;
    value: number;
    total: number;
    tone: "ember" | "dusk";
}

function ComparisonBar({ label, value, total, tone }: ComparisonBarProps) {
    const width = total > 0 ? Math.max((value / total) * 100, 1.5) : 0;
    return (
        <div>
            <div className="mb-2 flex items-baseline justify-between gap-4 text-sm">
                <span className="text-[#c3cedd]">{label}</span>
                <span className="font-mono tabular-nums">{currency.format(value)}</span>
            </div>
            <div className="h-2.5 rounded-full bg-white/[0.06]">
                <div
                    className={cn("h-full rounded-full transition-[width] duration-500 ease-out", tone === "ember" ? "bg-ember" : "bg-dusk")}
                    style={{ width: `${width}%` }}
                />
            </div>
        </div>
    );
}

interface Term {
    label: string;
    value: string;
}

/** The model's arithmetic, written out with the live values */
function Breakdown({ industry, employees, aiAdoption, totalRisk }: { industry: Industry; employees: number; aiAdoption: number; totalRisk: number }) {
    const terms: Term[] = [
        { label: `Base fine, ${industry.name}`, value: currency.format(industry.baseFine) },
        { label: "Industry risk factor", value: `${industry.riskFactor}` },
        { label: `People ÷ ${PEOPLE_PER_UNIT}`, value: `${employees / PEOPLE_PER_UNIT}` },
        { label: "Adoption", value: `${aiAdoption}%` },
    ];

    return (
        <section aria-labelledby="breakdown-title" className="mt-24 md:mt-32">
            <Eyebrow>How it's worked out</Eyebrow>
            <h2 id="breakdown-title" className="max-w-[40rem]">
                No black box. <span className="text-subtle">Here is the whole sum.</span>
            </h2>
            <div className="mt-12 flex flex-wrap items-end gap-x-5 gap-y-8 border-y border-white/[0.12] py-10">
                {terms.map((term, index) => (
                    <React.Fragment key={term.label}>
                        {index > 0 && (
                            <span aria-hidden="true" className="pb-1 font-serif text-3xl text-ember">
                                ×
                            </span>
                        )}
                        <div>
                            <p className="text-[0.8125rem] text-muted-foreground">{term.label}</p>
                            <p className="mt-2 font-serif text-[2rem] leading-none tabular-nums md:text-[2.5rem]">{term.value}</p>
                        </div>
                    </React.Fragment>
                ))}
                <span aria-hidden="true" className="pb-1 font-serif text-3xl text-ember">
                    =
                </span>
                <div>
                    <p className="text-[0.8125rem] text-muted-foreground">Exposure per year</p>
                    <p className="mt-2 font-serif text-[2rem] leading-none tabular-nums text-ember-soft md:text-[2.5rem]">
                        {currency.format(totalRisk)}
                    </p>
                </div>
            </div>
            <ul className="mt-10 grid gap-x-10 text-[0.9375rem] text-muted-foreground md:grid-cols-3">
                <li className="border-t border-white/[0.12] py-5 first:border-t-0 md:border-t-0">
                    <span className="text-foreground">Enforcement covers {RISK_REDUCTION * 100}%.</span> The rest is what slips past policy.
                </li>
                <li className="border-t border-white/[0.12] py-5 first:border-t-0 md:border-t-0">
                    <span className="text-foreground">Leak probability</span> assumes a {LEAK_RATE * 100}% chance per AI user per year.
                </li>
                <li className="border-t border-white/[0.12] py-5 first:border-t-0 md:border-t-0">
                    <span className="text-foreground">Risk intensity</span> reaches 100 at {currency.format(MAX_SCORED_RISK)} of exposure.
                </li>
            </ul>
        </section>
    );
}

export function RiskCalculatorPage() {
    usePageMeta({ title: "Risk calculator", description: "Put a number on unmonitored AI use: estimate your exposure from teams, tools and regulations." });
    const [employees, setEmployees] = useState(500);
    const [industryIndex, setIndustryIndex] = useState(DEFAULT_INDUSTRY);
    const [aiAdoption, setAiAdoption] = useState(40);
    const industryLabelId = useId();

    const industry = INDUSTRIES[industryIndex];
    const { totalRisk, mitigated, remaining, leakProbability, score } = estimateExposure({ employees, industryIndex, aiAdoption });

    const reportLink = mailto(
        "Enterprise ROI analysis",
        `Industry: ${industry.name}, Workforce: ${employees}, AI adoption: ${aiAdoption}%, Projected exposure: ${currency.format(totalRisk)}`
    );

    return (
        <PageShell>
            <PageHero
                compact
                eyebrow="Risk calculator"
                image="/images/redesign/dune-arch.jpg"
                imagePosition="center 58%"
                title="Put a number on"
                quiet="your AI exposure."
                lead="Estimate the yearly liability of unmanaged LLM usage, and how much of it policy enforcement could take away."
            />
            <Container className="relative z-10 -mt-6 pb-24 md:-mt-20 md:pb-32">
                <section
                    aria-label="Risk calculator"
                    data-no-reveal
                    className="glass grid overflow-hidden rounded-[1.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
                >
                    <div className="space-y-11 p-7 md:p-10">
                        <div>
                            <div className="mb-4">
                                <StepLabel step={1} id={industryLabelId}>
                                    Industry
                                </StepLabel>
                            </div>
                            <div role="group" aria-labelledby={industryLabelId} className="flex flex-wrap gap-2">
                                {INDUSTRIES.map((option, index) => (
                                    <button
                                        key={option.name}
                                        type="button"
                                        aria-pressed={industryIndex === index}
                                        onClick={() => setIndustryIndex(index)}
                                        className={cn(
                                            "min-h-11 rounded-full border px-4 text-sm transition-colors",
                                            industryIndex === index
                                                ? "border-ember bg-ember/15 text-foreground"
                                                : "border-white/15 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.07] hover:text-foreground"
                                        )}
                                    >
                                        {option.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <RangeField
                            step={2}
                            label="People using AI at work"
                            display={employees.toLocaleString("en-US")}
                            value={employees}
                            min={100}
                            max={10000}
                            increment={100}
                            onChange={setEmployees}
                        />
                        <RangeField
                            step={3}
                            label="LLM adoption rate"
                            display={`${aiAdoption}%`}
                            value={aiAdoption}
                            min={0}
                            max={100}
                            increment={5}
                            onChange={setAiAdoption}
                        />
                    </div>

                    <div className="flex flex-col border-t border-white/10 bg-ember/[0.04] p-7 md:p-10 lg:border-l lg:border-t-0">
                        <p className="text-[0.9375rem] text-[#c3cedd]">Estimated exposure per year</p>
                        <p className="mt-3 font-serif text-[clamp(3rem,6.5vw,5.25rem)] leading-none tabular-nums" aria-live="polite">
                            {currency.format(totalRisk)}
                        </p>

                        <div className="mt-10 space-y-5">
                            <ComparisonBar label="Without enforcement" value={totalRisk} total={totalRisk} tone="ember" />
                            <ComparisonBar label="With SURO" value={remaining} total={totalRisk} tone="dusk" />
                        </div>

                        <dl className="mt-10 grid grid-cols-3 border-t border-white/10 pt-6">
                            <div>
                                <dt className="text-[0.8125rem] text-[#c3cedd]">Mitigated</dt>
                                <dd className="mt-1.5 font-serif text-xl tabular-nums md:text-2xl">{currency.format(mitigated)}</dd>
                            </div>
                            <div className="border-l border-white/10 pl-4 md:pl-6">
                                <dt className="text-[0.8125rem] text-[#c3cedd]">Leak probability</dt>
                                <dd className="mt-1.5 font-serif text-xl tabular-nums md:text-2xl">{leakProbability}%</dd>
                            </div>
                            <div className="border-l border-white/10 pl-4 md:pl-6">
                                <dt className="text-[0.8125rem] text-[#c3cedd]">Risk intensity</dt>
                                <dd className="mt-1.5 font-serif text-xl tabular-nums md:text-2xl">{score}/100</dd>
                            </div>
                        </dl>

                        <Button asChild size="pill" className="mt-10 self-start">
                            <a href={reportLink}>Request the full report</a>
                        </Button>
                    </div>
                </section>

                <Breakdown industry={industry} employees={employees} aiAdoption={aiAdoption} totalRisk={totalRisk} />
            </Container>
        </PageShell>
    );
}
