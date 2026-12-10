import React, { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";
import { usePrefersReducedMotion } from "../../hooks/useMediaQuery";

interface ShaderBackdropProps {
    children: React.ReactNode;
    className?: string;
}

function supportsWebgl(): boolean {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
}

/** Holds a WebGL background and runs it only while it is on screen. */
export function ShaderBackdrop({ children, className }: ShaderBackdropProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [isActive, setIsActive] = useState(false);
    const prefersReducedMotion = usePrefersReducedMotion();

    useEffect(() => {
        const node = ref.current;
        if (!node || prefersReducedMotion || !supportsWebgl()) {
            setIsActive(false);
            return;
        }
        const observer = new IntersectionObserver(([entry]) => setIsActive(entry.isIntersecting), { rootMargin: "100px" });
        observer.observe(node);
        return () => observer.disconnect();
    }, [prefersReducedMotion]);

    return (
        <div ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)}>
            {isActive && children}
        </div>
    );
}
