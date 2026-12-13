import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useMotion } from "../../../hooks/useMotion";
import { Button } from "../../ui/button";
import { Eyebrow, Section } from "../Section";
import { photo } from "../../../lib/photos";

const EVENT_DETAILS = [
    { label: "Team · App", value: "Customer Ops · Support copilot" },
    { label: "Regulation", value: "GDPR, Article 5" },
    { label: "Data type", value: "PII · email, account number" },
    { label: "Risk", value: "High", tone: "text-blocked-ink" },
];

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
            className="md:py-40"
            backdrop={
                <>
                    <img
                        {...photo("bento-canyon-dusk")}
                        alt=""
                        loading="lazy"
                        data-parallax
                        className="absolute inset-0 h-full w-full object-cover opacity-55"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background/60 lg:bg-gradient-to-r lg:from-background lg:from-30% lg:via-background/60 lg:to-background/30"
                    />
                </>
            }
        >
            <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20">
                <div data-no-reveal>
                    <Eyebrow>The audit narrative</Eyebrow>
                    <h2 data-split>
                        Logs tell you what happened. <span className="text-ember-soft">SURO tells you why.</span>
                    </h2>
                    <p className="mt-7 max-w-[28.75rem] text-[1.0625rem] text-foreground/85">
                        Select any event and SURO writes a calm, plain-language account: the policy it triggered, the regulation behind it,
                        and the reasoning. Hand it straight to an auditor.
                    </p>
                    <Button asChild size="pill" variant="outline" className="mt-9 border-white/30">
                        <Link to="/dashboard">See it in the dashboard</Link>
                    </Button>
                </div>

                <figure ref={figureRef} data-no-reveal className="rounded-3xl border border-white/[0.14] bg-card/85 p-6 backdrop-blur-md md:p-9">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="font-mono text-xs text-muted-foreground">EVT-48213 · 14:02:37</p>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blocked/15 px-3 py-1 text-[0.8125rem] font-medium text-blocked-ink">
                            <span className="size-1.5 rounded-full bg-blocked" />
                            Blocked
                        </span>
                    </div>
                    <p data-verdict className="mt-6 font-serif text-xl leading-[1.45] md:text-2xl md:leading-[1.45]">
                        This request was blocked because customer personal data was detected, and the model used is not approved under{" "}
                        Policy <span className="text-ember-soft">P-102</span>.
                    </p>
                    <dl className="mt-8 grid grid-cols-1 gap-5 text-sm sm:grid-cols-2">
                        {EVENT_DETAILS.map((detail) => (
                            <div key={detail.label}>
                                <dt className="mb-1 text-xs text-muted-foreground">{detail.label}</dt>
                                <dd className={detail.tone}>{detail.value}</dd>
                            </div>
                        ))}
                    </dl>
                </figure>
            </div>
        </Section>
    );
}
