import { format, subDays } from "date-fns";

/** The newest sample event, as written in mock-data */
const SAMPLE_LATEST = Date.parse("2026-02-04T14:32:18Z");
/** The newest event lands this long before the page opened, so "today" in the demo is today */
const LATEST_AGE_MS = 3 * 60 * 1000;

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

/** How far the sample data moves forward so it ends just now. Fixed once per page load. */
export const SAMPLE_OFFSET_MS = Date.now() - LATEST_AGE_MS - SAMPLE_LATEST;

/** A copy of `value` with every ISO date and timestamp in it moved forward to the present */
export function anchorToNow<T>(value: T): T {
    if (typeof value === "string") {
        if (ISO_DATE_TIME.test(value)) return new Date(Date.parse(value) + SAMPLE_OFFSET_MS).toISOString() as T;
        if (ISO_DATE.test(value)) {
            const days = Math.round(SAMPLE_OFFSET_MS / DAY_MS);
            return new Date(Date.parse(value) + days * DAY_MS).toISOString().slice(0, 10) as T;
        }
        return value;
    }
    if (Array.isArray(value)) return value.map(anchorToNow) as T;
    if (value && typeof value === "object") {
        return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, anchorToNow(inner)])) as T;
    }
    return value;
}

/** Day labels for a trend that ends today, oldest first, e.g. ["Dec 7", …, "Dec 13"] */
export function trendLabels(count: number, today = new Date()): string[] {
    return Array.from({ length: count }, (_, index) => format(subDays(today, count - 1 - index), "MMM d"));
}
