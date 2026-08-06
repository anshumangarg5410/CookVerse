import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home/Home";
import UnderDevelopment from "./pages/UnderDevelopment/UnderDevelopment";
import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";
import Logout from "./pages/Auth/Logout";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<UnderDevelopment />} />
      <Route path="/home" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="/under-development" element={<UnderDevelopment />} />
      <Route path="*" element={<Navigate to="/" replace={true} />} />
    </Routes>
  );
}



