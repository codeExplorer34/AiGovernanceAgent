import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useMotion } from "../../../hooks/useMotion";
import { cn } from "../../../lib/utils";
import type { DecisionType } from "../../types";
import { Button } from "../../ui/button";
import { LogoMark } from "../Logo";
import { Section, SectionHeading } from "../Section";
import { useLiveFeed, type DayVolume } from "./useLiveFeed";

const MARK: Record<DecisionType, string> = { Allowed: "●", Flagged: "▲", Blocked: "■" };

const DARK_CHIP: Record<DecisionType, string> = {
    Allowed: "bg-[#7fa6d9]/15 text-[#a9c4e8]",
    Flagged: "bg-[#f4b78f]/15 text-[#f4b78f]",
    Blocked: "bg-[#d9622b]/20 text-[#ff9f80]",
};

const LIGHT_CHIP: Record<DecisionType, string> = {
    Allowed: "bg-[#e7ecf4] text-[#2d4a73]",
    Flagged: "bg-[#fbf0d9] text-[#8a5800]",
    Blocked: "bg-[#fbe6e1] text-[#a3311f]",
};

const FEED_AGES = ["just now", "2 s ago", "4 s ago", "7 s ago", "9 s ago"];
const VIEWS = ["Overview", "AI activity", "Policies", "Shadow AI", "Audit"];
const CHART_MAX = 3800;

const fmt = (value: number) => value.toLocaleString("en-US");

/** The product itself, replaying sample requests live. It settles into place as it scrolls in. */
export function LiveDashboard() {
    const sectionRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    const { feed, totals, days, story, typed, tick } = useLiveFeed(frameRef);

    useMotion(sectionRef, ({ gsap }, section) => {
        const frame = section.querySelector<HTMLElement>("[data-dashboard]");
        if (!frame) return;
        // Tilted back and lifted, the console swings down flat as the section scrolls up
        gsap.fromTo(
            frame,
            { rotateX: 28, y: -90, scale: 0.9, opacity: 0.35, transformPerspective: 1600, transformOrigin: "50% 0%" },
            {
                rotateX: 0,
                y: 0,
                scale: 1,
                opacity: 1,
                ease: "power2.out",
                scrollTrigger: { trigger: frame, start: "top 95%", end: "top 25%", scrub: 0.6 },
            }
        );
        gsap.from(gsap.utils.toArray<HTMLElement>("[data-tile]", frame), {
            y: -24,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: frame, start: "top 60%", once: true },
        });
    });

    const kpis = [
        { label: `${MARK.Allowed} Allowed`, value: totals.allowed },
        { label: `${MARK.Flagged} Flagged`, value: totals.flagged, className: "text-[#f4b78f]" },
    ];

    return (
        <Section className="overflow-x-clip md:py-36">
            <div ref={sectionRef}>
                <div className="flex flex-wrap items-end justify-between gap-6">
                    <div>
                        <SectionHeading eyebrow="The product" title="Every model call," quiet="governed as it happens." />
                        <p className="mt-5 max-w-[36rem] text-[1.0625rem] text-muted-foreground">
                            One view of every model call across teams, apps and vendors, with live risk posture and a Governance Score.
                        </p>
                    </div>
                    <Button asChild size="pill">
                        <Link to="/dashboard">Explore the live demo</Link>
                    </Button>
                </div>

                <div
                    ref={frameRef}
                    data-dashboard
                    data-no-reveal
                    aria-label="Live preview of the SURO dashboard with sample data"
                    role="img"
                    className="mt-12 overflow-hidden rounded-[1.75rem] border border-white/[0.12] bg-[#0e121a] p-3 shadow-[0_40px_120px_rgba(0,0,0,0.5)] will-change-transform md:p-[1.125rem]"
                >
                    <div aria-hidden="true">
                        <div className="flex flex-wrap items-center gap-3">
                            <LogoMark className="size-7" />
                            <div className="hidden gap-0.5 rounded-full bg-card p-[3px] text-xs sm:flex">
                                {VIEWS.map((view, index) => (
                                    <span
                                        key={view}
                                        className={cn("rounded-full px-3 py-1.5", index === 0 ? "bg-foreground font-medium text-background" : "text-muted-foreground")}
                                    >
                                        {view}
                                    </span>
                                ))}
                            </div>
                            <span className="ml-auto hidden font-mono text-[0.6875rem] text-muted-foreground md:inline">29 Jan – 4 Feb 2026 · sample data</span>
                            <span className="flex items-center gap-1.5 rounded-full bg-[#d9622b]/15 px-3 py-1 text-xs font-medium text-[#f4b78f] max-md:ml-auto">
                                <span className={cn("size-[7px] rounded-full bg-[#f4a472] transition-shadow duration-700", tick % 2 === 0 ? "shadow-[0_0_0_6px_rgba(244,164,114,0.25)]" : "shadow-[0_0_0_1px_rgba(244,164,114,0.25)]")} />
                                Live
                            </span>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                            <Kpi label="Requests checked" value={totals.total} />
                            {kpis.map((kpi) => (
                                <Kpi key={kpi.label} {...kpi} />
                            ))}
                            <div data-tile className="rounded-[1.125rem] bg-[radial-gradient(120%_70%_at_80%_0%,#e9773f_0%,#d9622b_45%,#c2501f_100%)] p-4 text-[#fff6ee]">
                                <p className="text-xs opacity-90">{MARK.Blocked} Blocked</p>
                                <p className="mt-2 font-serif text-[2.125rem] leading-none tabular-nums">{fmt(totals.blocked)}</p>
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-12">
                            <div data-tile className="flex min-h-[21rem] min-w-0 flex-col gap-1.5 rounded-[1.125rem] bg-card p-4 lg:col-span-5">
                                <div className="flex justify-between text-[0.8125rem]">
                                    <span className="font-medium">Live requests</span>
                                    <span className="font-mono text-[0.6875rem] text-[#f4b78f]">● streaming</span>
                                </div>
                                {feed.map((event, offset) => (
                                    <div
                                        key={tick - offset}
                                        style={{ opacity: 1 - offset * 0.12 }}
                                        className={cn(
                                            "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5",
                                            offset === 0 ? "bg-[#d9622b]/12 motion-safe:animate-[feed-in_420ms_ease-out]" : "border-b border-white/[0.06]"
                                        )}
                                    >
                                        <span className="min-w-0">
                                            <span className="block truncate text-[0.8125rem]">
                                                {event.team} · {event.app}
                                            </span>
                                            <span className="block font-mono text-[0.6875rem] text-muted-foreground">
                                                {event.model} · {FEED_AGES[offset]}
                                            </span>
                                        </span>
                                        <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[0.6875rem]", DARK_CHIP[event.decision])}>
                                            {MARK[event.decision]} {event.decision}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <VolumeChart days={days} />

                            <div data-tile className="flex min-w-0 flex-col gap-2.5 rounded-[1.125rem] bg-[#f3f5f8] p-4 text-[#0a0d13] lg:col-span-3">
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-[0.6875rem] text-[#5e636b]">{story.event_id}</span>
                                    <span className={cn("rounded-full px-2.5 py-0.5 text-[0.6875rem]", LIGHT_CHIP[story.decision])}>
                                        {MARK[story.decision]} {story.decision}
                                    </span>
                                </div>
                                <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-[#b4461a]">WHY SURO DID THIS</p>
                                <p className="min-h-[9.5rem] font-serif text-[1.0625rem] leading-[1.45]">
                                    {typed}
                                    <span className="text-[#d9622b] motion-safe:animate-pulse">▍</span>
                                </p>
                                <dl className="mt-auto grid grid-cols-2 gap-2 text-[0.6875rem]">
                                    <div>
                                        <dt className="text-[#5e636b]">Policy</dt>
                                        <dd className="mt-0.5 font-medium">{story.policy_triggered}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-[#5e636b]">Regulation</dt>
                                        <dd className="mt-0.5 font-medium">{story.regulation_mapping}</dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Section>
    );
}

function Kpi({ label, value, className }: { label: string; value: number; className?: string }) {
    return (
        <div data-tile className="rounded-[1.125rem] bg-card p-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className={cn("mt-2 font-serif text-[2.125rem] leading-none tabular-nums", className)}>{fmt(value)}</p>
        </div>
    );
}

function VolumeChart({ days }: { days: readonly DayVolume[] }) {
    const last = days.length - 1;
    return (
        <div data-tile className="flex min-w-0 flex-col rounded-[1.125rem] bg-card p-4 lg:col-span-4">
            <div className="flex justify-between text-[0.8125rem]">
                <span className="font-medium">Requests by day</span>
                <span className="text-[0.6875rem] text-muted-foreground">Allowed · Flagged · Blocked</span>
            </div>
            <div className="mt-3.5 flex h-56 items-end gap-2.5 border-b border-white/[0.14]">
                {days.map((day, index) => {
                    const height = (value: number) => `${((value / CHART_MAX) * 100).toFixed(2)}%`;
                    return (
                        <div key={day.date} className={cn("flex h-full flex-1 flex-col-reverse gap-0.5", index !== last && "opacity-50")}>
                            <div className="rounded-b bg-[#7fa6d9] transition-[height] duration-500" style={{ height: height(day.allowed) }} />
                            <div className="bg-[#f4b78f] transition-[height] duration-500" style={{ height: height(day.flagged) }} />
                            <div className="rounded-t bg-[#d9622b] transition-[height] duration-500" style={{ height: height(day.blocked) }} />
                        </div>
                    );
                })}
            </div>
            <div className="flex gap-2.5 pt-1.5 font-mono text-[0.625rem] text-muted-foreground">
                {days.map((day, index) => (
                    <span key={day.date} className={cn("flex-1 text-center", index === last && "text-foreground")}>
                        {day.date}
                    </span>
                ))}
            </div>
        </div>
    );
}
