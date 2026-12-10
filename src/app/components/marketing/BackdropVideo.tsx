import React, { useEffect, useRef } from "react";
import { cn } from "../../lib/utils";
import { usePrefersReducedMotion } from "../../hooks/useMediaQuery";

interface BackdropVideoProps {
    src: string;
    poster?: string;
    className?: string;
}

/** Silent looping background film. Plays only while on screen; with reduced motion the poster stands in. */
export function BackdropVideo({ src, poster, className }: BackdropVideoProps) {
    const ref = useRef<HTMLVideoElement>(null);
    const prefersReducedMotion = usePrefersReducedMotion();

    useEffect(() => {
        const video = ref.current;
        if (!video || prefersReducedMotion) return;
        video.muted = true;

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                // Browsers may refuse autoplay (battery saver, for one); the poster stays up then
                video.play().catch(() => undefined);
            } else {
                video.pause();
            }
        });
        observer.observe(video);
        return () => observer.disconnect();
    }, [prefersReducedMotion]);

    return (
        <video
            ref={ref}
            src={prefersReducedMotion ? undefined : src}
            poster={poster}
            muted
            loop
            playsInline
            preload={poster ? "auto" : "metadata"}
            aria-hidden="true"
            tabIndex={-1}
            className={cn("absolute inset-0 h-full w-full object-cover", className)}
        />
    );
}
