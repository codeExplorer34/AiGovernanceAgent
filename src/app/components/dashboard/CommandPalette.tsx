import React, { useEffect, useRef, useState } from "react";
import { Command as CommandPrimitive } from "cmdk";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { CheckCircle2, FileText, LayoutGrid, Moon, Pause, Play, Search, ShieldCheck, Keyboard } from "lucide-react";
import { toast } from "sonner";
import { useGovernance } from "../governance-context";
import type { AIEvent } from "../types";
import { NAV_ITEMS, type ViewId } from "./Header";
import { useReason } from "./ReasonDialog";

/** The second key of each "g then …" shortcut */
export const GO_KEYS: Record<string, ViewId> = {
    o: "dashboard",
    i: "triage",
    a: "ai-activity",
    p: "policy-enforcement",
    s: "shadow-ai",
    v: "vendors",
    l: "audit-logs",
    t: "settings",
};

const goKeyFor = (view: ViewId) => Object.entries(GO_KEYS).find(([, v]) => v === view)?.[0] ?? "";

const SHORTCUTS: readonly { keys: string[]; label: string }[] = [
    { keys: ["⌘", "K"], label: "Open the command palette (Ctrl K on Windows)" },
    { keys: ["/"], label: "Search events and policies" },
    ...NAV_ITEMS.map((item) => ({ keys: ["g", goKeyFor(item.id)], label: `Go to ${item.label}` })),
    { keys: ["?"], label: "Show these shortcuts" },
    { keys: ["Esc"], label: "Close a panel or dialog" },
];

const isTyping = (target: EventTarget | null) =>
    target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

interface ShortcutHandlers {
    onPalette: () => void;
    onHelp: () => void;
    onSearch: () => void;
    onGo: (view: ViewId) => void;
}

/** ⌘K / Ctrl K, "/", "?" and the two-key "g a"-style jumps. Keys typed into fields are left alone. */
export function useDashboardShortcuts({ onPalette, onHelp, onSearch, onGo }: ShortcutHandlers): void {
    const handlers = useRef({ onPalette, onHelp, onSearch, onGo });
    handlers.current = { onPalette, onHelp, onSearch, onGo };

    useEffect(() => {
        let pendingG = 0;
        const onKey = (event: KeyboardEvent) => {
            const h = handlers.current;
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                h.onPalette();
                return;
            }
            if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
            if (document.querySelector("[role=dialog]")) return;
            const key = event.key.toLowerCase();
            if (pendingG && Date.now() - pendingG < 1200 && GO_KEYS[key]) {
                event.preventDefault();
                pendingG = 0;
                h.onGo(GO_KEYS[key]);
                return;
            }
            pendingG = key === "g" ? Date.now() : 0;
            if (event.key === "?") {
                event.preventDefault();
                h.onHelp();
            } else if (event.key === "/") {
                event.preventDefault();
                h.onSearch();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);
}

function Kbd({ children }: { children: React.ReactNode }) {
    return (
        <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-[var(--d-line-strong)] bg-[var(--d-surface)] px-1.5 font-mono text-xs text-[var(--d-text-2)]">
            {children}
        </kbd>
    );
}

const PANEL =
    "fixed left-1/2 top-[12vh] z-50 w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-3xl border border-[var(--d-line-strong)] bg-card text-foreground shadow-[0_24px_64px_rgba(0,0,0,0.4)] outline-none";
const OVERLAY = "fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]";
const ITEM =
    "flex h-11 cursor-pointer select-none items-center gap-3 rounded-xl px-3 text-sm outline-none data-[selected=true]:bg-[var(--d-hover)] [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground";
const GROUP = "px-2 pb-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground";

interface CommandPaletteProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onGo: (view: ViewId) => void;
    onOpenEvent: (event: AIEvent) => void;
    onViewPolicy: (policyId: string) => void;
    onToggleTheme: () => void;
    onHelp: () => void;
}

/** ⌘K: jump to any view, event or policy, or run a review action, by typing a few letters */
export function CommandPalette({ open, onOpenChange, onGo, onOpenEvent, onViewPolicy, onToggleTheme, onHelp }: CommandPaletteProps) {
    const { events, policies, shadowAI, reviewFlaggedEvent, updateShadowAIStatus, live, setLive } = useGovernance();
    const [query, setQuery] = useState("");
    useEffect(() => {
        if (!open) setQuery("");
    }, [open]);

    const askReason = useReason();
    const run = (action: () => void) => {
        onOpenChange(false);
        action();
    };
    const pendingEvents = events.filter((e) => e.decision === "Flagged" && (e.review_status ?? "Pending") === "Pending");
    const reviewTools = shadowAI.filter((s) => s.status === "Under Review");

    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className={OVERLAY} />
                <DialogPrimitive.Content className={PANEL} aria-describedby={undefined}>
                    <DialogPrimitive.Title className="sr-only">Command palette</DialogPrimitive.Title>
                    <CommandPrimitive loop label="Command palette">
                        <div className="flex items-center gap-3 border-b border-[var(--d-line)] px-5">
                            <Search className="size-4 text-muted-foreground" aria-hidden="true" />
                            <CommandPrimitive.Input
                                value={query}
                                onValueChange={setQuery}
                                placeholder="Jump to a view, event or policy, or type an action…"
                                className="suro-bare-input h-14 flex-1 bg-transparent text-[0.9375rem] outline-none placeholder:text-muted-foreground"
                            />
                            <Kbd>Esc</Kbd>
                        </div>
                        <CommandPrimitive.List className="max-h-[min(26rem,60vh)] overflow-y-auto overscroll-contain pb-2">
                            <CommandPrimitive.Empty className="px-5 py-10 text-center text-sm text-muted-foreground">
                                Nothing matches “{query}”. Try a view name, an event ID such as evt_2026_003, or a policy such as P-102.
                            </CommandPrimitive.Empty>
                            <CommandPrimitive.Group heading="Go to" className={GROUP}>
                                {NAV_ITEMS.map((item) => (
                                    <CommandPrimitive.Item key={item.id} value={`go ${item.label}`} onSelect={() => run(() => onGo(item.id))} className={ITEM}>
                                        <LayoutGrid aria-hidden="true" />
                                        <span className="flex-1">{item.label}</span>
                                        <span className="flex gap-1" aria-hidden="true"><Kbd>g</Kbd><Kbd>{goKeyFor(item.id)}</Kbd></span>
                                    </CommandPrimitive.Item>
                                ))}
                            </CommandPrimitive.Group>
                            {(pendingEvents.length > 0 || reviewTools.length > 0) && (
                                <CommandPrimitive.Group heading="Review" className={GROUP}>
                                    {pendingEvents.map((event) => (
                                        <CommandPrimitive.Item
                                            key={`allow-${event.event_id}`}
                                            value={`allow approve ${event.event_id} ${event.app}`}
                                            onSelect={() =>
                                                run(async () => {
                                                    const reason = await askReason({
                                                        title: `Allow ${event.event_id}`,
                                                        detail: `${event.app} sent ${event.data_type.toLowerCase()} to ${event.model}. Allowing it releases the request.`,
                                                        confirmLabel: "Allow request",
                                                    });
                                                    if (!reason) return;
                                                    reviewFlaggedEvent(event.event_id, "Approved", reason);
                                                    toast.success(`${event.event_id} allowed and logged.`);
                                                })
                                            }
                                            className={ITEM}
                                        >
                                            <CheckCircle2 aria-hidden="true" />
                                            <span className="flex-1">Allow {event.event_id}</span>
                                            <span className="text-xs text-muted-foreground">{event.app}</span>
                                        </CommandPrimitive.Item>
                                    ))}
                                    {reviewTools.map((tool) => (
                                        <CommandPrimitive.Item
                                            key={`approve-${tool.detection_id}`}
                                            value={`approve ${tool.detection_id} ${tool.tool_name}`}
                                            onSelect={() =>
                                                run(async () => {
                                                    const reason = await askReason({
                                                        title: `Approve ${tool.tool_name}`,
                                                        detail: `Approving lets ${tool.user} keep using it from ${tool.source_app}.`,
                                                        confirmLabel: "Approve tool",
                                                    });
                                                    if (!reason) return;
                                                    updateShadowAIStatus(tool.detection_id, "Approved", reason);
                                                    toast.success(`${tool.tool_name} approved and logged.`);
                                                })
                                            }
                                            className={ITEM}
                                        >
                                            <CheckCircle2 aria-hidden="true" />
                                            <span className="flex-1">Approve {tool.detection_id}</span>
                                            <span className="text-xs text-muted-foreground">{tool.tool_name}</span>
                                        </CommandPrimitive.Item>
                                    ))}
                                </CommandPrimitive.Group>
                            )}
                            <CommandPrimitive.Group heading="Events" className={GROUP}>
                                {events.slice(0, query ? undefined : 4).map((event) => (
                                    <CommandPrimitive.Item
                                        key={event.event_id}
                                        value={`event ${event.event_id} ${event.app} ${event.team} ${event.decision}`}
                                        onSelect={() => run(() => onOpenEvent(event))}
                                        className={ITEM}
                                    >
                                        <FileText aria-hidden="true" />
                                        <span className="flex-1 font-mono text-[0.8125rem]">{event.event_id}</span>
                                        <span className="text-xs text-muted-foreground">{event.decision} · {event.app}</span>
                                    </CommandPrimitive.Item>
                                ))}
                            </CommandPrimitive.Group>
                            <CommandPrimitive.Group heading="Policies" className={GROUP}>
                                {policies.slice(0, query ? undefined : 3).map((policy) => (
                                    <CommandPrimitive.Item
                                        key={policy.policy_id}
                                        value={`policy ${policy.policy_id} ${policy.name}`}
                                        onSelect={() => run(() => onViewPolicy(policy.policy_id))}
                                        className={ITEM}
                                    >
                                        <ShieldCheck aria-hidden="true" />
                                        <span className="font-mono text-[0.8125rem]">{policy.policy_id}</span>
                                        <span className="flex-1 truncate text-muted-foreground">{policy.name}</span>
                                    </CommandPrimitive.Item>
                                ))}
                            </CommandPrimitive.Group>
                            <CommandPrimitive.Group heading="Settings" className={GROUP}>
                                <CommandPrimitive.Item value="toggle live mode pause resume" onSelect={() => run(() => setLive(!live))} className={ITEM}>
                                    {live ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                                    {live ? "Pause live events" : "Resume live events"}
                                </CommandPrimitive.Item>
                                <CommandPrimitive.Item value="toggle theme light dark mode" onSelect={() => run(onToggleTheme)} className={ITEM}>
                                    <Moon aria-hidden="true" /> Switch light or dark mode
                                </CommandPrimitive.Item>
                                <CommandPrimitive.Item value="keyboard shortcuts help" onSelect={() => run(onHelp)} className={ITEM}>
                                    <Keyboard aria-hidden="true" />
                                    <span className="flex-1">Keyboard shortcuts</span>
                                    <Kbd>?</Kbd>
                                </CommandPrimitive.Item>
                            </CommandPrimitive.Group>
                        </CommandPrimitive.List>
                    </CommandPrimitive>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}

/** The "?" sheet: every keyboard shortcut in one place */
export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className={OVERLAY} />
                <DialogPrimitive.Content className={`${PANEL} p-6`}>
                    <DialogPrimitive.Title className="text-lg font-semibold">Keyboard shortcuts</DialogPrimitive.Title>
                    <DialogPrimitive.Description className="mt-1 text-sm text-muted-foreground">
                        Press g, then a letter, to jump between views.
                    </DialogPrimitive.Description>
                    <dl className="mt-4 grid gap-0">
                        {SHORTCUTS.map((s) => (
                            <div key={s.label} className="flex items-center justify-between gap-4 border-t border-[var(--d-line)] py-2.5 text-sm">
                                <dt className="text-[var(--d-text-2)]">{s.label}</dt>
                                <dd className="flex gap-1">{s.keys.map((k) => <Kbd key={k}>{k}</Kbd>)}</dd>
                            </div>
                        ))}
                    </dl>
                    <DialogPrimitive.Close className="mt-5 h-10 rounded-full bg-foreground px-5 text-sm font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]">
                        Got it
                    </DialogPrimitive.Close>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
