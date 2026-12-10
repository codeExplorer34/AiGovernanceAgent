"use client";
import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { useScrollControls, useScrollState } from "../ui/SmoothScrollProvider";
import { Container } from "./Section";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./site";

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
        cn("transition-colors hover:text-foreground", isActive ? "text-foreground" : "text-[#d3dae3]");

    return (
        <>
            <nav
                aria-label="Main"
                className={cn(
                    "fixed inset-x-0 top-0 z-50 border-b transition-[transform,background-color,border-color] duration-300 ease-out",
                    isVisible ? "translate-y-0" : "-translate-y-full",
                    atTop && !mobileOpen ? "border-transparent" : "border-border bg-background/90 backdrop-blur-md"
                )}
            >
                <Container className="flex h-[4.5rem] items-center justify-between gap-6">
                    <Link to="/" aria-label="SURO home">
                        <Logo />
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
                    </div>

                    <div className="flex items-center gap-5">
                        <NavLink to="/contact" className={(state) => cn(linkClass(state), "hidden text-[0.9375rem] lg:block")}>
                            Contact
                        </NavLink>
                        <Button
                            asChild
                            size="pill"
                            variant="outline"
                            className="hidden border-white/35 hover:bg-white/10 sm:inline-flex"
                        >
                            <Link to="/dashboard">View demo</Link>
                        </Button>
                        <button
                            type="button"
                            className="flex size-11 items-center justify-center rounded-full border border-white/25 transition-colors hover:bg-white/10 lg:hidden"
                            onClick={() => setMobileOpen((open) => !open)}
                            aria-expanded={mobileOpen}
                            aria-label={mobileOpen ? "Close menu" : "Open menu"}
                        >
                            {mobileOpen ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
                        </button>
                    </div>
                </Container>
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-px origin-left bg-ember"
                    style={{ transform: `scaleX(${progress})` }}
                />
            </nav>

            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-0 top-[4.5rem] z-40 flex flex-col overflow-y-auto bg-background px-5 pb-8 pt-4 lg:hidden"
                    >
                        {[...NAV_LINKS, { to: "/contact", label: "Contact" }].map((link) => (
                            <Link key={link.to} to={link.to} className="border-b border-border py-4 font-serif text-2xl">
                                {link.label}
                            </Link>
                        ))}
                        <Button asChild size="pill" className="mt-8">
                            <Link to="/dashboard">View demo</Link>
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

export default Navbar;
