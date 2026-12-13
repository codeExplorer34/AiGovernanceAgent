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

const BASE_Y = 190;
const START_X = 20;
const WIDTH = 560;

interface OutcomeArcsProps {
    total: number;
    allowed: number;
    flagged: number;
    blocked: number;
    onSelect: (decision: DecisionType) => void;
}

interface Arc {
    from: number;
    to: number;
    ry: number;
}

const centre = (arc: Arc) => (arc.from + arc.to) / 2;
const arcPath = ({ from, to, ry }: Arc) => `M${from} ${BASE_Y} A${(to - from) / 2} ${ry} 0 0 1 ${to} ${BASE_Y}`;
const heightFor = (span: number) => Math.min(122, Math.max(30, span * 0.56));

/** Half-ellipse arcs sized by share of requests, read left to right along one axis */
export function OutcomeArcs({ total, allowed, flagged, blocked, onSelect }: OutcomeArcsProps) {
    const allowedEnd = START_X + (WIDTH * allowed) / total;
    const flaggedEnd = allowedEnd + (WIDTH * flagged) / total;
    const end = START_X + WIDTH;
    const arcs = {
        Allowed: { from: START_X, to: allowedEnd, ry: heightFor(allowedEnd - START_X) },
        Flagged: { from: allowedEnd, to: flaggedEnd, ry: heightFor(flaggedEnd - allowedEnd) },
        Blocked: { from: flaggedEnd, to: end, ry: heightFor(end - flaggedEnd) },
    } satisfies Record<DecisionType, Arc>;
    const counts: Record<DecisionType, number> = { Allowed: allowed, Flagged: flagged, Blocked: blocked };
    const [active, setActive] = useState<DecisionType | null>(null);
    const activeArc = active ? arcs[active] : null;

    return (
        <div className="relative">
            {active && activeArc && (
                <ChartTip
                    x={(centre(activeArc) / 600) * 100}
                    y={((BASE_Y - activeArc.ry) / 226) * 100}
                    title={active}
                    rows={[
                        { label: "Requests", value: fmt(counts[active]) },
                        { label: "Share", value: pct(counts[active], total) },
                    ]}
                />
            )}
            <svg
                viewBox="0 0 600 226"
                role="img"
                aria-label={`Of ${fmt(total)} requests, ${fmt(allowed)} were allowed, ${fmt(flagged)} flagged and ${fmt(blocked)} blocked`}
                className="h-auto w-full text-foreground"
            >
                <path d={`M${START_X} ${BASE_Y} A${WIDTH / 2} 150 0 0 1 ${end} ${BASE_Y}`} fill="none" style={{ stroke: "var(--d-mark)" }} strokeWidth="1.5" strokeDasharray="4 5" />
                <path d={arcPath(arcs.Allowed)} fill="none" stroke="currentColor" strokeWidth="2" />
                <path d={arcPath(arcs.Flagged)} fill="none" stroke="currentColor" strokeWidth="2" />
                <path d={`${arcPath(arcs.Blocked)} Z`} fill="rgba(233,138,82,0.16)" stroke="#E98A52" strokeWidth="2" />
                {(Object.keys(arcs) as DecisionType[]).map((decision) => (
                    <path
                        key={decision}
                        d={`${arcPath(arcs[decision])} Z`}
                        tabIndex={0}
                        role="button"
                        aria-label={`${decision}: ${fmt(counts[decision])} requests, ${pct(counts[decision], total)}. Press Enter to see them.`}
                        fill="transparent"
                        stroke={active === decision ? "var(--d-focus)" : "transparent"}
                        strokeWidth="3"
                        className="cursor-pointer outline-none"
                        onPointerEnter={() => setActive(decision)}
                        onPointerLeave={() => setActive(null)}
                        onFocus={() => setActive(decision)}
                        onBlur={() => setActive(null)}
                        onClick={() => onSelect(decision)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                onSelect(decision);
                            }
                        }}
                    />
                ))}
                <line x1="12" y1={BASE_Y} x2="590" y2={BASE_Y} style={{ stroke: "var(--d-line-strong)" }} strokeWidth="1.5" />
                <g fontSize="12" textAnchor="middle" style={{ fill: "var(--muted-foreground)" }} fontFamily="inherit">
                    <text x="300" y="14">All requests</text>
                    <text x="300" y="30" fill="currentColor" fontWeight="600">{fmt(total)}</text>
                    {(Object.keys(arcs) as DecisionType[]).map((decision) => {
                        const arc = arcs[decision];
                        const top = BASE_Y - arc.ry;
                        const ember = decision === "Blocked";
                        // The widest arc is labelled inside, so its label never meets the dashed total arc
                        const inside = arc.ry >= 90;
                        const labelY = inside ? top + 28 : top - 24;
                        return (
                            <g key={decision}>
                                <text x={centre(arc)} y={labelY} style={{ fill: ember ? "var(--d-ember-text)" : "var(--muted-foreground)" }}>{decision}</text>
                                <text x={centre(arc)} y={labelY + 16} style={{ fill: ember ? "var(--d-ember-text)" : "currentColor" }} fontWeight="600">{fmt(counts[decision])}</text>
                            </g>
                        );
                    })}
                    <text x={START_X} y="214">0</text>
                    <text x={allowedEnd} y="214">{pct(allowed, total)}</text>
                    {end - flaggedEnd > 56 && <text x={flaggedEnd} y="214">{pct(allowed + flagged, total)}</text>}
                    <text x={end} y="214">100%</text>
                </g>
                <g fill="currentColor">
                    <circle cx={START_X} cy={BASE_Y} r="4" />
                    <circle cx={allowedEnd} cy={BASE_Y} r="4" />
                    <circle cx={flaggedEnd} cy={BASE_Y} r="4" />
                    <circle cx={end} cy={BASE_Y} r="4" fill="#E98A52" />
                </g>
            </svg>
            <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(counts) as DecisionType[]).map((decision) => (
                    <button
                        key={decision}
                        type="button"
                        onClick={() => onSelect(decision)}
                        className="h-9 rounded-full border border-[var(--d-line-strong)] px-3.5 text-[0.8125rem] font-medium text-[var(--d-text-2)] outline-none transition-colors hover:bg-[var(--d-surface)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                    >
                        See {decision.toLowerCase()} →
                    </button>
                ))}
            </div>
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
    { key: "allowed", label: "Allowed", swatch: "bg-[var(--d-mark)]" },
    { key: "flagged", label: "Flagged", swatch: "bg-foreground" },
    { key: "blocked", label: "Blocked", swatch: "bg-[#E98A52]" },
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
