import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface HeldList<T> {
    /** The items on screen: the ones already shown, plus any changes to them */
    visible: T[];
    /** How many new items are waiting behind the "show" bar */
    pending: number;
    /** Shows the waiting items */
    release: () => void;
}

/**
 * Keeps a live list still while someone works in it. New items wait until the person asks for them,
 * so a row never moves under the cursor. Updates to rows already shown (a review, a status) apply at once.
 */
export function useHeldList<T>(items: readonly T[], idOf: (item: T) => string): HeldList<T> {
    const idOfRef = useRef(idOf);
    idOfRef.current = idOf;
    const [shown, setShown] = useState<ReadonlySet<string>>(() => new Set(items.map(idOf)));

    // Items that leave the source (trimmed or deleted) drop out of the shown set too
    useEffect(() => {
        const present = new Set(items.map(idOfRef.current));
        setShown((prev) => {
            const kept = [...prev].filter((id) => present.has(id));
            return kept.length === prev.size ? prev : new Set(kept);
        });
    }, [items]);

    const visible = useMemo(() => items.filter((item) => shown.has(idOfRef.current(item))), [items, shown]);
    const pending = items.length - visible.length;
    const release = useCallback(() => setShown(new Set(items.map(idOfRef.current))), [items]);

    return { visible, pending, release };
}
