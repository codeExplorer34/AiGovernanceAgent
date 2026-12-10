import React, { useRef } from "react";
import { useMotion } from "../../../hooks/useMotion";
import { cn } from "../../../lib/utils";

const VERBS = ["Detect", "Analyze", "Enforce", "Explain"];
const COPIES = 4;
const LOOP_SECONDS = 26;

function Row({ className, reverse }: { className?: string; reverse?: boolean }) {
    return (
        <div data-row={reverse ? "reverse" : "forward"} className={cn("flex w-max", className)}>
            {Array.from({ length: COPIES }, (_, copy) => (
                <div key={copy} className="flex shrink-0">
                    {VERBS.map((verb) => (
                        <span key={verb} className="flex items-center pr-[0.35em]">
                            {verb}
                            <span className="ml-[0.35em] size-[0.14em] rounded-full bg-ember" />
                        </span>
                    ))}
                </div>
            ))}
        </div>
    );
}

/** Two counter-running rows that speed up, and turn around, with the scroll. */
export function VerbMarquee() {
    const ref = useRef<HTMLDivElement>(null);

    useMotion(ref, ({ gsap, ScrollTrigger }, root) => {
        const loops = gsap.utils.toArray<HTMLElement>("[data-row]", root).map((row) => {
            const isReverse = row.dataset.row === "reverse";
            const range = [0, -100 / COPIES];
            const [from, to] = isReverse ? [...range].reverse() : range;
            return gsap.fromTo(row, { xPercent: from }, { xPercent: to, duration: LOOP_SECONDS, ease: "none", repeat: -1 });
        });
        // Start deep into the loop so it can also run backwards
        loops.forEach((loop) => loop.totalTime(LOOP_SECONDS * 100));

        const speed = { value: 1 };
        const apply = () => loops.forEach((loop) => loop.timeScale(speed.value));

        ScrollTrigger.create({
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => loops.forEach((loop) => loop.paused(!self.isActive)),
            onUpdate: (self) => {
                const boost = gsap.utils.clamp(-7, 7, self.getVelocity() / 260);
                gsap.killTweensOf(speed);
                speed.value = boost + self.direction;
                apply();
                gsap.to(speed, { value: self.direction, duration: 1.4, ease: "power2.out", onUpdate: apply });
            },
        });
    });

    return (
        <div
            ref={ref}
            aria-hidden="true"
            className="overflow-hidden border-y border-border py-12 font-serif text-[clamp(4rem,11vw,10rem)] leading-[1.05] tracking-[-0.02em] md:py-16"
        >
            <Row />
            <Row reverse className="text-[#2b3646]" />
        </div>
    );
}
