import React, { useRef } from "react";
import { useMotion } from "../../hooks/useMotion";
import { cn } from "../../lib/utils";
import { photo, type PhotoName } from "../../lib/photos";
import { Container, Eyebrow } from "./Section";
import { ShaderBackdrop } from "./ShaderBackdrop";

/** The WebGL rays (and the ogl library under them) load on their own, after the page has painted */
const LightRays = React.lazy(() => import("../ui/LightRays"));

interface PageHeroProps {
    eyebrow: string;
    title: string;
    quiet: string;
    lead: string;
    /** Background photo. Leave out for tool pages, where the tool should start sooner */
    image?: PhotoName;
    imagePosition?: string;
    /** Shorter photo hero, for tool pages where the tool should start sooner */
    compact?: boolean;
    children?: React.ReactNode;
}

/** Opening block for every page except the landing page. */
export function PageHero({ eyebrow, title, quiet, lead, image, imagePosition = "center 70%", compact = false, children }: PageHeroProps) {
    const ref = useRef<HTMLElement>(null);

    useMotion(ref, ({ gsap }, header) => {
        gsap.from("[data-intro]", { autoAlpha: 0, y: 28, duration: 1.1, ease: "power3.out", stagger: 0.12, delay: 0.35 });
        gsap.to("[data-copy]", {
            yPercent: 28,
            autoAlpha: 0,
            ease: "none",
            scrollTrigger: { trigger: header, start: "top top", end: "bottom 15%", scrub: true },
        });
    });

    return (
        <header
            ref={ref}
            className={cn(
                "relative flex",
                image
                    ? cn("overflow-hidden min-h-[34rem] items-end pb-16 pt-32 md:pb-24", compact ? "md:min-h-[64svh]" : "md:min-h-[86svh]")
                    : "pb-12 pt-32 md:pt-40"
            )}
        >
            {image && (
                <>
                    <img
                        {...photo(image)}
                        {...{ fetchpriority: "high" }}
                        alt=""
                        data-parallax
                        className="absolute inset-0 h-full w-full object-cover"
                        style={{ objectPosition: imagePosition }}
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20"
                    />
                </>
            )}
            {!image && (
                <ShaderBackdrop className="bottom-auto h-[52rem] [mask-image:linear-gradient(black_40%,transparent)]">
                    <React.Suspense fallback={null}>
                    <LightRays
                        raysOrigin="top-right"
                        raysColor="#e98a52"
                        raysSpeed={0.7}
                        lightSpread={1.6}
                        rayLength={2.6}
                        mouseInfluence={0.12}
                        noiseAmount={0.06}
                    />
                    </React.Suspense>
                </ShaderBackdrop>
            )}
            <Container className="relative">
                <div data-copy>
                    <div data-intro>
                        <Eyebrow className={image && "text-ember-soft"}>{eyebrow}</Eyebrow>
                    </div>
                    <h1 data-split className="max-w-[60rem] text-[clamp(2.75rem,6.4vw,5.75rem)]">
                        {title} <span className={image ? "text-[#b9c4d2]" : "text-subtle"}>{quiet}</span>
                    </h1>
                    <p data-intro className={cn("mt-6 max-w-[38rem] text-lg", image ? "text-[#d3dae3]" : "text-muted-foreground")}>{lead}</p>
                    {children && <div data-intro className="mt-9 flex flex-wrap gap-3">{children}</div>}
                </div>
            </Container>
        </header>
    );
}
