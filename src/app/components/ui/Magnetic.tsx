import React, { useRef } from "react";
import { useMagnetic } from "../../hooks/useMagnetic";

/** Wraps the page's primary call to action so it leans toward a nearby mouse pointer. */
export function Magnetic({ children }: { children: React.ReactNode }) {
    const ref = useRef<HTMLSpanElement>(null);
    useMagnetic(ref);
    return (
        <span ref={ref} className="inline-flex will-change-transform">
            {children}
        </span>
    );
}
