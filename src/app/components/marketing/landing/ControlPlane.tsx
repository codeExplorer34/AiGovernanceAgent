import React from "react";
import { Link } from "react-router-dom";
import { cn } from "../../../lib/utils";
import { Section, SectionHeading } from "../Section";

const CAPABILITIES = [
    { title: "Executive dashboard", text: "Requests, decisions, risk posture and a single Governance Score." },
    { title: "Audit narratives", text: "Plain-language reasoning for every allowed, flagged or blocked event." },
    { title: "Policy enforcement", text: "Rules mapped to GDPR, SOX, HIPAA and GLBA, with violation tracking." },
    { title: "Shadow AI detection", text: "Unapproved tools, extensions and API keys, attributed to a person." },
    { title: "Audit logs & reports", text: "A hash-chained trail that shows edits, with retention settings and CSV export." },
    { title: "Risk calculator", text: "Estimate liability and risk reduction, weighted for your industry." },
    { title: "Shadow MCP inventory", text: "MCP servers found on laptops and in repos, with what they reach and who approved them." },
    { title: "Vendor proof", text: "Each AI vendor scored on Minimise, Mediate, Contain and Verify, with canary probes." },
    { title: "Deletion tracking", text: "Requests followed to where the data sits, from received to verified." },
];

const COLUMNS = 3;
/** Index where the last row starts, for a grid of the given column count */
const lastRowStart = (count: number, columns: number) => count - (count % columns || columns);

export function ControlPlane() {
    return (
        <Section>
            <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionHeading
                    eyebrow="One control plane"
                    title="Risk, security and audit."
                    quiet="Finally looking at the same screen."
                />
                <Link
                    to="/dashboard"
                    className="rounded-sm text-[0.9375rem] text-ember-soft underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                    Every team. One source of truth. Explore the live demo <span aria-hidden="true">→</span>
                </Link>
            </div>
            <ol className="mt-12 grid border-t border-white/[0.14] sm:grid-cols-2 lg:grid-cols-3">
                {CAPABILITIES.map(({ title, text }, index) => {
                    const firstInRow = index % COLUMNS === 0;
                    return (
                        <li
                            key={title}
                            className={cn(
                                "border-white/[0.08] py-6 lg:px-6",
                                index < CAPABILITIES.length - 1 && "border-b",
                                index >= lastRowStart(CAPABILITIES.length, 2) ? "sm:border-b-0" : "sm:border-b",
                                index >= lastRowStart(CAPABILITIES.length, COLUMNS) ? "lg:border-b-0" : "lg:border-b",
                                index % 2 === 1 ? "sm:border-l sm:pl-6" : "sm:pr-6",
                                firstInRow ? "lg:border-l-0 lg:pl-0" : "lg:border-l",
                                (index + 1) % COLUMNS === 0 && "lg:pr-0"
                            )}
                        >
                            <span className="font-mono text-xs text-ember">{String(index + 1).padStart(2, "0")}</span>
                            <h3 className="mt-1.5 font-sans text-lg font-medium tracking-normal">{title}</h3>
                            <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
                        </li>
                    );
                })}
            </ol>
        </Section>
    );
}
