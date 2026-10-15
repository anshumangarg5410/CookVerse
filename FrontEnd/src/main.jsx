import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

import { ThemeProvider } from "./context/ThemeContext";
import { AuthModalProvider } from "./context/AuthModalContext";

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ThemeProvider>
        <AuthModalProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthModalProvider>
      </ThemeProvider>
    </StrictMode>
  );
}
