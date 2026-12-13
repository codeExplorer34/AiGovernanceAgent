import { lazy, type ComponentType, type LazyExoticComponent } from "react";

type PageModule = Promise<{ default: ComponentType }>;

interface PageRoute {
    path: string;
    /** Loads the page's code; called early so a page is ready before the transition reveals it */
    load: () => PageModule;
    Page: LazyExoticComponent<ComponentType>;
}

function page(path: string, load: () => PageModule): PageRoute {
    return { path, load, Page: lazy(load) };
}

export const ROUTES: readonly PageRoute[] = [
    page("/", () => import("./pages/LandingPage").then((m) => ({ default: m.LandingPage }))),
    page("/dashboard/:view?", () => import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))),
    page("/about", () => import("./pages/AboutPage").then((m) => ({ default: m.AboutPage }))),
    page("/contact", () => import("./pages/ContactPage").then((m) => ({ default: m.ContactPage }))),
    page("/sandbox", () => import("./pages/SandboxPage").then((m) => ({ default: m.SandboxPage }))),
    page("/calculator", () => import("./pages/RiskCalculatorPage").then((m) => ({ default: m.RiskCalculatorPage }))),
    page("/trust", () => import("./pages/TrustCenterPage").then((m) => ({ default: m.TrustCenterPage }))),
    page("/standards", () => import("./pages/StandardsPage").then((m) => ({ default: m.StandardsPage }))),
    page("/pricing", () => import("./pages/PricingPage").then((m) => ({ default: m.PricingPage }))),
];

export const NOT_FOUND = page("*", () => import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

function matches(route: PageRoute, pathname: string): boolean {
    if (route.path.endsWith("/:view?")) {
        const base = route.path.replace("/:view?", "");
        return pathname === base || pathname.startsWith(`${base}/`);
    }
    return route.path === pathname || `${route.path}/` === pathname;
}

/** Starts loading the code for whichever page `pathname` shows. Never rejects; a failed load shows on render. */
export function preloadPage(pathname: string): Promise<void> {
    const route = ROUTES.find((candidate) => matches(candidate, pathname)) ?? NOT_FOUND;
    return route.load().then(
        () => undefined,
        () => undefined
    );
}

/** Moving between dashboard views is in-app navigation, not a page change */
export function isDashboard(pathname: string): boolean {
    return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}
