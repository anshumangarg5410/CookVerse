import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home/Home";
import UnderDevelopment from "./pages/UnderDevelopment/UnderDevelopment";
import AuthDemo from "./pages/Auth/AuthDemo";

/**
 * Root Application Routing Component.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<AuthDemo initialView="login" />} />
      <Route path="/signup" element={<AuthDemo initialView="signup" />} />
      <Route path="/logout" element={<AuthDemo initialView="logout" />} />
      <Route path="/under-development" element={<UnderDevelopment />} />
      <Route path="*" element={<Navigate to="/" replace={true} />} />
    </Routes>
  );
}



