import React, { useRef, useState } from "react";
import { cn } from "../../lib/utils";
import type { DecisionType } from "../types";
import { fmt, pct } from "./ui";

interface ChartTipProps {
    /** Position inside the chart, as percentages of its box */
    x: number;
    y: number;
    title: string;
    rows: readonly { label: string; value: string; swatch?: string }[];
}

/** The hover and focus card shared by both charts */
function ChartTip({ x, y, title, rows }: ChartTipProps) {
    return (
        <div
            role="presentation"
            className="pointer-events-none absolute z-10 min-w-[9.5rem] -translate-x-1/2 -translate-y-full rounded-xl border border-[var(--d-line-strong)] bg-card px-3 py-2.5 text-xs shadow-[0_12px_32px_rgba(0,0,0,0.25)]"
            style={{ left: `${Math.min(88, Math.max(12, x))}%`, top: `calc(${y}% - 10px)` }}
        >
            <p className="font-semibold text-foreground">{title}</p>
            <dl className="mt-1.5 grid gap-1">
                {rows.map((row) => (
                    <div key={row.label} className="flex items-center justify-between gap-4">
                        <dt className="flex items-center gap-1.5 text-muted-foreground">
                            {row.swatch && <span className={cn("size-2 rounded-sm", row.swatch)} />}
                            {row.label}
                        </dt>
                        <dd className="font-medium tabular-nums text-foreground">{row.value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

interface OutcomeBarProps {
    total: number;
    allowed: number;
    flagged: number;
    blocked: number;
    onSelect: (decision: DecisionType) => void;
}

/** Decision colours, shared by both charts: neutral for routine, amber for held, red for stopped */
const DECISION_SWATCH: Record<DecisionType, string> = {
    Allowed: "bg-[var(--d-mark)]",
    Flagged: "bg-[#D99A1E]",
    Blocked: "bg-[#E5603F]",
};

const DECISIONS: readonly DecisionType[] = ["Allowed", "Flagged", "Blocked"];

/** One bar split by decision, then a row per decision you can open */
export function OutcomeBar({ total, allowed, flagged, blocked, onSelect }: OutcomeBarProps) {
    const counts: Record<DecisionType, number> = { Allowed: allowed, Flagged: flagged, Blocked: blocked };
    const safeTotal = Math.max(1, total);
    return (
        <div className="flex flex-col gap-4">
            <div
                role="img"
                aria-label={`Of ${fmt(total)} requests, ${fmt(allowed)} were allowed, ${fmt(flagged)} flagged and ${fmt(blocked)} blocked`}
                className="flex h-3 w-full gap-[2px] overflow-hidden rounded"
            >
                {DECISIONS.map((decision) => (
                    <span key={decision} className={cn("h-full min-w-[3px]", DECISION_SWATCH[decision])} style={{ flexGrow: counts[decision], flexBasis: 0 }} />
                ))}
            </div>
            <ul className="flex flex-col">
                {DECISIONS.map((decision) => (
                    <li key={decision}>
                        <button
                            type="button"
                            onClick={() => onSelect(decision)}
                            className="grid w-full grid-cols-[minmax(0,1fr)_auto_4rem_1rem] items-center gap-3 border-t border-[var(--d-line)] py-2.5 text-left text-sm outline-none transition-colors hover:bg-[var(--d-row-hover)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                        >
                            <span className="flex items-center gap-2">
                                <span aria-hidden="true" className={cn("size-2.5 rounded-sm", DECISION_SWATCH[decision])} />
                                {decision}
                            </span>
                            <span className="font-semibold tabular-nums">{fmt(counts[decision])}</span>
                            <span className="text-right text-[0.8125rem] tabular-nums text-muted-foreground">{pct(counts[decision], safeTotal)}</span>
                            <span aria-hidden="true" className="text-muted-foreground">→</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export interface DayVolume {
    date: string;
    allowed: number;
    flagged: number;
    blocked: number;
}

const SEGMENTS = [
    { key: "allowed", label: "Allowed", swatch: DECISION_SWATCH.Allowed },
    { key: "flagged", label: "Flagged", swatch: DECISION_SWATCH.Flagged },
    { key: "blocked", label: "Blocked", swatch: DECISION_SWATCH.Blocked },
] as const;

/** Stacked daily bars with a 2px gap between segments. Hover or arrow through the bars for exact counts. */
export function DailyVolume({ days }: { days: readonly DayVolume[] }) {
    const peak = Math.max(...days.map((d) => d.allowed + d.flagged + d.blocked));
    const [active, setActive] = useState<number | null>(null);
    const [focusIndex, setFocusIndex] = useState(days.length - 1);
    const barRefs = useRef<(HTMLDivElement | null)[]>([]);

    const moveFocus = (index: number) => {
        const next = Math.max(0, Math.min(days.length - 1, index));
        setFocusIndex(next);
        barRefs.current[next]?.focus();
    };

    const activeDay = active !== null ? days[active] : null;

    return (
        <div className="relative">
            <ul className="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground" aria-hidden="true">
                {SEGMENTS.map((s) => (
                    <li key={s.key} className="flex items-center gap-1.5">
                        <span className={`size-2.5 rounded-sm ${s.swatch}`} />
                        {s.label}
                    </li>
                ))}
            </ul>
            {activeDay && active !== null && (
                <ChartTip
                    x={((active + 0.5) / days.length) * 100}
                    y={100 - ((activeDay.allowed + activeDay.flagged + activeDay.blocked) / peak) * 72}
                    title={`${activeDay.date} · ${fmt(activeDay.allowed + activeDay.flagged + activeDay.blocked)} requests`}
                    rows={SEGMENTS.map((seg) => ({ label: seg.label, value: fmt(activeDay[seg.key]), swatch: seg.swatch })).reverse()}
                />
            )}
            <div role="group" aria-label="Requests per day. Use the arrow keys to move between days." className="flex h-[168px] items-end gap-3">
                {days.map((day, index) => {
                    const sum = day.allowed + day.flagged + day.blocked;
                    return (
                        <div
                            key={day.date}
                            ref={(node) => {
                                barRefs.current[index] = node;
                            }}
                            role="img"
                            tabIndex={index === focusIndex ? 0 : -1}
                            aria-label={`${day.date}: ${fmt(sum)} requests. ${fmt(day.allowed)} allowed, ${fmt(day.flagged)} flagged, ${fmt(day.blocked)} blocked.`}
                            onPointerEnter={() => setActive(index)}
                            onPointerLeave={() => setActive(null)}
                            onFocus={() => {
                                setActive(index);
                                setFocusIndex(index);
                            }}
                            onBlur={() => setActive(null)}
                            onKeyDown={(event) => {
                                const keys: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: days.length - 1 };
                                if (event.key in keys) {
                                    event.preventDefault();
                                    moveFocus(keys[event.key]);
                                }
                            }}
                            className="group flex h-full flex-1 cursor-default flex-col items-center justify-end gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                        >
                            <div
                                className={cn("flex w-full max-w-11 flex-col-reverse gap-[2px] transition-opacity", active !== null && active !== index && "opacity-45")}
                                style={{ height: `${(sum / peak) * 100}%` }}
                            >
                                {SEGMENTS.map((s) => (
                                    <span
                                        key={s.key}
                                        className={`min-h-[2px] w-full basis-0 first:rounded-b last:rounded-t ${s.swatch}`}
                                        style={{ flexGrow: day[s.key] }}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="mt-2 flex gap-3 text-center text-xs text-muted-foreground" aria-hidden="true">
                {days.map((day) => (
                    <span key={day.date} className="flex-1">{day.date}</span>
                ))}
            </div>
            <table className="sr-only">
                <caption>Requests per day by decision</caption>
                <thead>
                    <tr><th scope="col">Day</th><th scope="col">Allowed</th><th scope="col">Flagged</th><th scope="col">Blocked</th></tr>
                </thead>
                <tbody>
                    {days.map((day) => (
                        <tr key={day.date}><th scope="row">{day.date}</th><td>{day.allowed}</td><td>{day.flagged}</td><td>{day.blocked}</td></tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
