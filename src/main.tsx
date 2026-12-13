import React from "react"; // Added for React.StrictMode
import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
// Self-hosted fonts (F10): served from this site, so no request goes to Google and nothing blocks first paint
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/onest/wght.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "./styles/index.css";
import { SoundProvider } from "./app/components/ui/SoundProvider";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SoundProvider>
      <App />
    </SoundProvider>
  </React.StrictMode>
);
