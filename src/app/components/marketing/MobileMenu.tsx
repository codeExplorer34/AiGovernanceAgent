import React, { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { registerGsap } from "../../lib/gsap";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { COMPANY_LINKS, NAV_LINKS } from "./site";

const STRIP_COUNT = 8;

interface MobileMenuProps {
    open: boolean;
}

const PRIMARY = [...NAV_LINKS, { to: "/contact", label: "Contact" }];

/**
 * Full-screen menu below the lg breakpoint. Dark strips sweep in like the page transition,
 * the links rise line by line, and the ember "Explore the demo" arrives last.
 */
export function MobileMenu({ open }: MobileMenuProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const timeline = useRef<gsap.core.Timeline>();
    const { pathname } = useLocation();

    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        const { gsap } = registerGsap();
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const tl = gsap.timeline({ paused: true });
        tl.set(root, { autoAlpha: 1 });
        if (reduced) {
            tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.15 });
        } else {
            tl.fromTo("[data-menu-strip]", { scaleY: 0 }, { scaleY: 1, duration: 0.42, ease: "power3.inOut", stagger: 0.03 }, 0)
                .fromTo("[data-menu-line]", { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: "power4.out", stagger: 0.045 }, 0.3)
                .fromTo("[data-menu-fade]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.55);
        }
        tl.eventCallback("onReverseComplete", () => {
            gsap.set(root, { autoAlpha: 0 });
        });
        gsap.set(root, { autoAlpha: 0 });
        timeline.current = tl;
        return () => {
            tl.kill();
        };
    }, []);

    useLayoutEffect(() => {
        const tl = timeline.current;
        if (!tl) return;
        if (open) tl.timeScale(1).play();
        else tl.timeScale(1.8).reverse();
    }, [open]);

    return (
        <div
            ref={rootRef}
            id="mobile-menu"
            aria-hidden={!open}
            {...(open ? {} : { inert: "" })}
            className="invisible fixed inset-0 z-40 lg:hidden"
        >
            <div aria-hidden="true" className="absolute inset-0 flex">
                {Array.from({ length: STRIP_COUNT }, (_, index) => (
                    <span key={index} data-menu-strip className="-mr-px h-full flex-1 origin-top bg-background" />
                ))}
            </div>
            <div className="relative flex h-full flex-col overflow-y-auto px-6 pb-8 pt-28">
                <nav aria-label="Mobile">
                    <ul>
                        {PRIMARY.map((link) => (
                            <li key={link.to} className="overflow-hidden border-b border-white/[0.1]">
                                <Link
                                    data-menu-line
                                    to={link.to}
                                    aria-current={pathname === link.to ? "page" : undefined}
                                    className="block py-3.5 font-serif text-[2rem] leading-tight aria-[current=page]:text-ember-soft"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <p data-menu-fade className="mt-8 font-mono text-xs uppercase tracking-[0.08em] text-subtle">
                        Company
                    </p>
                    <ul className="mt-2 grid grid-cols-2 gap-x-6">
                        {COMPANY_LINKS.map((link) => (
                            <li key={link.to} className="overflow-hidden">
                                <Link
                                    data-menu-line
                                    to={link.to}
                                    aria-current={pathname === link.to ? "page" : undefined}
                                    className={cn("block py-2.5 text-[1.0625rem] text-[#d3dae3]", "aria-[current=page]:text-ember-soft")}
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div data-menu-fade className="mt-auto pt-10">
                    <Button asChild size="pill" className="h-14 w-full text-base">
                        <Link to="/dashboard">Explore the demo</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
