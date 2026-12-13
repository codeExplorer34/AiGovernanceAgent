import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useMotion } from "../../../hooks/useMotion";
import { afterIntro } from "../../../lib/intro";
import { Button } from "../../ui/button";
import { Magnetic } from "../../ui/Magnetic";
import { Container, Eyebrow } from "../Section";
import { photo } from "../../../lib/photos";

const HERO_IMAGE = photo("hero-dusk-horizon");

/** Opening scene: a full-bleed dusk photo with the headline set low, drifting as you scroll away. */
export function Hero() {
    const sceneRef = useRef<HTMLElement>(null);

    useMotion(sceneRef, ({ gsap, SplitText }, scene) => {
        const title = scene.querySelector("h1");
        if (!title) return;

        const split = SplitText.create(title, { type: "words,chars,lines", mask: "lines", linesClass: "split-line", deepSlice: true });
        // On a first visit the entrance waits until the loading screen starts revealing the page
        const entrance = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
        entrance
            .from("[data-photo]", { scale: 1.18, duration: 2.6, ease: "power3.out" }, 0)
            .from(split.chars, { yPercent: 115, duration: 1.3, stagger: 0.02 }, 0.2)
            .from("[data-intro]", { autoAlpha: 0, y: 28, duration: 1.1, stagger: 0.12 }, 0.75);
        const cancelEntrance = afterIntro(() => entrance.play());

        gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: scene, start: "top top", end: "bottom top", scrub: true } })
            .to("[data-camera]", { yPercent: 18, scale: 1.08 }, 0)
            .to("[data-copy]", { yPercent: -30, autoAlpha: 0 }, 0);

        const drift = { duration: 1.4, ease: "power3.out" };
        const moveX = gsap.quickTo("[data-pointer]", "x", drift);
        const moveY = gsap.quickTo("[data-pointer]", "y", drift);
        const handlePointer = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            moveX((event.clientX / window.innerWidth - 0.5) * -24);
            moveY((event.clientY / window.innerHeight - 0.5) * -16);
        };
        scene.addEventListener("pointermove", handlePointer);
        return () => {
            cancelEntrance();
            scene.removeEventListener("pointermove", handlePointer);
        };
    });

    return (
        <header ref={sceneRef} className="relative flex min-h-[44rem] flex-col overflow-hidden md:h-svh md:min-h-[46rem]">
            <div data-camera className="absolute inset-0 will-change-transform">
                <div data-pointer className="absolute -inset-6">
                    <img data-photo {...HERO_IMAGE} {...{ fetchpriority: "high" }} alt="" className="h-full w-full object-cover object-[60%_62%]" />
                </div>
            </div>
            <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_13_19/0.6)_0%,rgb(10_13_19/0.05)_36%,rgb(10_13_19/0.3)_68%,var(--background)_100%)]"
            />

            <div data-copy className="relative mt-auto pb-20 pt-40 md:pb-28">
                <Container>
                    <div data-intro>
                        <Eyebrow className="text-ember-soft">AI governance for regulated enterprises</Eyebrow>
                    </div>
                    <h1 className="max-w-[58rem] text-[clamp(3rem,7.4vw,7rem)] leading-[0.98]">
                        Every AI decision, <span className="text-[#b9c4d2]">explained.</span>
                    </h1>
                    <p data-intro className="mt-7 max-w-[34rem] text-lg text-[#dfe5ec] md:text-[1.1875rem]">
                        SURO watches every model call, enforces policy as code, and writes the audit narrative your regulator will ask
                        for.
                    </p>
                    <div data-intro className="mt-10 flex flex-wrap gap-3">
                        <Magnetic>
                            <Button asChild size="pill" className="h-12 px-7 text-base">
                                <Link to="/dashboard">Explore the demo</Link>
                            </Button>
                        </Magnetic>
                        <Button asChild size="pill" variant="ghost" className="glass h-12 px-7 text-base hover:bg-white/10">
                            <Link to="/sandbox">Try the Policy Playground</Link>
                        </Button>
                    </div>
                </Container>
            </div>
        </header>
    );
}
