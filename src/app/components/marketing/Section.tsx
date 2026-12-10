import React from "react";
import { cn } from "../../lib/utils";

interface ContainerProps {
    children: React.ReactNode;
    className?: string;
}

export function Container({ children, className }: ContainerProps) {
    return <div className={cn("mx-auto w-full max-w-[1200px] px-5 md:px-10", className)}>{children}</div>;
}

interface SectionProps extends ContainerProps {
    id?: string;
    /** `raised` sits one surface step above the page */
    tone?: "page" | "raised";
    /** Decorative layer behind the content, such as a ShaderBackdrop */
    backdrop?: React.ReactNode;
}

export function Section({ id, tone = "page", backdrop, children, className }: SectionProps) {
    return (
        <section id={id} className={cn("scroll-mt-16 py-20 md:py-32", tone === "raised" && "bg-surface", backdrop && "relative overflow-hidden", className)}>
            {backdrop}
            <Container className={backdrop ? "relative" : undefined}>{children}</Container>
        </section>
    );
}

export function Eyebrow({ children, className }: ContainerProps) {
    return (
        <p className={cn("mb-5 text-[0.8125rem] font-medium uppercase tracking-[0.08em] text-ember", className)}>
            {children}
        </p>
    );
}

interface SectionHeadingProps {
    eyebrow?: string;
    title: string;
    /** Second half of the headline, set in the quieter text colour */
    quiet?: string;
    align?: "left" | "center";
    className?: string;
}

export function SectionHeading({ eyebrow, title, quiet, align = "left", className }: SectionHeadingProps) {
    return (
        <div className={cn("max-w-[45rem]", align === "center" && "mx-auto text-center", className)}>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2 data-split>
                {title} {quiet && <span className="text-subtle">{quiet}</span>}
            </h2>
        </div>
    );
}
