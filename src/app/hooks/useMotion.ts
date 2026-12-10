import { useLayoutEffect, type RefObject } from "react";
import { registerGsap } from "../lib/gsap";

type Motion = ReturnType<typeof registerGsap>;

/**
 * Runs GSAP code scoped to one element and reverts it on unmount.
 * Skipped entirely for people who ask for reduced motion, so markup must read well without it.
 */
export function useMotion(scope: RefObject<HTMLElement | null>, setup: (motion: Motion, element: HTMLElement) => void | (() => void)): void {
    useLayoutEffect(() => {
        const element = scope.current;
        if (!element) return;

        const motion = registerGsap();
        const media = motion.gsap.matchMedia(element);
        media.add("(prefers-reduced-motion: no-preference)", () => setup(motion, element));
        return () => media.revert();
        // The setup reads the DOM once; scenes don't depend on props
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
}
