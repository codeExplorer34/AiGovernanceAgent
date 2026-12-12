import React from "react";
import { Toaster } from "sonner";
import { SURODashboard } from "../components/suro-dashboard";

export function DashboardPage() {
    return (
        <>
            <SURODashboard />
            <Toaster theme="dark" position="bottom-right" richColors />
        </>
    );
}
