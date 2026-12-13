import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Lazy load pages for performance
const LandingPage = lazy(() => import("./pages/LandingPage").then(m => ({ default: m.LandingPage })));
const DashboardPage = lazy(() => import("./pages/DashboardPage").then(m => ({ default: m.DashboardPage })));
const AboutPage = lazy(() => import("./pages/AboutPage").then(m => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import("./pages/ContactPage").then(m => ({ default: m.ContactPage })));
const SandboxPage = lazy(() => import("./pages/SandboxPage").then(m => ({ default: m.SandboxPage })));
const RiskCalculatorPage = lazy(() => import("./pages/RiskCalculatorPage").then(m => ({ default: m.RiskCalculatorPage })));
const TrustCenterPage = lazy(() => import("./pages/TrustCenterPage").then(m => ({ default: m.TrustCenterPage })));
const StandardsPage = lazy(() => import("./pages/StandardsPage").then(m => ({ default: m.StandardsPage })));
const PricingPage = lazy(() => import("./pages/PricingPage").then(m => ({ default: m.PricingPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then(m => ({ default: m.NotFoundPage })));

import { PageLoader } from "./components/ui/PageLoader";
import { SmoothScrollProvider } from "./components/ui/SmoothScrollProvider";
import { ScrollToTop } from "./components/ui/ScrollToTop";
import { IntroLoader } from "./components/ui/IntroLoader";
import { Analytics } from "@vercel/analytics/react";

export default function App() {
  return (
    <Router>
      <SmoothScrollProvider>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard/:view?" element={<DashboardPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/sandbox" element={<SandboxPage />} />
            <Route path="/calculator" element={<RiskCalculatorPage />} />
            <Route path="/trust" element={<TrustCenterPage />} />
            <Route path="/standards" element={<StandardsPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </SmoothScrollProvider>
      <IntroLoader />
      <Analytics />
    </Router>
  );
}
