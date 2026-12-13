import React, { useRef } from "react";
import { useMotion } from "../../../hooks/useMotion";
import { Container, Eyebrow } from "../Section";

const STEPS = [
    { name: "Intercept", text: "A claims handler sends a prompt to gpt-4o. SURO sees it first." },
    { name: "Detect", text: "A name, a policy number and an email address are found in the text." },
    { name: "Decide", text: "Policy P-102 matches. The data is redacted and the request is flagged." },
    { name: "Explain", text: "The audit log gets one sentence a regulator can read." },
];

interface PiiProps {
    original: string;
    token: string;
}

/** Sensitive text in the prompt. The finished state shows it struck through with its redaction token beside it. */
function Pii({ original, token }: PiiProps) {
    return (
        <span className="whitespace-nowrap">
            <mark data-pii className="rounded bg-ember/25 px-1 text-ember-soft">
                <s data-strike className="decoration-ember-soft/80 decoration-1">
                    {original}
                </s>
            </mark>{" "}
            <span data-token className="inline-block overflow-hidden whitespace-nowrap rounded bg-white/[0.08] px-1.5 align-bottom font-mono text-[0.8em] text-[#a9c4e8]">
                {token}
            </span>
        </span>
    );
}

/**
 * The product explained by doing it: one request, pinned on screen while you scroll,
 * moves through interception, detection, the policy decision and the audit sentence.
 */
export function OneRequest() {
    const sceneRef = useRef<HTMLElement>(null);

    useMotion(sceneRef, ({ gsap }, scene) => {
        const steps = gsap.utils.toArray<HTMLElement>("[data-step]", scene);
        const mobile = window.matchMedia("(max-width: 767px)").matches;
        const tl = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
                trigger: scene,
                start: "top top",
                end: mobile ? "+=170%" : "+=230%",
                pin: true,
                scrub: 0.6,
                anticipatePin: 1,
            },
        });

        const focusStep = (index: number, at: string) => {
            steps.forEach((step, i) => tl.to(step, { opacity: i === index ? 1 : 0.35, duration: 0.3 }, at));
            tl.to("[data-progress]", { scaleY: (index + 1) / steps.length, duration: 0.4 }, at);
        };

        // Starting state: the prompt is unread, nothing is found, no decision yet
        tl.set(steps, { opacity: 0.35 })
            .set("[data-progress]", { scaleY: 0 })
            .set("[data-word]", { opacity: 0.12 })
            .set("[data-pii]", { backgroundColor: "rgba(233,138,82,0)", color: "#f3f5f8" })
            .set("[data-strike]", { textDecorationColor: "rgba(244,183,143,0)" })
            .set("[data-token]", { autoAlpha: 0, width: 0, paddingLeft: 0, paddingRight: 0 })
            .set("[data-check]", { scaleX: 0 })
            .set("[data-match]", { autoAlpha: 0 })
            .set("[data-stamp]", { autoAlpha: 0, scale: 1.6, rotate: -14 })
            .set("[data-audit]", { autoAlpha: 0, y: 18 });

        tl.addLabel("intercept");
        focusStep(0, "intercept");
        tl.to("[data-word]", { opacity: 1, stagger: 0.06, duration: 0.2 }, "intercept");

        tl.addLabel("detect", "+=0.3");
        focusStep(1, "detect");
        tl.to("[data-pii]", { backgroundColor: "rgba(233,138,82,0.25)", color: "#f4b78f", stagger: 0.25, duration: 0.4 }, "detect");

        tl.addLabel("decide", "+=0.4");
        focusStep(2, "decide");
        tl.to("[data-check]", { scaleX: 1, duration: 0.9, ease: "none" }, "decide")
            .to("[data-match]", { autoAlpha: 1, duration: 0.2 })
            .to("[data-strike]", { textDecorationColor: "rgba(244,183,143,0.8)", duration: 0.3 })
            .to("[data-token]", { autoAlpha: 1, width: "auto", paddingLeft: 6, paddingRight: 6, stagger: 0.12, duration: 0.35 }, "<")
            .to("[data-stamp]", { autoAlpha: 1, scale: 1, rotate: -6, duration: 0.35, ease: "back.out(1.6)" });

        tl.addLabel("explain", "+=0.3");
        focusStep(3, "explain");
        tl.to("[data-audit]", { autoAlpha: 1, y: 0, duration: 0.5 }, "explain").to({}, { duration: 0.6 });
    });

    const prompt = "Summarise claim 48213 for";

    return (
        <section ref={sceneRef} aria-labelledby="one-request-title" className="relative flex min-h-svh items-center overflow-hidden py-16 md:py-20">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_72%_50%,rgb(233_138_82/0.10),transparent_70%)]"
            />
            <Container className="relative">
                <div className="grid items-center gap-8 md:gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
                    <div>
                        <Eyebrow>How it works</Eyebrow>
                        <h2 id="one-request-title" className="text-[clamp(2rem,4.6vw,3.75rem)] leading-[1.02]">
                            One request, <span className="text-subtle">start to finish.</span>
                        </h2>
                        <ol className="relative mt-5 grid grid-cols-4 gap-2 md:mt-10 md:grid-cols-1 md:gap-5 md:pl-6" data-no-reveal>
                            <span aria-hidden="true" className="absolute bottom-1 left-0 top-1 w-px bg-white/[0.12] max-md:hidden" />
                            <span
                                aria-hidden="true"
                                data-progress
                                className="absolute bottom-1 left-0 top-1 w-px origin-top bg-ember-soft max-md:hidden"
                            />
                            {STEPS.map((step, index) => (
                                <li key={step.name} data-step className="max-md:border-t-2 max-md:border-ember-soft max-md:pt-2">
                                    <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-ember-soft md:text-xs md:tracking-[0.08em]">
                                        <span className="max-md:hidden">{String(index + 1).padStart(2, "0")} · </span>
                                        {step.name}
                                    </p>
                                    <p className="mt-1 text-[0.9375rem] text-[#d3dae3] max-md:hidden">{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div
                        data-no-reveal
                        className="relative rounded-[1.5rem] border border-white/[0.14] bg-card/80 p-4 shadow-[0_40px_120px_rgba(0,0,0,0.45)] backdrop-blur-md md:p-8"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.6875rem] text-muted-foreground">
                            <span>req_8f2c41 · Claims · Customer Support Bot</span>
                            <span>→ gpt-4o</span>
                        </div>

                        <p className="mt-4 font-mono text-[0.8125rem] leading-[1.85] md:mt-5 md:text-[1.0625rem] md:leading-[1.9]">
                            {prompt.split(" ").map((word, index) => (
                                <span key={index} data-word>
                                    {word}{" "}
                                </span>
                            ))}
                            <Pii original="Jane Okafor" token="[NAME]" />
                            <span data-word>, policy </span>
                            <Pii original="7731-22-0918" token="[POLICY_ID]" />
                            <span data-word>, and draft a reply to </span>
                            <Pii original="jane.okafor@mail.com" token="[EMAIL]" />
                        </p>

                        <div className="mt-4 rounded-xl border border-white/[0.08] bg-black/20 p-3 md:mt-6 md:p-4">
                            <div className="flex items-center justify-between gap-3 text-[0.8125rem]">
                                <span>
                                    <span className="font-mono text-ember-soft">P-102</span> · Customer PII to an external LLM
                                </span>
                                <span data-match className="font-mono text-xs text-[#f4b78f]">
                                    ▲ match
                                </span>
                            </div>
                            <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.08]">
                                <div data-check className="h-full origin-left rounded-full bg-gradient-to-r from-dusk to-ember-soft" />
                            </div>
                        </div>

                        <p data-audit className="mt-4 border-t border-white/[0.1] pt-4 font-serif text-[1.0625rem] leading-snug md:mt-6 md:pt-5 md:text-[1.375rem]">
                            <span className="text-ember-soft">Flagged, then allowed.</span> A customer name, policy number and email address
                            were removed before the prompt reached gpt-4o, under GDPR Art. 5.
                        </p>

                        <span
                            data-stamp
                            aria-hidden="true"
                            className="absolute -top-7 right-3 -rotate-6 rounded-lg border-2 border-ember-soft bg-card px-2.5 py-1 font-mono text-[0.6875rem] font-medium tracking-[0.12em] text-ember-soft shadow-[0_8px_24px_rgba(0,0,0,0.4)] md:-top-4 md:right-8 md:px-3 md:py-1.5 md:text-sm"
                        >
                            ▲ FLAGGED · REDACTED
                        </span>
                    </div>
                </div>
            </Container>
        </section>
    );
}
