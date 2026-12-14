import React, { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Link } from "react-router-dom";
import { Activity, Bell, Building2, Inbox, ChevronDown, LayoutGrid, Moon, Radar, ScrollText, Search, Settings, ShieldCheck, Sun, X, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { LogoMark } from "../marketing/Logo";
import type { DashboardTheme } from "./useDashboardTheme";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";

export type ViewId = "dashboard" | "triage" | "ai-activity" | "policy-enforcement" | "shadow-ai" | "vendors" | "audit-logs" | "settings";

export const NAV_ITEMS: readonly { id: ViewId; label: string; icon: LucideIcon }[] = [
    { id: "dashboard", label: "Overview", icon: LayoutGrid },
    { id: "triage", label: "Triage", icon: Inbox },
    { id: "ai-activity", label: "AI activity", icon: Activity },
    { id: "policy-enforcement", label: "Policies", icon: ShieldCheck },
    { id: "shadow-ai", label: "Shadow AI", icon: Radar },
    { id: "vendors", label: "Vendors", icon: Building2 },
    { id: "audit-logs", label: "Audit log", icon: ScrollText },
    { id: "settings", label: "Settings", icon: Settings },
];

interface HeaderProps {
    currentView: ViewId;
    onNavigate: (view: ViewId) => void;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    pendingCount: number;
    theme: DashboardTheme;
    onToggleTheme: () => void;
    live: boolean;
    onToggleLive: () => void;
    onOpenPalette: () => void;
    searchRef: React.RefObject<HTMLInputElement>;
    mobileSearchOpen: boolean;
    onMobileSearchChange: (open: boolean) => void;
}

const ROUND_BUTTON =
    "relative flex size-11 shrink-0 items-center justify-center rounded-full border border-[var(--d-line-strong)] bg-card outline-none transition-colors hover:bg-[var(--d-surface)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]";

/** Below 768px the search field becomes a full-width sheet that drops from the top */
function MobileSearch({ open, onOpenChange, value, onChange }: { open: boolean; onOpenChange: (open: boolean) => void; value: string; onChange: (q: string) => void }) {
    const [draft, setDraft] = useState(value);
    return (
        <DialogPrimitive.Root
            open={open}
            onOpenChange={(next) => {
                if (next) setDraft(value);
                onOpenChange(next);
            }}
        >
            <DialogPrimitive.Trigger aria-label="Search events or policies" className={cn(ROUND_BUTTON, "md:hidden")}>
                <Search className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content
                    aria-describedby={undefined}
                    className="fixed inset-x-0 top-0 z-50 border-b border-[var(--d-line-strong)] bg-card px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-foreground shadow-[0_16px_40px_rgba(0,0,0,0.35)] data-[state=open]:animate-in data-[state=open]:slide-in-from-top motion-reduce:animate-none"
                >
                    <DialogPrimitive.Title className="sr-only">Search</DialogPrimitive.Title>
                    <form
                        role="search"
                        onSubmit={(event) => {
                            event.preventDefault();
                            onChange(draft.trim());
                            onOpenChange(false);
                        }}
                        className="flex items-center gap-2"
                    >
                        <label className="flex h-12 flex-1 items-center gap-2 rounded-full border border-[var(--d-line-strong)] bg-background pl-4 pr-3 focus-within:ring-2 focus-within:ring-[var(--d-focus)]">
                            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            <input
                                autoFocus
                                type="search"
                                enterKeyHint="search"
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                placeholder="Events, teams, models or policies"
                                aria-label="Search events, teams or policies"
                                className="suro-bare-input min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                            />
                        </label>
                        <DialogPrimitive.Close aria-label="Close search" className={ROUND_BUTTON}>
                            <X className="size-[18px]" aria-hidden="true" />
                        </DialogPrimitive.Close>
                    </form>
                    <p className="mt-2.5 px-1 text-xs text-muted-foreground">Press search to see matching AI activity.</p>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}

export function Header(props: HeaderProps) {
    const { currentView, onNavigate, searchQuery, onSearchChange, pendingCount, theme, onToggleTheme, live, onToggleLive, onOpenPalette, searchRef, mobileSearchOpen, onMobileSearchChange } = props;
    const nextTheme = theme === "dark" ? "light" : "dark";
    return (
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <Link to="/" aria-label="SURO home" className="flex items-center gap-2.5 rounded-xl text-[1.0625rem] font-semibold tracking-[0.08em]">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#D9622B] text-[#FFF6EE]">
                    <LogoMark size={26} />
                </span>
                SURO
            </Link>

            <nav
                aria-label="Dashboard"
                className="order-last flex w-full gap-0.5 overflow-x-auto rounded-full [scrollbar-width:none] border border-border bg-card p-1 lg:order-none lg:w-auto"
            >
                {NAV_ITEMS.map((item) => {
                    const active = item.id === currentView;
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            aria-current={active ? "page" : undefined}
                            onClick={() => onNavigate(item.id)}
                            className={cn(
                                "flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors",
                                "outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]",
                                active ? "bg-foreground text-background" : "text-[var(--d-text-2)] hover:bg-[var(--d-hover)] hover:text-foreground"
                            )}
                        >
                            <Icon className="size-4" strokeWidth={1.8} aria-hidden="true" />
                            {item.label}
                        </button>
                    );
                })}
            </nav>

            <div className="flex items-center gap-2.5">
                <label className="hidden h-11 w-[17.5rem] items-center gap-2 rounded-full border border-border bg-card pl-4 pr-3 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-[var(--d-focus)] md:flex">
                    <Search className="size-4 shrink-0" aria-hidden="true" />
                    <input
                        ref={searchRef}
                        type="search"
                        value={searchQuery}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Search events or policies"
                        aria-label="Search events, teams or policies"
                        className="suro-bare-input min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
                    />
                    <button
                        type="button"
                        onClick={onOpenPalette}
                        aria-label="Open the command palette"
                        title="Command palette (Ctrl K)"
                        className="shrink-0 rounded-md border border-[var(--d-line-strong)] bg-[var(--d-surface)] px-1.5 py-0.5 font-mono text-xs text-[var(--d-text-2)] outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                    >
                        ⌘K
                    </button>
                </label>

                <MobileSearch
                    open={mobileSearchOpen}
                    onOpenChange={onMobileSearchChange}
                    value={searchQuery}
                    onChange={(query) => {
                        onSearchChange(query);
                        // Only AI activity and the audit log filter by search, so results show there
                        if (query && currentView !== "ai-activity" && currentView !== "audit-logs") onNavigate("ai-activity");
                    }}
                />

                <button
                    type="button"
                    onClick={onToggleLive}
                    aria-pressed={live}
                    aria-label={live ? "Live events on. Pause them." : "Live events paused. Resume them."}
                    title={live ? "Pause live events" : "Resume live events"}
                    className={cn(ROUND_BUTTON, "w-auto gap-2 px-3.5 text-sm font-medium max-sm:w-11 max-sm:px-0")}
                >
                    <span className={cn("relative flex size-2.5")} aria-hidden="true">
                        {live && <span className="absolute inset-0 animate-ping rounded-full bg-[#E98A52] opacity-60 motion-reduce:hidden" />}
                        <span className={cn("relative size-2.5 rounded-full", live ? "bg-[#E98A52]" : "bg-muted-foreground")} />
                    </span>
                    <span className="max-sm:hidden">{live ? "Live" : "Paused"}</span>
                </button>

                <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label={`Switch to ${nextTheme} mode`}
                    title={`Switch to ${nextTheme} mode`}
                    className="flex size-11 items-center justify-center rounded-full border border-[var(--d-line-strong)] bg-card outline-none transition-colors hover:bg-[var(--d-surface)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                >
                    {theme === "dark" ? <Sun className="size-[18px]" strokeWidth={1.8} aria-hidden="true" /> : <Moon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />}
                </button>

                <button
                    type="button"
                    onClick={() => onNavigate("triage")}
                    aria-label={`${pendingCount} items waiting in triage`}
                    className="relative flex size-11 items-center justify-center rounded-full border border-[var(--d-line-strong)] bg-card outline-none transition-colors hover:bg-[var(--d-surface)] focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                >
                    <Bell className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
                    {pendingCount > 0 && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[#E98A52]" />}
                </button>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        aria-label="Account menu"
                        className="flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--d-focus)]"
                    >
                        <span className="flex size-11 items-center justify-center rounded-full bg-[var(--d-avatar-3)] text-sm font-semibold">CO</span>
                        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <div className="px-2 py-1.5">
                            <p className="text-sm font-medium">Compliance Officer</p>
                            <p className="text-xs text-muted-foreground">admin@company.com</p>
                        </div>
                        <DropdownMenuItem onClick={() => toast.info("Profile settings are not part of this demo.")}>Profile</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onNavigate("settings")}>Settings</DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link to="/">Back to the site</Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
