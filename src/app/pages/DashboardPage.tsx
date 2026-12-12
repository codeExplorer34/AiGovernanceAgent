import React from "react";
import { Toaster } from "sonner";
import { SURODashboard } from "../components/suro-dashboard";
import { useDashboardTheme } from "../components/dashboard/useDashboardTheme";
import "../../styles/dashboard.css";

export function DashboardPage() {
    const { theme, toggleTheme } = useDashboardTheme();
    return (
        <>
            <SURODashboard theme={theme} onToggleTheme={toggleTheme} />
            <Toaster theme={theme} position="bottom-right" richColors />
        </>
    );
}
