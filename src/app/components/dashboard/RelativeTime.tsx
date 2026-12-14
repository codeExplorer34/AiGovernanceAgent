import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../../lib/utils";

const TICK_MS = 30_000;
const listeners = new Set<() => void>();
let timer: number | undefined;

/** One shared clock, so a table of timestamps re-renders together every 30 seconds */
function useNow(): number {
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        const update = () => setNow(Date.now());
        listeners.add(update);
        if (timer === undefined) timer = window.setInterval(() => listeners.forEach((run) => run()), TICK_MS);
        return () => {
            listeners.delete(update);
            if (listeners.size === 0) {
                window.clearInterval(timer);
                timer = undefined;
            }
        };
    }, []);
    return now;
}

/** "just now", "4 min ago", "3 h ago", "yesterday", then a date */
export function relativeTime(iso: string, now: number): string {
    const seconds = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
    if (seconds < 45) return "just now";
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    if (hours < 48) return "yesterday";
    return format(new Date(iso), "MMM d");
}

interface RelativeTimeProps {
    iso: string;
    className?: string;
}

/** A relative timestamp. Hovering or focusing it shows the exact time; hover waits briefly so a passing pointer doesn't trigger it. */
export function RelativeTime({ iso, className }: RelativeTimeProps) {
    const now = useNow();
    const exact = format(new Date(iso), "EEE d MMM yyyy, HH:mm:ss");
    return (
        <TooltipPrimitive.Provider delayDuration={140} skipDelayDuration={300}>
            <TooltipPrimitive.Root>
                <TooltipPrimitive.Trigger asChild>
                    <time
                        dateTime={iso}
                        tabIndex={0}
                        aria-label={`${relativeTime(iso, now)}, ${exact}`}
                        className={cn("rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]", className)}
                    >
                        {relativeTime(iso, now)}
                    </time>
                </TooltipPrimitive.Trigger>
                <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Content
                        side="top"
                        sideOffset={6}
                        className="z-50 rounded-lg bg-foreground px-2.5 py-1.5 font-mono text-xs text-background shadow-lg"
                    >
                        {exact}
                    </TooltipPrimitive.Content>
                </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
        </TooltipPrimitive.Provider>
    );
}

/** The exact time with its UTC offset, for audit records where "3 min ago" is not enough */
export function ExactTime({ iso, className }: RelativeTimeProps) {
    const date = new Date(iso);
    return (
        <time dateTime={iso} className={cn("font-mono tabular-nums", className)}>
            {format(date, "yyyy-MM-dd HH:mm:ss")}
            <span className="text-muted-foreground"> {format(date, "xxx")}</span>
        </time>
    );
}
