import React from "react";
import { Sparkles, X } from "lucide-react";
import { cn } from "../../lib/utils";
import type { ApprovalStep } from "../security-types";
import { Chip, type Tone, initialsOf } from "./ui";
import { RelativeTime } from "./RelativeTime";

/**
 * The workspace pieces from the reference design: sub-tabs with counts, a list beside a
 * detail panel, approval chains, stat tiles, an insight note and a stacked bar.
 */

export interface SubTab<T extends string> {
    id: T;
    label: string;
    count?: number;
}

export function SubTabs<T extends string>({ tabs, value, onChange, label }: { tabs: readonly SubTab<T>[]; value: T; onChange: (id: T) => void; label: string }) {
    return (
        <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
            {tabs.map((tab) => {
                const active = tab.id === value;
                return (
                    <button
                        key={tab.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => onChange(tab.id)}
                        className={cn(
                            "flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]",
                            active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        {tab.label}
                        {tab.count !== undefined && (
                            <span className={cn("flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums", active ? "bg-foreground text-background" : "bg-[var(--d-surface)] text-[var(--d-text-2)]")}>
                                {tab.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

/** Sub-tabs on the left, filters and the primary action on the right */
export function Toolbar({ children }: { children: React.ReactNode }) {
    return <div className="flex flex-wrap items-center justify-between gap-3">{children}</div>;
}

/** The list takes the room; the detail panel holds a fixed width beside it on wide screens */
export function SplitLayout({ list, detail }: { list: React.ReactNode; detail: React.ReactNode }) {
    return (
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(380px,440px)]">
            <div className="min-w-0">{list}</div>
            <div className="xl:sticky xl:top-5">{detail}</div>
        </div>
    );
}

/** Row classes for the list: the selected row is lit in ember, like the reference */
export function rowClass(selected: boolean): string {
    return cn(
        "group cursor-pointer outline-none [&>td]:border-y [&>td]:border-transparent [&>td:first-child]:rounded-l-2xl [&>td:first-child]:border-l [&>td:last-child]:rounded-r-2xl [&>td:last-child]:border-r",
        selected
            ? "[&>td]:border-[#E98A52]/45 [&>td]:bg-[var(--d-ember-bg)]"
            : "hover:[&>td]:bg-[var(--d-row-hover)] focus-visible:[&>td]:bg-[var(--d-row-hover)]"
    );
}

export const LIST_TD = "px-3 py-3 align-middle text-sm";
export const LIST_TH = "px-3 pb-2 text-left text-xs font-medium text-muted-foreground";

/** A record's ID in monospace grey: identity, not status, so it gets no badge */
export function IdChip({ id, icon }: { id: string; icon?: React.ReactNode }) {
    return (
        <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-xs text-[var(--d-text-2)]">
            {icon}
            {id}
        </span>
    );
}

const DOT_COLOR: Record<Tone, string> = {
    allowed: "bg-[#3E9A6A]",
    flagged: "bg-[#D99A1E]",
    blocked: "bg-[#E5603F]",
    neutral: "bg-[var(--d-text-2)]",
    info: "bg-[#5B8DEF]",
    ember: "bg-[#E98A52]",
};

/** A state as a coloured dot and plain text, for descriptions that don't need acting on */
export function DotText({ tone, children }: { tone: Tone; children: React.ReactNode }) {
    return (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[0.8125rem] text-[var(--d-text-2)]">
            <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", DOT_COLOR[tone])} />
            {children}
        </span>
    );
}

export function StatusDot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
    return (
        <Chip tone={tone}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            {children}
        </Chip>
    );
}

interface DetailPanelProps {
    id: React.ReactNode;
    status?: React.ReactNode;
    title: string;
    subtitle?: string;
    onClose?: () => void;
    footer?: React.ReactNode;
    children: React.ReactNode;
    label: string;
}

export function DetailPanel({ id, status, title, subtitle, onClose, footer, children, label }: DetailPanelProps) {
    return (
        <aside aria-label={label} className="flex flex-col rounded-[28px] border border-[var(--d-line)] bg-card p-5 shadow-[0_1px_0_rgba(255,255,255,0.03)]">
            <div className="flex items-center gap-2">
                {id}
                {status}
                {onClose && (
                    <button type="button" onClick={onClose} aria-label="Close details" className="ml-auto flex size-9 items-center justify-center rounded-full outline-none hover:bg-[var(--d-hover)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]">
                        <X className="size-4" aria-hidden="true" />
                    </button>
                )}
            </div>
            <h2 className="mt-3 font-sans text-xl font-semibold leading-tight tracking-normal">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
            <div className="mt-4 flex flex-col gap-5">{children}</div>
            {footer && <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-[var(--d-line)] pt-4">{footer}</div>}
        </aside>
    );
}

export function StatTiles({ tiles }: { tiles: readonly { icon: React.ReactNode; label: string; value: React.ReactNode }[] }) {
    return (
        <dl className="grid grid-cols-3 gap-2">
            {tiles.map((tile) => (
                <div key={tile.label} className="flex min-w-0 items-start gap-2 rounded-2xl border border-[var(--d-line)] p-3">
                    <span aria-hidden="true" className="mt-0.5 text-muted-foreground [&_svg]:size-4">{tile.icon}</span>
                    <div className="min-w-0">
                        <dt className="text-xs text-muted-foreground">{tile.label}</dt>
                        <dd className="text-sm font-semibold leading-snug [overflow-wrap:anywhere]">{tile.value}</dd>
                    </div>
                </div>
            ))}
        </dl>
    );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
    return <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">{children}</h3>;
}

/** Label and value rows, like the reference's cost breakdown */
export function Breakdown({ rows, total }: { rows: readonly { label: string; value: React.ReactNode }[]; total?: { label: string; value: React.ReactNode } }) {
    return (
        <dl className="text-sm">
            {rows.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-4 py-1.5">
                    <dt className="text-[var(--d-text-2)]">{row.label}</dt>
                    <dd className="text-right font-medium">{row.value}</dd>
                </div>
            ))}
            {total && (
                <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-[var(--d-line)] pt-2.5 font-semibold">
                    <dt>{total.label}</dt>
                    <dd>{total.value}</dd>
                </div>
            )}
        </dl>
    );
}

const STEP_TONE: Record<ApprovalStep["state"], Tone> = {
    Submitted: "info",
    Approved: "allowed",
    Waiting: "neutral",
    "Waiting on you": "flagged",
    Next: "neutral",
    "Sent back": "blocked",
};

export function ApprovalChain({ steps }: { steps: readonly ApprovalStep[] }) {
    return (
        <ol className="flex flex-col gap-3">
            {steps.map((step) => (
                <li key={`${step.role}-${step.person}`} className="flex items-center gap-3">
                    <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--d-avatar-2)] text-xs font-semibold">
                        {step.person === "You" ? "CO" : initialsOf(step.person)}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{step.person}</p>
                        <p className="text-xs text-muted-foreground">{step.role}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <StatusDot tone={STEP_TONE[step.state]}>{step.state}</StatusDot>
                        {step.at && <RelativeTime iso={step.at} className="text-xs text-muted-foreground" />}
                    </div>
                </li>
            ))}
        </ol>
    );
}

/** A one-line finding from SURO, set apart with the sparkle mark */
export function InsightNote({ children }: { children: React.ReactNode }) {
    return (
        <p className="flex items-start gap-2.5 rounded-2xl border border-[var(--d-line)] bg-[var(--d-surface)] px-4 py-3 text-sm text-[var(--d-text-2)]">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-[#E98A52]" aria-hidden="true" />
            <span>{children}</span>
        </p>
    );
}

export interface BarSegment {
    label: string;
    value: number;
    display: string;
    color: string;
}

/** One stacked bar with a 2px gap between segments, a legend underneath, and a text summary for screen readers */
export function StackedBar({ title, segments, aside }: { title: string; segments: readonly BarSegment[]; aside?: React.ReactNode }) {
    const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
    return (
        <figure className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <figcaption className="text-sm font-medium">{title}</figcaption>
                {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
            </div>
            <div className="flex h-3 gap-[2px] overflow-hidden rounded-full" role="img" aria-label={segments.map((s) => `${s.label}: ${s.display}`).join(", ")}>
                {segments.filter((s) => s.value > 0).map((s) => (
                    <span key={s.label} title={`${s.label}: ${s.display}`} className="h-full first:rounded-l-full last:rounded-r-full" style={{ flexGrow: s.value / total, background: s.color }} />
                ))}
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--d-text-2)]" aria-hidden="true">
                {segments.map((s) => (
                    <li key={s.label} className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full" style={{ background: s.color }} />
                        {s.label} <span className="font-medium text-foreground">{s.display}</span>
                    </li>
                ))}
            </ul>
        </figure>
    );
}
