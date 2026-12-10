import React, { useRef } from "react";
import { useMotion } from "../../../hooks/useMotion";
import { cn } from "../../../lib/utils";
import { Container, Eyebrow } from "../Section";
import { useFrameSequence } from "./useFrameSequence";

const LAYERS = [
    { title: "One stack between your teams", quiet: "and every model.", text: "Scroll to take it apart." },
    { title: "Policy", quiet: "before execution.", text: "Each call is checked against your rules before it reaches a model, not after the damage is logged." },
    { title: "Shadow AI,", quiet: "out of the shadows.", text: "Unapproved tools, extensions and direct API keys surface with a name attached." },
    { title: "Every decision", quiet: "logged.", text: "Allowed, flagged or blocked, each one lands on an immutable trail." },
    { title: "And explained", quiet: "in plain language.", text: "The policy, the regulation and the reasoning, ready to hand to an auditor." },
];

const HOLD = 1;
const SWAP = 0.5;

/** Centrepiece: the governance stack comes apart frame by frame as you scroll. */
export function GovernanceStack() {
    const sceneRef = useRef<HTMLElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawFrame = useFrameSequence(canvasRef);

    useMotion(sceneRef, ({ gsap }, scene) => {
        const layers = gsap.utils.toArray<HTMLElement>("[data-layer]", scene);
        const timeline = gsap.timeline({
            scrollTrigger: {
                trigger: scene,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.5,
            },
        });

        gsap.set(layers.slice(1), { autoAlpha: 0, y: 60 });
        layers.forEach((layer, index) => {
            const start = index * (HOLD + SWAP);
            if (index > 0) timeline.to(layer, { autoAlpha: 1, y: 0, duration: SWAP, ease: "power2.out" }, start - SWAP * 0.5);
            if (index < layers.length - 1) {
                timeline.to(layer, { autoAlpha: 0, y: -60, duration: SWAP, ease: "power2.in" }, start + HOLD - SWAP * 0.5);
            }
        });

        const playhead = { progress: 0 };
        timeline.to({}, { duration: HOLD * 0.5 });
        timeline.to(
            playhead,
            { progress: 1, duration: timeline.duration(), ease: "none", onUpdate: () => drawFrame(playhead.progress) },
            0
        );
        timeline.fromTo("[data-rail]", { scaleY: 0 }, { scaleY: 1, duration: timeline.duration(), ease: "none" }, 0);
    });

    return (
        <section ref={sceneRef} aria-label="How SURO is built" className="relative h-[520svh] motion-reduce:h-auto">
            <div className="sticky top-0 h-svh overflow-hidden motion-reduce:relative motion-reduce:h-auto">
                {/* Two masks: the outer one hides the letterbox bars in the footage, the inner one dissolves the sides */}
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[58%] mix-blend-screen [mask-image:linear-gradient(transparent_8%,black_24%,black_72%,transparent_91%)] md:left-[24%] md:right-[-24%] md:h-full motion-reduce:opacity-40"
                >
                    <canvas
                        ref={canvasRef}
                        className="h-full w-full [mask-image:radial-gradient(ellipse_50%_60%_at_50%_50%,black_40%,transparent)]"
                    />
                </div>
                <Container className="relative h-full">
                    <div aria-hidden="true" className="absolute bottom-[18%] left-5 top-[18%] hidden w-px bg-border md:left-10 md:block">
                        <div data-rail className="h-full origin-top bg-ember" />
                    </div>
                    {LAYERS.map((layer, index) => (
                        <div
                            key={layer.title}
                            data-layer
                            className={cn(
                                "absolute inset-x-5 bottom-[7%] flex flex-col justify-end md:inset-y-0 md:left-20 md:right-auto md:w-[min(26rem,36%)] md:justify-center",
                                "motion-reduce:static motion-reduce:w-auto motion-reduce:py-10"
                            )}
                        >
                            {index === 0 && <Eyebrow>Inside SURO</Eyebrow>}
                            <h2 className="text-[clamp(2.375rem,4.1vw,3.75rem)] leading-[1.04]">
                                {layer.title} <span className="text-subtle">{layer.quiet}</span>
                            </h2>
                            <p className="mt-5 max-w-[26rem] text-[1.0625rem] text-muted-foreground">{layer.text}</p>
                        </div>
                    ))}
                </Container>
            </div>
        </section>
    );
}
