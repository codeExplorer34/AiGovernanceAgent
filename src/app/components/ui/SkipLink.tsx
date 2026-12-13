import React from "react";

/** First stop for keyboard users: jumps past the navigation to the page's main content. */
export function SkipLink() {
    return (
        <a
            href="#main"
            onClick={(event) => {
                event.preventDefault();
                const main = document.getElementById("main");
                main?.focus({ preventScroll: true });
                main?.scrollIntoView({ block: "start" });
            }}
            className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background shadow-lg transition-transform focus-visible:translate-y-0"
        >
            Skip to content
        </a>
    );
}
