import React, { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";
import { COMPANY_LINKS } from "./site";

/** Hover intent: a pointer passing over the trigger doesn't open the menu, and a brief exit doesn't close it */
const OPEN_DELAY_MS = 130;
const CLOSE_DELAY_MS = 160;

/**
 * The navbar's "Company" group: Trust Center, Standards and About.
 * Opens on hover after a short pause, or straight away on click or keyboard; Escape and leaving close it.
 */
export function CompanyMenu() {
    const [open, setOpen] = useState(false);
    const timer = useRef<number>();
    const wrapperRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelId = useId();
    const { pathname } = useLocation();
    const inGroup = COMPANY_LINKS.some((link) => link.to === pathname);

    const schedule = (next: boolean, delay: number) => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setOpen(next), delay);
    };

    useEffect(() => () => window.clearTimeout(timer.current), []);
    useEffect(() => setOpen(false), [pathname]);

    useEffect(() => {
        if (!open) return;
        const handleKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setOpen(false);
            triggerRef.current?.focus();
        };
        const handleOutside = (event: PointerEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
        };
        document.addEventListener("keydown", handleKey);
        document.addEventListener("pointerdown", handleOutside);
        return () => {
            document.removeEventListener("keydown", handleKey);
            document.removeEventListener("pointerdown", handleOutside);
        };
    }, [open]);

    return (
        <div
            ref={wrapperRef}
            className="relative"
            onPointerEnter={(event) => event.pointerType === "mouse" && schedule(true, OPEN_DELAY_MS)}
            onPointerLeave={(event) => event.pointerType === "mouse" && schedule(false, CLOSE_DELAY_MS)}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
            }}
        >
            <button
                ref={triggerRef}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => {
                    window.clearTimeout(timer.current);
                    setOpen((value) => !value);
                }}
                onKeyDown={(event) => {
                    if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setOpen(true);
                        requestAnimationFrame(() => wrapperRef.current?.querySelector<HTMLAnchorElement>("[data-company-link]")?.focus());
                    }
                }}
                className={cn(
                    "link-draw inline-flex items-center gap-1 transition-colors hover:text-foreground",
                    inGroup || open ? "text-foreground" : "text-[#d3dae3]",
                    inGroup && "bg-[length:100%_1px]"
                )}
            >
                Company
                <ChevronDown className={cn("size-3.5 transition-transform duration-300", open && "rotate-180")} strokeWidth={1.75} aria-hidden="true" />
            </button>

            <div
                id={panelId}
                className={cn(
                    "absolute left-1/2 top-full w-[19rem] -translate-x-1/2 pt-5 transition-[opacity,transform,visibility] duration-200 ease-out",
                    open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                )}
            >
                <ul className="glass rounded-[1.25rem] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                    {COMPANY_LINKS.map((link) => (
                        <li key={link.to}>
                            <Link
                                data-company-link
                                to={link.to}
                                aria-current={pathname === link.to ? "page" : undefined}
                                className="group block rounded-xl px-4 py-3 transition-colors hover:bg-white/[0.07] focus-visible:bg-white/[0.07]"
                            >
                                <span className="block text-[0.9375rem] text-foreground group-aria-[current=page]:text-ember-soft">{link.label}</span>
                                <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">{link.text}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
