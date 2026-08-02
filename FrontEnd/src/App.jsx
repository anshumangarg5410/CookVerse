import React, { useState } from "react";
import Home from "./pages/Home/Home";
import UnderDevelopment from "./pages/UnderDevelopment/UnderDevelopment";
import AuthDemo from "./pages/Auth/AuthDemo";

export default function App() {
  Views: 'home' | 'login' | 'signup' | 'under-development'
  const [view, setView] = useState("ud");
  // const [view, setView] = useState("home");

  if (view === "ud") {
    return <UnderDevelopment onBackToHome={() => setView("home")} />;
  }

  if (view === "login" || view === "signup") {
    return (
      <AuthDemo
        initialView={view}
        onBackToHome={() => setView("home")}
      />
    );
  }

  return <Home onOpenAuth={(targetView = "login") => setView(targetView)} />;
}
