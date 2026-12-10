import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useMotion } from "../../../hooks/useMotion";
import Aurora from "../../ui/Aurora";
import { Button } from "../../ui/button";
import { Eyebrow, Section } from "../Section";
import { ShaderBackdrop } from "../ShaderBackdrop";

const EVENT_DETAILS = [
    { label: "Team · App", value: "Customer Ops · Support copilot" },
    { label: "Regulation", value: "GDPR, Article 5" },
    { label: "Data type", value: "PII · email, account number" },
    { label: "Risk", value: "High" },
];

const AURORA_COLORS = ["#1c4478", "#d9622b", "#16305a"];

export function AuditNarrative() {
    const figureRef = useRef<HTMLElement>(null);

    // The card swings upright and the verdict writes itself as it crosses the screen
    useMotion(figureRef, ({ gsap, SplitText }, figure) => {
        const split = SplitText.create("[data-verdict]", { type: "words", deepSlice: true });
        gsap.timeline({ scrollTrigger: { trigger: figure, start: "top 95%", end: "center 48%", scrub: 0.6 } })
            .fromTo(
                figure,
                { rotateX: 24, rotateY: -20, z: -160, transformPerspective: 1300 },
                { rotateX: 0, rotateY: 0, z: 0, duration: 1, ease: "power1.out" },
                0
            )
            .fromTo(split.words, { opacity: 0.08 }, { opacity: 1, duration: 0.08, stagger: 0.03, ease: "none" }, 0.3);
    });

    return (
        <Section
            id="narrative"
            className="md:py-56"
            backdrop={
                <ShaderBackdrop className="opacity-70 [mask-image:linear-gradient(black,transparent_85%)]">
                    <Aurora colorStops={AURORA_COLORS} amplitude={1.1} blend={0.6} speed={0.6} />
                </ShaderBackdrop>
            }
        >
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20">
                <div data-no-reveal>
                    <Eyebrow>The audit narrative</Eyebrow>
                    <h2 data-split>
                        Logs tell you what happened. <span className="text-subtle">SURO tells you why.</span>
                    </h2>
                    <p className="mt-7 max-w-[28.75rem] text-[1.0625rem] text-muted-foreground">
                        Select any event and SURO writes a calm, plain-language account: the policy it triggered, the regulation behind it,
                        and the reasoning. Hand it straight to an auditor.
                    </p>
                    <Button asChild size="pill" className="mt-9">
                        <Link to="/dashboard">See it in the dashboard</Link>
                    </Button>
                </div>

                <figure ref={figureRef} data-no-reveal className="rounded-3xl border border-border bg-card/90 p-6 md:p-9">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="font-mono text-xs text-muted-foreground">EVT-48213 · 14:02:37</p>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blocked/15 px-3 py-1 text-[0.8125rem] font-medium text-blocked-ink">
                            <span className="size-1.5 rounded-full bg-blocked" />
                            Blocked
                        </span>
                    </div>
                    <p data-verdict className="mt-6 font-serif text-xl leading-[1.45] md:text-2xl md:leading-[1.45]">
                        This request was blocked because customer personal data was detected, and the model used is not approved under{" "}
                        <span className="rounded bg-ember/20 px-1 text-ember-soft">Policy P-102</span>.
                    </p>
                    <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-border pt-6 text-sm sm:grid-cols-2">
                        {EVENT_DETAILS.map((detail) => (
                            <div key={detail.label}>
                                <dt className="mb-1 text-xs text-muted-foreground">{detail.label}</dt>
                                <dd>{detail.value}</dd>
                            </div>
                        ))}
                    </dl>
                </figure>
            </div>
        </Section>
    );
}
