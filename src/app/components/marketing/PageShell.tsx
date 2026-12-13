import React, { useRef } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { usePageMotion } from "./usePageMotion";
import { SkipLink } from "../ui/SkipLink";

/** Navbar, page body and footer, shared by every marketing page. */
interface PageShellProps {
    children: React.ReactNode;
    /** Closing call to action rendered on the footer photo, usually a ClosingCta */
    closing?: React.ReactNode;
}

export function PageShell({ children, closing }: PageShellProps) {
    const mainRef = useRef<HTMLElement>(null);
    usePageMotion(mainRef);

    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Soft dusk and ember light behind the page, so glass panels have something to frost */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_55%_45%_at_12%_30%,rgb(47_102_168/0.16),transparent_70%),radial-gradient(ellipse_45%_40%_at_88%_75%,rgb(233_138_82/0.10),transparent_70%)]"
            />
            <SkipLink />
            <Navbar />
            <main ref={mainRef} id="main" tabIndex={-1} className="relative outline-none">
                {children}
            </main>
            <Footer closing={closing} />
        </div>
    );
}
