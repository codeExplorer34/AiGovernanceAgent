import React from "react";
import { ArrowUp } from "lucide-react";

/** "3 new events · Show" above a live list, in place of rows that jump */
export function NewItemsBar({ count, noun, onShow }: { count: number; noun: string; onShow: () => void }) {
    if (count === 0) return null;
    return (
        <button
            type="button"
            onClick={onShow}
            aria-live="polite"
            className="mb-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-[var(--d-line)] bg-[var(--d-surface)] text-[0.8125rem] font-medium outline-none transition-colors hover:bg-[var(--d-hover)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
        >
            <ArrowUp className="size-3.5" aria-hidden="true" />
            {count} new {count === 1 ? noun : `${noun}s`} · Show
        </button>
    );
}
