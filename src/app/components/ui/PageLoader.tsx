import React from "react";
import { Logo } from "../marketing/Logo";

/** Shown while a lazy-loaded page is on its way. */
export function PageLoader() {
    return (
        <div role="status" className="flex min-h-screen items-center justify-center bg-background text-foreground">
            <Logo className="duration-500 animate-in fade-in motion-reduce:animate-none" />
            <span className="sr-only">Loading</span>
        </div>
    );
}
