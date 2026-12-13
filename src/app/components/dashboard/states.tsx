import React from "react";
import { AlertTriangle, RotateCw, SearchX } from "lucide-react";
import { cn } from "../../lib/utils";
import type { ViewId } from "./Header";
import { Panel, PillButton } from "./ui";

/** A shimmering placeholder block in the shape of the content to come */
export function Skeleton({ className }: { className?: string }) {
    return <span aria-hidden="true" className={cn("block animate-pulse rounded-lg bg-[var(--d-surface)] motion-reduce:animate-none", className)} />;
}

function TableSkeleton({ rows = 6 }: { rows?: number }) {
    return (
        <div className="grid gap-0">
            <div className="flex gap-4 pb-3">
                {[18, 26, 16, 14, 12].map((w, i) => (
                    <span key={i} aria-hidden="true" className="block h-3 animate-pulse rounded-lg bg-[var(--d-surface)] motion-reduce:animate-none" style={{ width: `${w}%` }} />
                ))}
            </div>
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="flex items-center gap-4 border-t border-[var(--d-line)] py-3.5">
                    <Skeleton className="h-4 w-[12%]" />
                    <div className="grid w-[26%] gap-1.5">
                        <Skeleton className="h-4 w-4/5" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-4 w-[16%]" />
                    <Skeleton className="h-6 w-[12%] rounded-full" />
                    <Skeleton className="h-6 w-[10%] rounded-full" />
                </div>
            ))}
        </div>
    );
}

function ChartSkeleton() {
    const heights = [62, 74, 66, 80, 77, 72, 70];
    return (
        <div className="flex h-[168px] items-end gap-3">
            {heights.map((h, i) => (
                <span key={i} aria-hidden="true" className="block max-w-11 flex-1 animate-pulse rounded-md bg-[var(--d-surface)] motion-reduce:animate-none" style={{ height: `${h}%` }} />
            ))}
        </div>
    );
}

/** What each view looks like while its data loads: the same layout, in placeholder shapes */
export function ViewSkeleton({ view }: { view: ViewId }) {
    return (
        <div role="status" aria-live="polite" className="flex flex-col gap-5">
            <span className="sr-only">Loading governance data…</span>
            <div className="flex flex-wrap items-end gap-x-12 gap-y-5 px-1 pt-2">
                <div className="grid min-w-[18rem] flex-1 gap-3">
                    <Skeleton className="h-10 w-72 max-w-full" />
                    <Skeleton className="h-4 w-56" />
                </div>
                {view === "dashboard" && (
                    <div className="flex gap-8">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="grid gap-2">
                                <Skeleton className="h-3 w-20" />
                                <Skeleton className="h-7 w-24" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {view === "dashboard" && (
                <div className="grid gap-4 lg:grid-cols-2">
                    <Panel>
                        <Skeleton className="mb-5 h-4 w-40" />
                        <Skeleton className="mx-auto h-[150px] w-full rounded-t-full" />
                    </Panel>
                    <Panel>
                        <Skeleton className="mb-5 h-4 w-36" />
                        <ChartSkeleton />
                    </Panel>
                </div>
            )}
            <Panel>
                <Skeleton className="mb-5 h-4 w-32" />
                <TableSkeleton rows={view === "dashboard" ? 3 : 7} />
            </Panel>
        </div>
    );
}

/** Shown when the data couldn't be fetched, with a way to try again */
export function ErrorBanner({ onRetry }: { onRetry: () => void }) {
    return (
        <div role="alert" className="flex flex-wrap items-center gap-4 rounded-3xl border border-[var(--d-bad-fg)]/30 bg-[var(--d-bad-bg)] px-5 py-4">
            <AlertTriangle className="size-5 shrink-0 text-[var(--d-bad-fg)]" aria-hidden="true" />
            <div className="min-w-[14rem] flex-1">
                <p className="font-medium text-foreground">Governance data didn't load.</p>
                <p className="mt-0.5 text-sm text-[var(--d-text-2)]">The connection to the SURO API timed out. Nothing was changed. Try again in a moment.</p>
            </div>
            <PillButton variant="solid" onClick={onRetry}>
                <RotateCw aria-hidden="true" /> Retry
            </PillButton>
        </div>
    );
}

interface EmptyStateProps {
    title: string;
    text: string;
    action?: { label: string; onClick: () => void };
    icon?: React.ReactNode;
}

/** A table with nothing to show: says why, and offers the way out */
export function EmptyState({ title, text, action, icon }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-[var(--d-surface)] text-[var(--d-text-2)]">
                {icon ?? <SearchX className="size-5" aria-hidden="true" />}
            </span>
            <p className="font-medium text-foreground">{title}</p>
            <p className="max-w-[22rem] text-sm text-muted-foreground">{text}</p>
            {action && (
                <PillButton size="sm" onClick={action.onClick} className="mt-1">
                    {action.label}
                </PillButton>
            )}
        </div>
    );
}
