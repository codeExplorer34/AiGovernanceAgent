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
            {/* Confirmations appear as a dark pill at the top, like "Sent to Priya Raman" */}
            <Toaster theme="dark" position="top-center" offset={20} toastOptions={{ className: "suro-toast" }} />
        </>
    );
}
