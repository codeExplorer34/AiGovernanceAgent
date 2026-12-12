import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Header, type ViewId } from "./dashboard/Header";
import { OverviewView } from "./dashboard/OverviewView";
import { ActivityView } from "./dashboard/ActivityView";
import { PoliciesView } from "./dashboard/PoliciesView";
import { ShadowAIView } from "./dashboard/ShadowAIView";
import { AuditView } from "./dashboard/AuditView";
import { SettingsView } from "./dashboard/SettingsView";
import { EventDrawer } from "./dashboard/EventDetail";
import { GovernanceProvider, useGovernance } from "./governance-context";
import type { AIEvent, DecisionType } from "./types";
import type { DashboardTheme } from "./dashboard/useDashboardTheme";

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
    const { events, shadowAI } = useGovernance();
    const [currentView, setCurrentView] = useState<ViewId>("dashboard");
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [timeFilter, setTimeFilter] = useState<TimeFilter>("7days");
    const [searchQuery, setSearchQuery] = useState("");
    const [decisionFilter, setDecisionFilter] = useState<DecisionFilter>("all");
    const isWide = useIsWide();

    const selectedEvent = useMemo(() => events.find((e) => e.event_id === selectedEventId) ?? null, [events, selectedEventId]);

    const pendingCount =
        events.filter((e) => e.decision === "Flagged" && (e.review_status ?? "Pending") === "Pending").length +
        shadowAI.filter((s) => s.status === "Under Review").length;

    const navigate = (view: ViewId) => {
        if (view === "ai-activity") setDecisionFilter("all");
        setSelectedEventId(null);
        setCurrentView(view);
        window.scrollTo({ top: 0 });
    };

    const openEvent = (event: AIEvent) => setSelectedEventId(event.event_id);

    const drillDown = (filter: DecisionFilter) => {
        setDecisionFilter(filter);
        setCurrentView("ai-activity");
    };

    const viewPolicy = (policyId: string) => {
        setSelectedEventId(null);
        setCurrentView("policy-enforcement");
        toast.info(`Showing policy ${policyId}`);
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
                    />
                );
            case "policy-enforcement":
                return <PoliciesView onViewEvents={() => drillDown("all")} onViewHistory={() => navigate("audit-logs")} />;
            case "shadow-ai":
                return <ShadowAIView />;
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
                        onSearch={(query) => {
                            setSearchQuery(query);
                            drillDown("all");
                        }}
                    />
                );
        }
    };

    return (
        <div className="min-h-screen suro-dash-bg px-4 pb-7 pt-5 text-foreground md:px-6">
            <div className="mx-auto flex max-w-[1392px] flex-col gap-5">
                <Header
                    currentView={currentView}
                    onNavigate={navigate}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    pendingCount={pendingCount}
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                />
                <main className="flex flex-col gap-5">{renderView()}</main>
            </div>
            {showDrawer && selectedEvent && (
                <EventDrawer event={selectedEvent} onClose={() => setSelectedEventId(null)} onViewPolicy={viewPolicy} />
            )}
        </div>
    );
}

export function SURODashboard({ theme, onToggleTheme }: ThemeProps) {
    return (
        <GovernanceProvider>
            <SURODashboardContent theme={theme} onToggleTheme={onToggleTheme} />
        </GovernanceProvider>
    );
}
