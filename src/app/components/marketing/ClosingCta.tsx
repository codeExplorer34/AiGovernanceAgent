import React from "react";

interface ClosingCtaProps {
    title: string;
    quiet: string;
    text: string;
    children: React.ReactNode;
}

/** Centred closing call to action. Pass it to PageShell's `closing` so it sits on the footer photo. */
export function ClosingCta({ title, quiet, text, children }: ClosingCtaProps) {
    return (
        <div className="mx-auto flex max-w-[56rem] flex-col items-center text-center">
            <h2 data-split>
                {title} <span className="text-ember-soft">{quiet}</span>
            </h2>
            <p className="mt-5 max-w-[36rem] text-[1.0625rem] text-[#d3dae3]">{text}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
        </div>
    );
}
