import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useMotion } from "../../../hooks/useMotion";
import { Button } from "../../ui/button";
import { BackdropVideo } from "../BackdropVideo";
import { Container, Eyebrow } from "../Section";

/** Opening scene: the headline rises in, then scrolling flies the camera down the corridor. */
export function Hero() {
    const sceneRef = useRef<HTMLElement>(null);

    useMotion(sceneRef, ({ gsap, SplitText }, scene) => {
        const title = scene.querySelector("h1");
        if (!title) return;

        const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
        const split = SplitText.create(title, { type: "words,chars,lines", mask: "lines", linesClass: "split-line", deepSlice: true });
        intro
            .from("[data-film]", { scale: 1.35, duration: 2.4, ease: "power3.out" }, 0)
            .from(split.chars, { yPercent: 115, duration: 1.3, stagger: 0.022 }, 0.15)
            .from("[data-intro]", { autoAlpha: 0, y: 28, duration: 1.1, stagger: 0.12 }, 0.7);

        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: true } })
            .to("[data-camera]", { scale: 2.1, duration: 1, ease: "power1.in" }, 0)
            .to("[data-copy]", { scale: 1.25, autoAlpha: 0, duration: 0.55, ease: "power1.in" }, 0)
            .to("[data-cue]", { autoAlpha: 0, duration: 0.12 }, 0)
            .to("[data-fade]", { opacity: 1, duration: 0.35 }, 0.65);

        const drift = { duration: 1.2, ease: "power3.out" };
        const moveX = gsap.quickTo("[data-pointer]", "x", drift);
        const moveY = gsap.quickTo("[data-pointer]", "y", drift);
        const handlePointer = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            moveX((event.clientX / window.innerWidth - 0.5) * -36);
            moveY((event.clientY / window.innerHeight - 0.5) * -24);
        };
        scene.addEventListener("pointermove", handlePointer);
        return () => scene.removeEventListener("pointermove", handlePointer);
    });

    return (
        <header ref={sceneRef} className="relative h-[190svh] motion-reduce:h-auto">
            <div className="sticky top-0 flex h-svh min-h-[40rem] flex-col overflow-hidden motion-reduce:relative">
                <div data-camera className="absolute inset-0 origin-[50%_46%] will-change-transform">
                    <div data-pointer className="absolute -inset-6">
                        <div data-film className="absolute inset-0">
                            <BackdropVideo src="/motion/corridor.mp4" poster="/motion/corridor.jpg" />
                        </div>
                    </div>
                </div>
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_48%,rgb(10_13_19/0.72),rgb(10_13_19/0.15)_80%)]"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-background/70 via-transparent via-35% to-background"
                />

                <div data-copy className="relative flex flex-1 items-center pt-16">
                    <Container className="flex flex-col items-center text-center">
                        <div data-intro>
                            <Eyebrow className="text-ember-soft">AI governance for regulated enterprises</Eyebrow>
                        </div>
                        <h1 className="max-w-[64rem] text-[clamp(3rem,8.2vw,7.25rem)] leading-[0.98]">
                            Every AI decision, <span className="text-[#b9c4d2]">explained.</span>
                        </h1>
                        <p data-intro className="mt-8 max-w-[35rem] text-lg text-[#dfe5ec] md:text-[1.1875rem]">
                            SURO watches every model call, enforces policy as code, and writes the audit narrative your regulator will ask
                            for.
                        </p>
                        <div data-intro className="mt-10 flex flex-wrap justify-center gap-3">
                            <Button asChild size="pill">
                                <Link to="/dashboard">View demo</Link>
                            </Button>
                            <Button asChild size="pill" variant="outline" className="border-white/35 hover:bg-white/10">
                                <Link to="/sandbox">Try the Policy Playground</Link>
                            </Button>
                        </div>
                    </Container>
                </div>
                <a
                    data-cue
                    href="#why"
                    className="relative mx-auto mb-7 px-3 py-2 font-mono text-xs tracking-[0.1em] text-muted-foreground transition-colors hover:text-foreground"
                >
                    SCROLL
                </a>
                <div data-fade aria-hidden="true" className="pointer-events-none absolute inset-0 bg-background opacity-0" />
            </div>
        </header>
    );
}
