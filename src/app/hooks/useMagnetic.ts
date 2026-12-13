import { useEffect, type RefObject } from "react";
import { registerGsap } from "../lib/gsap";

const PULL = 0.28;
const RANGE_PX = 70;

/** A light pull toward the pointer, for the page's primary call to action only. Mouse users without reduced motion. */
export function useMagnetic(target: RefObject<HTMLElement | null>): void {
    useEffect(() => {
        const element = target.current;
        const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!element || !finePointer || reduced) return;

        const { gsap } = registerGsap();
        const moveX = gsap.quickTo(element, "x", { duration: 0.5, ease: "power3.out" });
        const moveY = gsap.quickTo(element, "y", { duration: 0.5, ease: "power3.out" });

        const handleMove = (event: PointerEvent) => {
            const box = element.getBoundingClientRect();
            const dx = event.clientX - (box.left + box.width / 2);
            const dy = event.clientY - (box.top + box.height / 2);
            const near = Math.abs(dx) < box.width / 2 + RANGE_PX && Math.abs(dy) < box.height / 2 + RANGE_PX;
            moveX(near ? dx * PULL : 0);
            moveY(near ? dy * PULL : 0);
        };
        window.addEventListener("pointermove", handleMove, { passive: true });
        return () => {
            window.removeEventListener("pointermove", handleMove);
            gsap.set(element, { x: 0, y: 0 });
        };
    }, [target]);
}
