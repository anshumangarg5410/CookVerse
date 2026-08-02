import React, { useState } from "react";
import Home from "./pages/Home/Home";
import UnderDevelopment from "./pages/UnderDevelopment/UnderDevelopment";

export default function App() {
  // const [view, setView] = useState("UD");
  const [view, setView] = useState("Working");

  if (view === "UD") {
    return <UnderDevelopment onBackToHome={() => setView("home")} />;
  }

  return <Home />;
}
