import React, { useRef } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { usePageMotion } from "./usePageMotion";

/** Navbar, page body and footer, shared by every marketing page. */
export function PageShell({ children }: { children: React.ReactNode }) {
    const mainRef = useRef<HTMLElement>(null);
    usePageMotion(mainRef);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <main ref={mainRef}>{children}</main>
            <Footer />
        </div>
    );
}
