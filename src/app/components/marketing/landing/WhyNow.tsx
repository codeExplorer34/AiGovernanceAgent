import React, { useRef } from "react";
import { useMotion } from "../../../hooks/useMotion";
import { Section } from "../Section";

interface Fact {
    value: number;
    suffix?: string;
    text: string;
    point: string;
    accent?: boolean;
}

const FACTS: readonly Fact[] = [
    {
        value: 30,
        suffix: "s",
        text: "The time it should take to answer a regulator's \"why\".",
        point: "SURO is designed around it.",
        accent: true,
    },
    {
        value: 3,
        text: "Outcomes for every request, each with a reason in plain language:",
        point: "allowed, flagged or blocked.",
    },
    {
        value: 5,
        text: "Frameworks the sample policies map to:",
        point: "GDPR, SOX, HIPAA, GLBA and internal IP controls.",
    },
];

const COUNT_DURATION = 1.4;

/** Three numbers that frame the product, side by side in one row: a large serif numeral above the sentence it supports, counting up once in view. Keep this row horizontal. */
export function WhyNow() {
    const listRef = useRef<HTMLDListElement>(null);

    // Markup holds the final numbers, so reduced motion (where this never runs) still reads correctly
    useMotion(listRef, ({ gsap }, list) => {
        const figures = gsap.utils.toArray<HTMLElement>("[data-count]", list);
        figures.forEach((figure) => {
            const target = Number(figure.dataset.count);
            const suffix = figure.dataset.suffix ?? "";
            const counter = { value: 0 };
            figure.textContent = `0${suffix}`;
            gsap.to(counter, {
                value: target,
                duration: COUNT_DURATION,
                ease: "power3.out",
                scrollTrigger: { trigger: list, start: "top 70%", once: true },
                onUpdate: () => {
                    figure.textContent = `${Math.round(counter.value)}${suffix}`;
                },
            });
        });
    });

    return (
        <Section className="py-14 md:py-24">
            <dl ref={listRef} aria-label="SURO in numbers" className="grid border-y border-white/[0.12] sm:grid-cols-3">
                {FACTS.map((fact) => (
                    <div
                        key={fact.value}
                        className="flex flex-col gap-5 border-white/[0.12] py-8 [&:not(:first-child)]:border-t sm:px-6 sm:py-10 sm:first:pl-0 sm:last:pr-0 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-t-0 lg:px-10 lg:py-12"
                    >
                        <dt
                            data-count={fact.value}
                            data-suffix={fact.suffix}
                            className={`font-serif text-[clamp(3.5rem,7vw,6.5rem)] font-light leading-[0.85] tracking-[-0.04em] tabular-nums ${fact.accent ? "text-ember-soft" : "text-foreground"}`}
                        >
                            {fact.value}
                            {fact.suffix}
                        </dt>
                        <dd className="max-w-[22rem] text-[clamp(1rem,1.4vw,1.25rem)] leading-snug text-muted-foreground">
                            {fact.text} <span className="text-foreground">{fact.point}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </Section>
    );
}
