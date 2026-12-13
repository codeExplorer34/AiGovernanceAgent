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
        text: "Frameworks mapped out of the box:",
        point: "GDPR, SOX, HIPAA, GLBA and your internal IP controls.",
    },
];

const COUNT_DURATION = 1.4;

/** Three numbers that frame the product, as compact cards that count up once they scroll into view. */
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
        <Section className="py-14 md:py-20">
            <dl ref={listRef} aria-label="SURO in numbers" className="grid gap-4 md:grid-cols-3">
                {FACTS.map((fact) => (
                    <div
                        key={fact.value}
                        className="flex items-center gap-5 rounded-[1.25rem] border border-white/[0.1] bg-card/70 px-6 py-5"
                    >
                        <dt
                            data-count={fact.value}
                            data-suffix={fact.suffix}
                            className={`min-w-[3.5rem] font-serif text-[3.5rem] leading-none tracking-tight tabular-nums ${fact.accent ? "min-w-[6.5rem] text-ember-soft" : ""}`}
                        >
                            {fact.value}
                            {fact.suffix}
                        </dt>
                        <dd className="text-sm text-muted-foreground">
                            {fact.text} <span className="text-foreground">{fact.point}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </Section>
    );
}
