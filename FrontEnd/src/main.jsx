import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.jsx";

import { ThemeProvider } from "./context/ThemeContext";
import { BackendHealthProvider } from "./context/BackendHealthContext";
import { AuthModalProvider } from "./context/AuthModalContext";
import { AuthProvider } from "./context/AuthContext";
import { GuestConversionProvider } from "./context/GuestConversionContext";

// Create a single stable QueryClient instance with performance-tuned defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes fresh
      gcTime: 1000 * 60 * 30, // 30 minutes garbage collection
      refetchOnWindowFocus: false, // Prevent distracting refetches on tab switch
      retry: 1, // Single retry on transient network errors
    },
  },
});

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <BackendHealthProvider>
            <AuthProvider>
              <AuthModalProvider>
                <GuestConversionProvider>
                  <BrowserRouter>
                    <App />
                  </BrowserRouter>
                </GuestConversionProvider>
              </AuthModalProvider>
            </AuthProvider>
          </BackendHealthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>
  );
}
