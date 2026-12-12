import React from "react";
import { Link } from "react-router-dom";
import { Bell, ChevronDown, Search } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../../lib/utils";
import { LogoMark } from "../marketing/Logo";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";

export type ViewId = "dashboard" | "ai-activity" | "policy-enforcement" | "shadow-ai" | "audit-logs" | "settings";

export const NAV_ITEMS: readonly { id: ViewId; label: string }[] = [
    { id: "dashboard", label: "Overview" },
    { id: "ai-activity", label: "AI activity" },
    { id: "policy-enforcement", label: "Policies" },
    { id: "shadow-ai", label: "Shadow AI" },
    { id: "audit-logs", label: "Audit log" },
    { id: "settings", label: "Settings" },
];

interface HeaderProps {
    currentView: ViewId;
    onNavigate: (view: ViewId) => void;
    searchQuery: string;
    onSearchChange: (query: string) => void;
    pendingCount: number;
}

export function Header({ currentView, onNavigate, searchQuery, onSearchChange, pendingCount }: HeaderProps) {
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
                    return (
                        <button
                            key={item.id}
                            type="button"
                            aria-current={active ? "page" : undefined}
                            onClick={() => onNavigate(item.id)}
                            className={cn(
                                "h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors",
                                "outline-none focus-visible:ring-2 focus-visible:ring-[#F4B78F]",
                                active ? "bg-foreground text-background" : "text-[#B4BDC9] hover:bg-white/[0.06] hover:text-foreground"
                            )}
                        >
                            {item.label}
                        </button>
                    );
                })}
            </nav>

            <div className="flex items-center gap-2.5">
                <label className="hidden h-11 w-[17.5rem] items-center gap-2 rounded-full border border-border bg-card pl-4 pr-3 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-[#F4B78F] md:flex">
                    <Search className="size-4 shrink-0" aria-hidden="true" />
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) => onSearchChange(event.target.value)}
                        placeholder="Search events or policies"
                        aria-label="Search events, teams or policies"
                        className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
                    />
                </label>

                <button
                    type="button"
                    onClick={() => onNavigate("dashboard")}
                    aria-label={`${pendingCount} items waiting for review`}
                    className="relative flex size-11 items-center justify-center rounded-full border border-white/[0.14] bg-card outline-none transition-colors hover:bg-[#1B2330] focus-visible:ring-2 focus-visible:ring-[#F4B78F]"
                >
                    <Bell className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
                    {pendingCount > 0 && <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-[#E98A52]" />}
                </button>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        aria-label="Account menu"
                        className="flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#F4B78F]"
                    >
                        <span className="flex size-11 items-center justify-center rounded-full bg-[#3A2A20] text-sm font-semibold">CO</span>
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
