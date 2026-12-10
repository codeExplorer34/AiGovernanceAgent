import React from "react";
import { cn } from "../../lib/utils";

interface LogoProps {
    className?: string;
    markOnly?: boolean;
}

export function Logo({ className, markOnly = false }: LogoProps) {
    return (
        <span className={cn("inline-flex items-center gap-2.5 text-xl font-semibold tracking-[0.12em]", className)}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="9.5" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="11" cy="11" r="3" fill="var(--ember)" />
            </svg>
            {!markOnly && "SURO"}
        </span>
    );
}
