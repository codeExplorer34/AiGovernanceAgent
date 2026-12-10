import type { RefObject } from "react";
import { useMotion } from "../../hooks/useMotion";

const REVEAL_EASE = "power3.out";

/** Cards and rows inside sections, leaving out headline columns and anything nested in a card. */
function findRevealItems(root: HTMLElement): HTMLElement[] {
    const candidates = Array.from(root.querySelectorAll<HTMLElement>("section :is(.grid, ol, ul, dl) > *")).filter(
        (item) => !item.querySelector("h2") && !item.closest("[data-no-reveal]")
    );
    const all = new Set(candidates);
    return candidates.filter((item) => {
        for (let parent = item.parentElement; parent && parent !== root; parent = parent.parentElement) {
            if (all.has(parent)) return false;
        }
        return true;
    });
}

/**
 * Motion shared by every marketing page:
 * headlines marked `data-split` rise line by line, cards arrive in sequence,
 * and images marked `data-parallax` drift slower than the page.
 */
export function usePageMotion(scope: RefObject<HTMLElement | null>): void {
    useMotion(scope, ({ gsap, ScrollTrigger, SplitText }, root) => {
        gsap.utils.toArray<HTMLElement>("[data-split]", root).forEach((heading) => {
            SplitText.create(heading, {
                type: "lines",
                mask: "lines",
                linesClass: "split-line",
                deepSlice: true,
                autoSplit: true,
                onSplit: (split: { lines: Element[] }) =>
                    gsap.from(split.lines, {
                        yPercent: 110,
                        duration: 1.1,
                        ease: "power4.out",
                        stagger: 0.1,
                        scrollTrigger: { trigger: heading, start: "top 88%", once: true },
                    }),
            });
        });

        const items = findRevealItems(root);
        if (items.length > 0) {
            gsap.set(items, { autoAlpha: 0, y: 56 });
            ScrollTrigger.batch(items, {
                start: "top 90%",
                once: true,
                onEnter: (batch) =>
                    gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1, ease: REVEAL_EASE, stagger: 0.09, clearProps: "transform" }),
            });
        }

        gsap.utils.toArray<HTMLElement>("[data-parallax]", root).forEach((image) => {
            gsap.fromTo(
                image,
                { yPercent: -9, scale: 1.2 },
                {
                    yPercent: 9,
                    ease: "none",
                    scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: true },
                }
            );
        });
    });
}
