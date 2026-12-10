import { useState, useMemo } from "react";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";
import { DashboardView } from "./dashboard-view";
import { AIActivityView } from "./ai-activity-view";
import { PolicyEnforcementView } from "./policy-enforcement-view";
import { ShadowAIView } from "./shadow-ai-view";
import { AuditLogsView } from "./audit-logs-view";
import { SettingsView } from "./settings-view";
import { EventDetailPanel } from "./event-detail-panel";
import { GovernanceProvider, useGovernance } from "./governance-context";
import type { AIEvent } from "./types";
import { toast } from "sonner";

function SURODashboardContent() {
  const { events } = useGovernance();
  const [currentView, setCurrentView] = useState<string>("dashboard");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState<string>("7days");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activityDecisionFilter, setActivityDecisionFilter] = useState<string>("all");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => window.innerWidth < 768);

  const selectedEvent = useMemo(
    () => events.find(e => e.event_id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const handleEventClick = (event: AIEvent) => {
    setSelectedEventId(event.event_id);
  };

  const handleDrillDown = (decisionFilter: string) => {
    setActivityDecisionFilter(decisionFilter);
    setCurrentView("ai-activity");
  };

  const handleViewPolicy = (policyId: string) => {
    setSelectedEventId(null);
    setCurrentView("policy-enforcement");
    toast.info(`Viewing policy ${policyId}`);
  };

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <DashboardView
            timeFilter={timeFilter}
            onEventClick={handleEventClick}
            onDrillDown={handleDrillDown}
          />
        );
      case "ai-activity":
        return (
          <AIActivityView
            searchQuery={searchQuery}
            timeFilter={timeFilter}
            initialDecisionFilter={activityDecisionFilter}
            onEventClick={handleEventClick}
          />
        );
      case "policy-enforcement":
        return <PolicyEnforcementView />;
      case "shadow-ai":
        return <ShadowAIView onEventClick={handleEventClick} />;
      case "audit-logs":
        return (
          <AuditLogsView
            searchQuery={searchQuery}
            onEventClick={handleEventClick}
          />
        );
      case "settings":
        return <SettingsView />;
      default:
        return (
          <DashboardView
            timeFilter={timeFilter}
            onEventClick={handleEventClick}
            onDrillDown={handleDrillDown}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => {
          if (view === "ai-activity") {
            setActivityDecisionFilter("all");
          }
          setCurrentView(view);
        }}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          timeFilter={timeFilter}
          onTimeFilterChange={setTimeFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto w-full">
            {renderView()}
          </div>
        </main>
      </div>

      {selectedEvent && (
        <EventDetailPanel
          event={selectedEvent}
          onClose={() => setSelectedEventId(null)}
          onViewPolicy={handleViewPolicy}
        />
      )}
    </div>
  );
}

export function SURODashboard() {
  return (
    <GovernanceProvider>
      <SURODashboardContent />
    </GovernanceProvider>
  );
}
