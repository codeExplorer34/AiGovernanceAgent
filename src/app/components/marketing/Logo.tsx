import React from "react";
import { cn } from "../../lib/utils";

interface LogoProps {
    className?: string;
    /** Show only the icon, without the SURO wordmark */
    markOnly?: boolean;
    /** Icon size in pixels */
    size?: number;
}

/** The SURO icon: a horizon line through a ring, with the ember sun just below it */
export function LogoMark({ size = 24, className }: { size?: number; className?: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true" className={cn("shrink-0", className)}>
            <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="6" />
            <line x1="11" y1="76.6" x2="109" y2="76.6" stroke="currentColor" strokeWidth="6" />
            <circle cx="72.5" cy="66" r="8.3" fill="#E07A45" />
        </svg>
    );
}

export function Logo({ className, markOnly = false, size }: LogoProps) {
    return (
        <span className={cn("inline-flex items-center gap-2.5 text-xl font-semibold tracking-[0.12em]", className)}>
            <LogoMark size={size} />
            {markOnly ? <span className="sr-only">SURO</span> : "SURO"}
        </span>
    );
}
