import React from "react"; // Added for React.StrictMode
import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";
import { SoundProvider } from "./app/components/ui/SoundProvider";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SoundProvider>
      <App />
    </SoundProvider>
  </React.StrictMode>
);
