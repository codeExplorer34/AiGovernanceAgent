import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, type Location } from "react-router-dom";
import { registerGsap } from "../../lib/gsap";
import { isIntroPlaying } from "../../lib/intro";
import { isDashboard, preloadPage } from "../../routes";
import { useScrollControls } from "./SmoothScrollProvider";

const STRIP_COUNT = 12;
const STRIP_FROM = [233, 119, 63];
const STRIP_TO = [194, 80, 31];

function stripColour(index: number): string {
    const t = index / (STRIP_COUNT - 1);
    const [r, g, b] = STRIP_FROM.map((from, i) => Math.round(from + (STRIP_TO[i] - from) * t));
    return `rgb(${r} ${g} ${b})`;
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Whether going from one address to another changes the page, rather than a hash, a filter or a dashboard view */
function changesPage(from: Location, to: Location): boolean {
    if (from.pathname === to.pathname) return false;
    return !(isDashboard(from.pathname) && isDashboard(to.pathname));
}

interface PageTransitionProps {
    /** Renders the routes for the location currently on screen, which trails the address bar while the strips cover */
    children: (location: Location) => React.ReactNode;
}

/**
 * Route changes play the loading screen's ember strips, shortened: the strips cover the outgoing page
 * where it stands, the next page loads and starts at the top, then the strips draw back to reveal it.
 * Reduced motion gets a short cross-fade instead.
 */
export function PageTransition({ children }: PageTransitionProps) {
    const location = useLocation();
    const [shown, setShown] = useState(location);
    const latest = useRef(location);
    const busy = useRef(false);
    const revealNext = useRef<(() => void) | null>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const { scrollTo } = useScrollControls();

    latest.current = location;

    useEffect(() => {
        if (location.key === shown.key || busy.current) return;
        if (!changesPage(shown, location) || isIntroPlaying() || !overlayRef.current) {
            setShown(location);
            return;
        }

        busy.current = true;
        const overlay = overlayRef.current;
        const { gsap } = registerGsap();
        const strips = overlay.querySelectorAll("[data-strip]");
        const fade = overlay.querySelector("[data-fade]");
        const reduced = prefersReducedMotion();
        gsap.set(overlay, { pointerEvents: "auto" });

        const cover = reduced
            ? gsap.fromTo(fade, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: "power1.out" })
            : gsap.fromTo(
                  strips,
                  { scaleX: 0, transformOrigin: "left" },
                  { scaleX: 1, duration: 0.28, ease: "power3.inOut", stagger: 0.014 }
              );

        Promise.all([cover.then(), preloadPage(location.pathname)]).then(() => {
            revealNext.current = () => {
                const reveal = reduced
                    ? gsap.to(fade, { autoAlpha: 0, duration: 0.22, ease: "power1.in" })
                    : gsap
                          .timeline()
                          .set(strips, { transformOrigin: "right" })
                          .to(strips, { scaleX: 0, duration: 0.34, ease: "power3.inOut", stagger: 0.014 });
                reveal.then(() => {
                    gsap.set(overlay, { pointerEvents: "none" });
                    busy.current = false;
                    // Someone navigated again while this one ran: catch up to where they are now
                    if (latest.current.key !== location.key) setShown((current) => ({ ...current }));
                });
            };
            setShown(latest.current);
        });
        // Runs once per address; `shown` is read as it was when the address changed
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.key]);

    // The new page is on screen but still covered: start it at the top, hand focus to it, then reveal
    useLayoutEffect(() => {
        if (!shown.hash) scrollTo(0, { immediate: true });
        const reveal = revealNext.current;
        if (!reveal) return;
        revealNext.current = null;
        document.getElementById("main")?.focus({ preventScroll: true });
        reveal();
        // Only a page change resets the scroll, not a hash or a dashboard view on the same page
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shown.pathname]);

    // Catch-up after an interrupted transition
    useEffect(() => {
        if (!busy.current && latest.current.key !== shown.key) setShown(latest.current);
    }, [shown]);

    return (
        <>
            {children(shown)}
            <div ref={overlayRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9000] flex">
                {Array.from({ length: STRIP_COUNT }, (_, index) => (
                    <span
                        key={index}
                        data-strip
                        className="-mr-px h-full flex-1 will-change-transform"
                        style={{ backgroundColor: stripColour(index), transform: "scaleX(0)" }}
                    />
                ))}
                <span data-fade className="invisible absolute inset-0 bg-background opacity-0" />
            </div>
        </>
    );
}
