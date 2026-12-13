import { useEffect, useState, type RefObject } from "react";
import { mockEvents, mockMetrics, mockUsageTrends } from "../../mock-data";
import type { AIEvent } from "../../types";

const TICK_MS = 1800;
const TYPE_MS = 28;
const CHARS_PER_TYPE = 2;
const FEED_LENGTH = 5;

export interface DayVolume {
    date: string;
    allowed: number;
    flagged: number;
    blocked: number;
}

export interface LiveFeedState {
    /** Newest first */
    feed: readonly AIEvent[];
    totals: { total: number; allowed: number; flagged: number; blocked: number };
    days: readonly DayVolume[];
    story: AIEvent;
    typed: string;
    tick: number;
}

const eventAt = (tick: number): AIEvent => mockEvents[((tick % mockEvents.length) + mockEvents.length) % mockEvents.length];

function prefersReducedMotion(): boolean {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Totals after `tick` simulated requests have landed on top of the sample metrics. */
function totalsAt(tick: number): LiveFeedState["totals"] {
    let { allowed_count: allowed, flagged_count: flagged, blocked_count: blocked } = mockMetrics;
    for (let i = 1; i <= tick; i++) {
        const decision = eventAt(i).decision;
        if (decision === "Allowed") allowed += 1;
        else if (decision === "Flagged") flagged += 1;
        else blocked += 1;
    }
    return { total: allowed + flagged + blocked, allowed, flagged, blocked };
}

/**
 * Replays the sample events as a live stream while `target` is on screen.
 * Under reduced motion it holds a still frame with the first narrative fully written.
 */
export function useLiveFeed(target: RefObject<HTMLElement | null>): LiveFeedState {
    const [tick, setTick] = useState(0);
    const [storyIndex, setStoryIndex] = useState(0);
    const [typedLength, setTypedLength] = useState(() => (prefersReducedMotion() ? Number.MAX_SAFE_INTEGER : 0));
    const [onScreen, setOnScreen] = useState(false);

    useEffect(() => {
        const element = target.current;
        if (!element || prefersReducedMotion()) return;
        const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.2 });
        observer.observe(element);
        return () => observer.disconnect();
    }, [target]);

    useEffect(() => {
        if (!onScreen) return;
        const timer = window.setInterval(() => setTick((previous) => previous + 1), TICK_MS);
        return () => window.clearInterval(timer);
    }, [onScreen]);

    // Each flagged or blocked arrival becomes the story and starts writing its narrative
    useEffect(() => {
        if (tick === 0 || eventAt(tick).decision === "Allowed") return;
        setStoryIndex(mockEvents.indexOf(eventAt(tick)));
        setTypedLength(0);
    }, [tick]);

    const story = mockEvents[storyIndex];
    const narrative = story.explanation ?? "";

    useEffect(() => {
        if (!onScreen || typedLength >= narrative.length) return;
        const timer = window.setTimeout(() => setTypedLength((length) => length + CHARS_PER_TYPE), TYPE_MS);
        return () => window.clearTimeout(timer);
    }, [onScreen, typedLength, narrative.length]);

    const totals = totalsAt(tick);
    const base = totalsAt(0);
    const days: DayVolume[] = mockUsageTrends.map((day, index) =>
        index === mockUsageTrends.length - 1
            ? {
                  ...day,
                  allowed: day.allowed + totals.allowed - base.allowed,
                  flagged: day.flagged + totals.flagged - base.flagged,
                  blocked: day.blocked + totals.blocked - base.blocked,
              }
            : day
    );

    return {
        feed: Array.from({ length: FEED_LENGTH }, (_, offset) => eventAt(tick - offset)),
        totals,
        days,
        story,
        typed: narrative.slice(0, typedLength),
        tick,
    };
}
