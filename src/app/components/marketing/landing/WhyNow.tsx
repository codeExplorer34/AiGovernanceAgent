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

/** Three numbers that frame the product, set as editorial lines: a large serif numeral beside the sentence it supports, counting up once in view. */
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
            <dl ref={listRef} aria-label="SURO in numbers" className="border-b border-white/[0.12]">
                {FACTS.map((fact) => (
                    <div
                        key={fact.value}
                        className="grid grid-cols-[minmax(5.5rem,auto)_1fr] items-baseline gap-x-6 border-t border-white/[0.12] py-7 sm:gap-x-12 md:grid-cols-[14rem_1fr] md:py-9"
                    >
                        <dt
                            data-count={fact.value}
                            data-suffix={fact.suffix}
                            className={`font-serif text-[clamp(4rem,9vw,7.5rem)] font-light leading-[0.85] tracking-[-0.04em] tabular-nums ${fact.accent ? "text-ember-soft" : "text-foreground"}`}
                        >
                            {fact.value}
                            {fact.suffix}
                        </dt>
                        <dd className="max-w-[34rem] text-[clamp(1.125rem,1.8vw,1.5rem)] leading-snug text-muted-foreground">
                            {fact.text} <span className="text-foreground">{fact.point}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </Section>
    );
}
