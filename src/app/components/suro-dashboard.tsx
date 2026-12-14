import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Header, type ViewId } from "./dashboard/Header";
import { OverviewView } from "./dashboard/OverviewView";
import { ActivityView } from "./dashboard/ActivityView";
import { PoliciesView } from "./dashboard/PoliciesView";
import { ShadowAIView } from "./dashboard/ShadowAIView";
import { VendorsView } from "./dashboard/security/VendorsView";
import { SecurityProvider, useSecurity } from "./security-context";
import { TriageView } from "./dashboard/triage/TriageView";
import { buildQueue } from "./dashboard/triage/queue";
import { ReasonProvider } from "./dashboard/ReasonDialog";
import { AuditView } from "./dashboard/AuditView";
import { SettingsView } from "./dashboard/SettingsView";
import { EventDrawer } from "./dashboard/EventDetail";
import { SkipLink } from "./ui/SkipLink";
import { CommandPalette, ShortcutsDialog, useDashboardShortcuts } from "./dashboard/CommandPalette";
import { ErrorBanner, ViewSkeleton } from "./dashboard/states";
import { AssistantBar } from "./dashboard/assistant/AssistantBar";
import type { AssistantAction } from "./dashboard/assistant/answer";
import { GovernanceProvider, useGovernance } from "./governance-context";
import type { AIEvent, DecisionType } from "./types";
import type { DashboardTheme } from "./dashboard/useDashboardTheme";

/** Each view's address under /dashboard; Overview is /dashboard itself */
const VIEW_SLUGS: Record<ViewId, string> = {
    dashboard: "",
    triage: "triage",
    "ai-activity": "activity",
    "policy-enforcement": "policies",
    "shadow-ai": "shadow-ai",
    vendors: "vendors",
    "audit-logs": "audit",
    settings: "settings",
};

const viewFromSlug = (slug: string | undefined): ViewId | null => {
    if (!slug) return "dashboard";
    const match = (Object.keys(VIEW_SLUGS) as ViewId[]).find((view) => VIEW_SLUGS[view] === slug);
    return match ?? null;
};

const viewPath = (view: ViewId): string => (VIEW_SLUGS[view] ? `/dashboard/${VIEW_SLUGS[view]}` : "/dashboard");

const VIEW_TITLES: Record<ViewId, string> = {
    dashboard: "Overview",
    triage: "Triage",
    "ai-activity": "AI activity",
    "policy-enforcement": "Policies",
    "shadow-ai": "Shadow AI",
    vendors: "AI vendors",
    "audit-logs": "Audit log",
    settings: "Settings",
};

export type TimeFilter = "today" | "7days" | "30days";
export type DecisionFilter = "all" | DecisionType;

/** Matches Tailwind's xl breakpoint, where AI activity shows the event detail beside the table */
const WIDE_QUERY = "(min-width: 1280px)";

function useIsWide(): boolean {
    const [wide, setWide] = useState(() => window.matchMedia(WIDE_QUERY).matches);
    useEffect(() => {
        const media = window.matchMedia(WIDE_QUERY);
        const update = () => setWide(media.matches);
        media.addEventListener("change", update);
        return () => media.removeEventListener("change", update);
    }, []);
    return wide;
}

interface ThemeProps {
    theme: DashboardTheme;
    onToggleTheme: () => void;
}

function SURODashboardContent({ theme, onToggleTheme }: ThemeProps) {
    const { view: requested } = useParams();
    if (viewFromSlug(requested) === null) return <Navigate to="/dashboard" replace />;
    return <DashboardBody theme={theme} onToggleTheme={onToggleTheme} />;
}

function DashboardBody({ theme, onToggleTheme }: ThemeProps) {
    const { events, shadowAI, status, retry, live, setLive } = useGovernance();
    const { view: slug } = useParams();
    const routerNavigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const currentView = viewFromSlug(slug) ?? "dashboard";
    const setCurrentView = (view: ViewId) => routerNavigate(viewPath(view));
    // The open event lives in the address (?event=evt_2026_003), so it can be shared and survives a reload
    const selectedEventId = searchParams.get("event");
    const setSelectedEventId = useCallback(
        (id: string | null) =>
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    if (id) next.set("event", id);
                    else next.delete("event");
                    return next;
                },
                { replace: id === null }
            ),
        [setSearchParams]
    );
    const [paletteOpen, setPaletteOpen] = useState(false);
    const [helpOpen, setHelpOpen] = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const [timeFilter, setTimeFilter] = useState<TimeFilter>("7days");
    const [searchQuery, setSearchQuery] = useState("");
    const [decisionFilter, setDecisionFilter] = useState<DecisionFilter>("all");
    const isWide = useIsWide();

    useEffect(() => {
        document.title = `${VIEW_TITLES[currentView]} · SURO demo`;
    }, [currentView]);

    useDashboardShortcuts({
        onPalette: () => setPaletteOpen((open) => !open),
        onHelp: () => setHelpOpen(true),
        onSearch: () => {
            if (searchRef.current && searchRef.current.offsetParent !== null) searchRef.current.focus();
            else setMobileSearchOpen(true);
        },
        onGo: (view) => navigate(view),
    });

    const selectedEvent = useMemo(() => events.find((e) => e.event_id === selectedEventId) ?? null, [events, selectedEventId]);

    // The bell counts the same queue Triage shows
    const { mcpServers, vendors, deletions } = useSecurity();
    const pendingCount = useMemo(
        () => buildQueue({ events, shadowAI, mcpServers, vendors, deletions, local: {} }).length,
        [events, shadowAI, mcpServers, vendors, deletions]
    );

    const navigate = (view: ViewId) => {
        if (view === "ai-activity") setDecisionFilter("all");
        setCurrentView(view);
    };

    const openEvent = (event: AIEvent) => setSelectedEventId(event.event_id);

    const drillDown = (filter: DecisionFilter) => {
        setDecisionFilter(filter);
        setCurrentView("ai-activity");
    };

    const viewPolicy = (policyId: string) => {
        setCurrentView("policy-enforcement");
        toast.info(`Showing policy ${policyId}`);
    };

    const runAssistantAction = (action: AssistantAction) => {
        switch (action.kind) {
            case "event":
                routerNavigate(`${viewPath("ai-activity")}?event=${encodeURIComponent(action.eventId)}`);
                return;
            case "policy":
                viewPolicy(action.policyId);
                return;
            case "decision":
                drillDown(action.decision);
                return;
            case "search":
                setSearchQuery(action.query);
                drillDown("all");
                return;
            default:
                routerNavigate(`${viewPath(action.view)}${action.tab ? `?tab=${encodeURIComponent(action.tab)}` : ""}`);
        }
    };

    // On AI activity at wide widths the detail sits beside the table, so no drawer is needed there
    const showDrawer = selectedEvent !== null && !(currentView === "ai-activity" && isWide);

    const renderView = () => {
        switch (currentView) {
            case "ai-activity":
                return (
                    <ActivityView
                        searchQuery={searchQuery}
                        timeFilter={timeFilter}
                        decisionFilter={decisionFilter}
                        onDecisionFilterChange={setDecisionFilter}
                        selectedEvent={selectedEvent}
                        onEventClick={openEvent}
                        onCloseEvent={() => setSelectedEventId(null)}
                        onViewPolicy={viewPolicy}
                        showInlineDetail={isWide}
                        onClearSearch={() => setSearchQuery("")}
                    />
                );
            case "policy-enforcement":
                return <PoliciesView onViewEvents={() => drillDown("all")} onViewHistory={() => navigate("audit-logs")} />;
            case "triage":
                return (
                    <TriageView
                        onOpenEvent={openEvent}
                        onOpenView={(view, tab) => routerNavigate(`${viewPath(view)}${tab ? `?tab=${encodeURIComponent(tab)}` : ""}`)}
                    />
                );
            case "shadow-ai":
                return <ShadowAIView />;
            case "vendors":
                return <VendorsView />;
            case "audit-logs":
                return <AuditView searchQuery={searchQuery} onEventClick={openEvent} />;
            case "settings":
                return <SettingsView />;
            default:
                return (
                    <OverviewView
                        timeFilter={timeFilter}
                        onTimeFilterChange={setTimeFilter}
                        onEventClick={openEvent}
                        onDrillDown={drillDown}
                        onNavigate={navigate}
                    />
                );
        }
    };

    return (
        <div className="min-h-screen suro-dash-bg px-4 pb-32 pt-5 text-foreground md:px-6 xl:px-8">
            <SkipLink />
            <div className="flex w-full flex-col gap-5">
                <Header
                    currentView={currentView}
                    onNavigate={navigate}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    pendingCount={pendingCount}
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                    live={live}
                    onToggleLive={() => setLive(!live)}
                    onOpenPalette={() => setPaletteOpen(true)}
                    searchRef={searchRef}
                    mobileSearchOpen={mobileSearchOpen}
                    onMobileSearchChange={setMobileSearchOpen}
                />
                <main id="main" tabIndex={-1} aria-busy={status === "loading"} className="flex flex-col gap-5 outline-none">
                    {status === "error" && <ErrorBanner onRetry={retry} />}
                    {status === "ready" ? renderView() : <ViewSkeleton view={currentView} />}
                </main>
            </div>
            <CommandPalette
                open={paletteOpen}
                onOpenChange={setPaletteOpen}
                onGo={navigate}
                onOpenEvent={(event) => routerNavigate(`${viewPath("ai-activity")}?event=${encodeURIComponent(event.event_id)}`)}
                onViewPolicy={viewPolicy}
                onToggleTheme={onToggleTheme}
                onHelp={() => setHelpOpen(true)}
            />
            <ShortcutsDialog open={helpOpen} onOpenChange={setHelpOpen} />
            {status === "ready" && <AssistantBar onAction={runAssistantAction} context={selectedEvent ? { label: selectedEvent.event_id, ref: selectedEvent.event_id } : null} />}
            {status === "ready" && showDrawer && selectedEvent && (
                <EventDrawer event={selectedEvent} onClose={() => setSelectedEventId(null)} onViewPolicy={viewPolicy} />
            )}
        </div>
    );
}

export function SURODashboard({ theme, onToggleTheme }: ThemeProps) {
    return (
        <GovernanceProvider>
            <SecurityProvider>
                <ReasonProvider>
                    <SURODashboardContent theme={theme} onToggleTheme={onToggleTheme} />
                </ReasonProvider>
            </SecurityProvider>
        </GovernanceProvider>
    );
}
