import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { initEcho } from "./utils/echo-config.js"; // 👈 import de la config Echo

// ✅ Initialisation de Laravel Echo
const echo = initEcho();
if (echo) {
  window.Echo = echo;
}

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
);
