import React, { useRef } from "react";
import { useMotion } from "../../../hooks/useMotion";
import { BackdropVideo } from "../BackdropVideo";
import { Container, Section } from "../Section";

const FACTS = [
    {
        figure: "30s",
        text: "The time it should take to answer a regulator's \"why\".",
        point: "SURO is designed around it.",
    },
    {
        figure: "3",
        text: "Outcomes for every request, each with a reason in plain language:",
        point: "allowed, flagged or blocked.",
    },
    {
        figure: "5",
        text: "Frameworks mapped out of the box:",
        point: "GDPR, SOX, HIPAA, GLBA and your internal IP controls.",
    },
];

/** The opening argument: words light up as you scroll through a field of stars. */
function Thesis() {
    const sceneRef = useRef<HTMLElement>(null);

    useMotion(sceneRef, ({ gsap, SplitText }, scene) => {
        const statement = scene.querySelector("h2");
        if (!statement) return;
        const split = SplitText.create(statement, { type: "words", deepSlice: true });

        gsap.timeline({ scrollTrigger: { trigger: scene, start: "top 60%", end: "bottom bottom", scrub: 0.6 } })
            .fromTo("[data-stars]", { scale: 1, opacity: 0 }, { scale: 1.5, opacity: 1, duration: 1, ease: "none" }, 0)
            .fromTo(split.words, { opacity: 0.1, y: 14 }, { opacity: 1, y: 0, duration: 0.12, stagger: 0.05, ease: "none" }, 0.12);
    });

    return (
        <section ref={sceneRef} id="why" className="relative h-[240svh] motion-reduce:h-auto">
            <div className="sticky top-0 flex h-svh items-center overflow-hidden motion-reduce:relative">
                <div data-stars className="absolute inset-0 opacity-50">
                    <BackdropVideo src="/motion/starfield.mp4" />
                </div>
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background"
                />
                <Container className="relative">
                    <h2 className="mx-auto max-w-[62rem] text-center text-[clamp(2.5rem,6.4vw,5.75rem)] leading-[1.08]">
                        Every team now uses AI. <span className="text-ember-soft">Governance is still a PDF in a shared drive.</span>
                    </h2>
                </Container>
            </div>
        </section>
    );
}

export function WhyNow() {
    return (
        <>
            <Thesis />
            <Section>
                <div className="grid gap-5 md:grid-cols-3">
                    {FACTS.map((fact) => (
                        <div
                            key={fact.figure}
                            className="flex min-h-[17rem] flex-col justify-between rounded-[1.25rem] border border-border bg-card p-8"
                        >
                            <p className="font-serif text-[6rem] leading-none">{fact.figure}</p>
                            <p className="mt-10 text-[0.9375rem] text-muted-foreground">
                                {fact.text} <span className="text-foreground">{fact.point}</span>
                            </p>
                        </div>
                    ))}
                </div>
            </Section>
        </>
    );
}
