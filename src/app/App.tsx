import React, { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import { PageLoader } from "./components/ui/PageLoader";
import { SmoothScrollProvider } from "./components/ui/SmoothScrollProvider";
import { PageTransition } from "./components/ui/PageTransition";
import { NOT_FOUND, ROUTES } from "./routes";
import { IntroLoader } from "./components/ui/IntroLoader";
import { Analytics } from "@vercel/analytics/react";

export default function App() {
  return (
    <Router>
      <SmoothScrollProvider>
        <PageTransition>
          {(location) => (
            <Suspense fallback={<PageLoader />}>
              <Routes location={location}>
                {ROUTES.map(({ path, Page }) => (
                  <Route key={path} path={path} element={<Page />} />
                ))}
                <Route path="*" element={<NOT_FOUND.Page />} />
              </Routes>
            </Suspense>
          )}
        </PageTransition>
      </SmoothScrollProvider>
      <IntroLoader />
      <Analytics />
    </Router>
  );
}
