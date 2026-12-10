import React from "react";
import { Container } from "./Section";

interface ClosingCtaProps {
    title: string;
    quiet: string;
    text: string;
    children: React.ReactNode;
}

export function ClosingCta({ title, quiet, text, children }: ClosingCtaProps) {
    return (
        <section className="py-20 md:py-28">
            <Container>
                <div className="relative flex min-h-[30rem] items-center overflow-hidden rounded-[1.75rem] border border-border">
                    <img
                        src="/images/redesign/ember-dunes.jpg"
                        alt=""
                        data-parallax
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover object-[center_65%]"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-r from-background/75 via-background/30 to-transparent"
                    />
                    <div className="relative max-w-[40rem] px-6 py-14 md:p-16">
                        <h2 data-split>
                            {title} <span className="text-[#b9c4d2]">{quiet}</span>
                        </h2>
                        <p className="mt-6 max-w-[30rem] text-[1.0625rem] text-[#d3dae3]">{text}</p>
                        <div className="mt-9 flex flex-wrap gap-3">{children}</div>
                    </div>
                </div>
            </Container>
        </section>
    );
}
