import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

import { ThemeProvider } from "./context/ThemeContext";
import { BackendHealthProvider } from "./context/BackendHealthContext";
import { AuthModalProvider } from "./context/AuthModalContext";
import { AuthProvider } from "./context/AuthContext";

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ThemeProvider>
        <BackendHealthProvider>
          <AuthProvider>
            <AuthModalProvider>
              <BrowserRouter>
                <App />
              </BrowserRouter>
            </AuthModalProvider>
          </AuthProvider>
        </BackendHealthProvider>
      </ThemeProvider>
    </StrictMode>
  );
}
