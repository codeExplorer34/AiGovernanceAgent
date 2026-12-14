import React from "react";
import { cn } from "../../lib/utils";
import type { DecisionType, RiskLevel } from "../types";

/**
 * The one dark focus card a page may carry. It used to be ember; ember now means "act on this",
 * so a summary card stays neutral and a real alert can stand out.
 */
export const EMBER_PANEL = "bg-[var(--d-ink)] text-[#F3F4F6] border border-white/[0.06]";

/** Shared table cell styles, so every table reads the same */
export const TH = "px-3 pb-2.5 text-left text-xs font-medium text-muted-foreground";
export const TD = "border-t border-[var(--d-line)] px-3 py-3 align-middle text-sm";

export type Tone = "allowed" | "flagged" | "blocked" | "neutral" | "info" | "ember";

const TONE_CLASS: Record<Tone, string> = {
    allowed: "bg-[var(--d-ok-bg)] text-[var(--d-ok-fg)]",
    flagged: "bg-[var(--d-warn-bg)] text-[var(--d-warn-fg)]",
    blocked: "bg-[var(--d-bad-bg)] text-[var(--d-bad-fg)]",
    neutral: "bg-[var(--d-surface)] text-foreground",
    info: "bg-[var(--d-info-bg)] text-[var(--d-info-fg)]",
    ember: "bg-[var(--d-ember-bg)] text-[var(--d-ember-fg)]",
};

const DECISION_TONE: Record<DecisionType, Tone> = { Allowed: "allowed", Flagged: "flagged", Blocked: "blocked" };
const DECISION_MARK: Record<DecisionType, string> = { Allowed: "✓", Flagged: "!", Blocked: "✕" };
export const RISK_DOT: Record<RiskLevel, string> = { High: "bg-[#E5603F]", Medium: "bg-[#D99A1E]", Low: "bg-[#3E9A6A]" };

/** Maps any review, shadow AI or policy status to a tone */
export function statusTone(status: string): Tone {
    if (["Allowed", "Active", "Approved", "Remediated", "Enforce"].includes(status)) return "allowed";
    if (["Flagged", "Under Review", "Escalated", "Audit Only", "Pending"].includes(status)) return "flagged";
    if (["Blocked", "Disabled", "Unapproved"].includes(status)) return "blocked";
    return "neutral";
}

interface ChipProps {
    tone?: Tone;
    className?: string;
    children: React.ReactNode;
}

export function Chip({ tone = "neutral", className, children }: ChipProps) {
    return (
        <span
            className={cn(
                "inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium",
                TONE_CLASS[tone],
                className
            )}
        >
            {children}
        </span>
    );
}

export function DecisionChip({ decision }: { decision: DecisionType }) {
    return (
        <Chip tone={DECISION_TONE[decision]}>
            <span aria-hidden="true">{DECISION_MARK[decision]}</span>
            {decision}
        </Chip>
    );
}

/** Risk as a dot and a word, not a badge: it describes the row, it isn't something to act on */
export function RiskChip({ risk }: { risk: RiskLevel }) {
    return (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[0.8125rem] text-[var(--d-text-2)]">
            <span aria-hidden="true" className={cn("size-2 rounded-full", RISK_DOT[risk])} />
            {risk}
        </span>
    );
}

/** A change figure beside a stat, as coloured text rather than a badge */
export function Delta({ value, good }: { value: string; good: boolean }) {
    return <span className={cn("text-xs font-medium tabular-nums", good ? "text-[var(--d-ok-fg)]" : "text-[var(--d-warn-fg)]")}>{value}</span>;
}

interface PanelProps extends React.HTMLAttributes<HTMLElement> {
    as?: "article" | "section" | "aside" | "div";
}

export function Panel({ as: Tag = "article", className, children, ...rest }: PanelProps) {
    return (
        <Tag className={cn("rounded-3xl border border-border bg-card p-5 md:p-[22px]", className)} {...rest}>
            {children}
        </Tag>
    );
}

export function EmberPanel({ as: Tag = "aside", className, children, ...rest }: PanelProps) {
    return (
        <Tag className={cn("flex flex-col gap-[18px] rounded-[28px] p-[22px]", EMBER_PANEL, className)} {...rest}>
            {children}
        </Tag>
    );
}

interface PanelHeaderProps {
    title: string;
    children?: React.ReactNode;
    className?: string;
}

export function PanelHeader({ title, children, className }: PanelHeaderProps) {
    return (
        <div className={cn("mb-3.5 flex flex-wrap items-center justify-between gap-3", className)}>
            <h2 className="font-sans text-[0.9375rem] font-semibold tracking-normal">{title}</h2>
            {children}
        </div>
    );
}

type PillVariant = "solid" | "ghost" | "white" | "whiteOutline";

const PILL_CLASS: Record<PillVariant, string> = {
    solid: "border-foreground bg-foreground text-background hover:opacity-90",
    ghost: "border-[var(--d-line-strong)] bg-card text-foreground hover:bg-[var(--d-surface)]",
    white: "border-white bg-white text-[#15171B] hover:bg-[#FFF6EE]",
    whiteOutline: "border-white/45 bg-transparent text-white hover:bg-white/10",
};

interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: PillVariant;
    size?: "sm" | "md";
}

export function PillButton({ variant = "ghost", size = "md", className, type = "button", ...rest }: PillButtonProps) {
    return (
        <button
            type={type}
            className={cn(
                "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border font-medium transition-colors",
                "outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4",
                size === "md" ? "h-10 px-4 text-sm" : "h-9 px-3.5 text-[0.8125rem]",
                PILL_CLASS[variant],
                className
            )}
            {...rest}
        />
    );
}

export interface SegmentOption<T extends string> {
    value: T;
    label: string;
    count?: string | number;
}

interface SegmentedProps<T extends string> {
    options: readonly SegmentOption<T>[];
    value: T;
    onChange: (value: T) => void;
    label: string;
    className?: string;
}

/** A pill row of mutually exclusive filters, as in the top nav */
export function Segmented<T extends string>({ options, value, onChange, label, className }: SegmentedProps<T>) {
    return (
        <div role="group" aria-label={label} className={cn("flex min-w-0 max-w-full gap-1 overflow-x-auto rounded-full border border-border bg-card p-1 [scrollbar-width:none]", className)}>
            {options.map((option) => {
                const active = option.value === value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            "flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors",
                            "outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]",
                            active ? "bg-foreground text-background" : "text-[var(--d-text-2)] hover:bg-[var(--d-hover)] hover:text-foreground"
                        )}
                    >
                        {option.label}
                        {option.count !== undefined && <span className="text-xs opacity-70">{option.count}</span>}
                    </button>
                );
            })}
        </div>
    );
}

export interface HeaderStat {
    label: string;
    value: string | number;
    note?: React.ReactNode;
}

interface PageHeaderProps {
    title: string;
    lead: string;
    stats?: readonly HeaderStat[];
    children?: React.ReactNode;
}

export function PageHeader({ title, lead, stats, children }: PageHeaderProps) {
    return (
        <section className="flex flex-wrap items-end gap-x-12 gap-y-5 px-1 pb-1 pt-2">
            <div className="min-w-[18rem] flex-[1_1_320px]">
                <h1 className="font-sans text-[clamp(2.125rem,3.4vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.02em]">{title}</h1>
                <p className="mt-2 text-sm text-muted-foreground">{lead}</p>
            </div>
            {stats && stats.length > 0 && (
                <dl className="grid w-full grid-cols-2 gap-x-8 gap-y-5 sm:flex sm:w-auto sm:flex-wrap">
                    {stats.map((stat) => (
                        <div key={stat.label}>
                            <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                            <dd className="mt-1.5 flex items-baseline gap-2">
                                <span className="text-[1.625rem] font-semibold tabular-nums">{stat.value}</span>
                                {stat.note}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
            {children && <div className="flex min-w-0 max-w-full flex-wrap gap-2.5">{children}</div>}
        </section>
    );
}

const AVATAR_TINTS = ["bg-[var(--d-avatar-1)]", "bg-[var(--d-avatar-2)]", "bg-[var(--d-avatar-3)]", "bg-[var(--d-avatar-4)]"];

/** Two-letter initials from a name or an email address */
export function initialsOf(name: string): string {
    const base = name.split("@")[0].replace(/[^A-Za-z0-9]+/g, " ").trim();
    const parts = base.split(/\s+/).filter(Boolean);
    const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : base.slice(0, 2);
    return letters.toUpperCase();
}

/** A readable name from an email address, e.g. michael.roberts@… → Michael Roberts */
export function nameOf(user: string): string {
    return user
        .split("@")[0]
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(" ");
}

export function Avatar({ name, className }: { name: string; className?: string }) {
    const tint = AVATAR_TINTS[name.length % AVATAR_TINTS.length];
    return (
        <span
            aria-hidden="true"
            className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold", tint, className)}
        >
            {initialsOf(name)}
        </span>
    );
}

export const fmt = (value: number): string => value.toLocaleString("en-US");
export const pct = (part: number, whole: number): string => `${((part / whole) * 100).toFixed(1)}%`;
