import React, { useLayoutEffect, useRef, useState } from "react";
import { registerGsap } from "../../lib/gsap";
import { isIntroPlaying, markIntroSeen, releaseIntro } from "../../lib/intro";

const STRIP_COUNT = 20;
const FONT_WAIT_MS = 1200;
const EMBER = "#E98A52";

// The wipe runs from bright ember on the left to deep ember on the right
const STRIP_FROM = [233, 119, 63];
const STRIP_TO = [194, 80, 31];

function stripColour(index: number): string {
    const t = index / (STRIP_COUNT - 1);
    const [r, g, b] = STRIP_FROM.map((from, i) => Math.round(from + (STRIP_TO[i] - from) * t));
    return `rgb(${r} ${g} ${b})`;
}

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

/** Holds the page still while the intro covers it; Lenis listens on window, so stop events first. */
function lockScroll(): () => void {
    const block = (event: Event) => {
        if (event instanceof KeyboardEvent && !SCROLL_KEYS.has(event.key)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
    };
    const options = { capture: true, passive: false } as const;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    window.addEventListener("wheel", block, options);
    window.addEventListener("touchmove", block, options);
    window.addEventListener("keydown", block, options);
    return () => {
        root.style.overflow = previousOverflow;
        window.removeEventListener("wheel", block, options);
        window.removeEventListener("touchmove", block, options);
        window.removeEventListener("keydown", block, options);
    };
}

function waitForFonts(): Promise<void> {
    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, FONT_WAIT_MS));
    const fonts = document.fonts?.ready.then(() => undefined) ?? Promise.resolve();
    return Promise.race([fonts, timeout]);
}

/**
 * First-visit loading screen: the SURO icon draws itself in ember, the name rises
 * in the hero's serif, then ember strips sweep across and draw back to reveal the site.
 * Shown once per browser; skipped for reduced motion.
 */
export function IntroLoader() {
    const [visible, setVisible] = useState(isIntroPlaying);
    const rootRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!visible || !root) return;

        const { gsap } = registerGsap();
        const unlock = lockScroll();
        let cancelled = false;

        const ring = root.querySelector("[data-ring]");
        const horizon = root.querySelector("[data-horizon]");
        const sun = root.querySelector("[data-sun]");
        const letters = root.querySelectorAll("[data-letter]");
        const meter = root.querySelector("[data-meter]");
        const stage = root.querySelector("[data-stage]");
        const strips = root.querySelectorAll("[data-strip]");

        gsap.set([ring, horizon], { strokeDashoffset: 1 });
        gsap.set(sun, { scale: 0, transformOrigin: "50% 50%" });
        gsap.set(letters, { yPercent: 115 });
        gsap.set(meter, { scaleX: 0, transformOrigin: "left" });
        gsap.set(strips, { scaleX: 0, transformOrigin: "left" });

        const finish = () => {
            markIntroSeen();
            unlock();
            setVisible(false);
        };

        const timeline = gsap.timeline({ paused: true, onComplete: finish });
        timeline
            .to(ring, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" }, 0)
            .to(horizon, { strokeDashoffset: 0, duration: 0.7, ease: "power3.inOut" }, 0.55)
            .to(sun, { scale: 1, duration: 0.7, ease: "back.out(2.2)" }, 1.05)
            .to(letters, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.07 }, 0.45)
            .to(meter, { scaleX: 1, duration: 1.7, ease: "power1.inOut" }, 0.3)
            // the transition from the page-transition code: strips cover, then draw back to the right
            .to(strips, { scaleX: 1, duration: 0.55, ease: "power3.inOut", stagger: 0.02 }, 2.15)
            .set(stage, { autoAlpha: 0 })
            .set(root, { backgroundColor: "transparent" })
            .call(releaseIntro)
            .set(strips, { transformOrigin: "right" })
            .to(strips, { scaleX: 0, duration: 0.65, ease: "power3.inOut", stagger: 0.02 });

        waitForFonts().then(() => {
            if (!cancelled) timeline.play();
        });

        return () => {
            cancelled = true;
            timeline.kill();
            unlock();
        };
    }, [visible]);

    if (!visible) return null;

    return (
        <div ref={rootRef} role="status" aria-label="Loading SURO" className="fixed inset-0 z-[10000] bg-[#0A0D13] text-[#F3F5F8]">
            <div
                data-stage
                className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(233,138,82,0.14),transparent_70%)]"
            >
                <div className="flex items-center gap-3.5">
                    <svg width="44" height="44" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                        <circle
                            data-ring
                            cx="60"
                            cy="60"
                            r="52"
                            stroke={EMBER}
                            strokeWidth="6"
                            strokeLinecap="round"
                            pathLength={1}
                            strokeDasharray="1 1"
                            transform="rotate(-90 60 60)"
                        />
                        <line
                            data-horizon
                            x1="11"
                            y1="76.6"
                            x2="109"
                            y2="76.6"
                            stroke={EMBER}
                            strokeWidth="6"
                            strokeLinecap="round"
                            pathLength={1}
                            strokeDasharray="1 1"
                        />
                        <circle data-sun cx="72.5" cy="66" r="8.3" fill="#F4B78F" />
                    </svg>

                    <p
                        className="overflow-hidden font-[family-name:var(--font-display)] text-[2.75rem] font-normal leading-none tracking-[0.04em]"
                        aria-hidden="true"
                    >
                        {"SURO".split("").map((letter, index) => (
                            <span key={index} data-letter className="inline-block will-change-transform">
                                {letter}
                            </span>
                        ))}
                    </p>
                </div>

                <span aria-hidden="true" className="block h-px w-36 overflow-hidden bg-white/10">
                    <span data-meter className="block h-full w-full bg-[#E98A52]" />
                </span>
            </div>

            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
                {Array.from({ length: STRIP_COUNT }, (_, index) => (
                    <span
                        key={index}
                        data-strip
                        className="-mr-px h-full flex-1 will-change-transform"
                        style={{ backgroundColor: stripColour(index), transform: "scaleX(0)" }}
                    />
                ))}
            </div>
        </div>
    );
}
