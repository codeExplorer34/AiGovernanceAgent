import { useCallback, useEffect, useState } from "react";

export type DashboardTheme = "dark" | "light";

const STORAGE_KEY = "suro-dashboard-theme";
const LIGHT_CLASS = "suro-light";

function readStoredTheme(): DashboardTheme {
    try {
        return window.localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
    } catch {
        // Storage can be blocked (private mode, strict settings); fall back to the site's dark look
        return "dark";
    }
}

/**
 * The dashboard's own light/dark choice. It swaps the root class so menus and
 * toasts rendered in portals follow, and restores the site's dark class when
 * the dashboard unmounts.
 */
export function useDashboardTheme(): { theme: DashboardTheme; toggleTheme: () => void } {
    const [theme, setTheme] = useState<DashboardTheme>(readStoredTheme);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle("dark", theme === "dark");
        root.classList.toggle(LIGHT_CLASS, theme === "light");
        try {
            window.localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // Not saving the choice is harmless; it only resets on the next visit
        }
    }, [theme]);

    useEffect(
        () => () => {
            document.documentElement.classList.remove(LIGHT_CLASS);
            document.documentElement.classList.add("dark");
        },
        []
    );

    const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
    return { theme, toggleTheme };
}
