"use client";
import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { useScrollControls, useScrollState } from "../ui/SmoothScrollProvider";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./site";
import { CompanyMenu } from "./CompanyMenu";
import { MobileMenu } from "./MobileMenu";

const SCROLL_THRESHOLD = 50;

export function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { y, progress, direction } = useScrollState();
    const { setLocked } = useScrollControls();
    const location = useLocation();

    const atTop = y < SCROLL_THRESHOLD;
    const isVisible = atTop || mobileOpen || direction !== "down";

    // Close mobile menu on route change
    useEffect(() => {
        setMobileOpen(false);
    }, [location]);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        document.body.style.overflow = mobileOpen ? "hidden" : "";
        setLocked(mobileOpen);
        return () => {
            document.body.style.overflow = "";
            setLocked(false);
        };
    }, [mobileOpen, setLocked]);

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        cn("link-draw transition-colors hover:text-foreground", isActive ? "text-foreground" : "text-[#d3dae3]");

    return (
        <>
            <nav
                aria-label="Main"
                className={cn(
                    "fixed inset-x-0 top-0 z-50 border-b transition-[transform,background-color,border-color] duration-300 ease-out",
                    "backdrop-blur-xl backdrop-saturate-150",
                    atTop && !mobileOpen ? "border-white/[0.06] bg-[rgb(10_13_19/0.35)]" : "border-white/[0.1] bg-[rgb(10_13_19/0.62)]",
                    isVisible ? "translate-y-0" : "-translate-y-full"
                )}
            >
                <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-6 px-5 md:h-[4.5rem] md:px-10">
                    <Link to="/" aria-label="SURO home" className="-ml-1.5 rounded-full p-1.5">
                        <Logo markOnly size={34} />
                    </Link>

                    <div className="hidden items-center gap-8 text-[0.9375rem] lg:flex">
                        {NAV_LINKS.map((link) =>
                            link.to.includes("#") ? (
                                <Link key={link.to} to={link.to} className={linkClass({ isActive: false })}>
                                    {link.label}
                                </Link>
                            ) : (
                                <NavLink key={link.to} to={link.to} className={linkClass}>
                                    {link.label}
                                </NavLink>
                            )
                        )}
                        <CompanyMenu />
                    </div>

                    <div className="flex items-center gap-5">
                        <NavLink to="/contact" className={(state) => cn(linkClass(state), "hidden text-[0.9375rem] lg:block")}>
                            Contact
                        </NavLink>
                        <Button
                            asChild
                            size="pill"
                            className="hidden sm:inline-flex"
                        >
                            <Link to="/dashboard">Explore the demo</Link>
                        </Button>
                        <button
                            type="button"
                            className="flex size-11 items-center justify-center rounded-full border border-white/25 transition-colors hover:bg-white/10 lg:hidden"
                            onClick={() => setMobileOpen((open) => !open)}
                            aria-expanded={mobileOpen}
                            aria-controls="mobile-menu"
                            aria-label={mobileOpen ? "Close menu" : "Open menu"}
                        >
                            {mobileOpen ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
                        </button>
                    </div>
                </div>
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px origin-left bg-ember"
                    style={{ transform: `scaleX(${progress})` }}
                />
            </nav>

            <MobileMenu open={mobileOpen} />
        </>
    );
}

export default Navbar;
