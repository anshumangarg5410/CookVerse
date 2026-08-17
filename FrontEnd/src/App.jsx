import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import RootLayout from "./components/layout/RootLayout";
import Home from "./pages/Home/Home";
import About from "./pages/About/About";
import Blog from "./pages/Blog/Blog";
import UnderDevelopment from "./pages/UnderDevelopment/UnderDevelopment";
import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";
import Logout from "./pages/Auth/Logout";
import AuthPage from "./pages/Auth/AuthPage";
import Settings from "./pages/Settings/Settings";
import Dashboard from "./pages/Dashboard/Dashboard";
import BackendModal from "./components/common/BackendModal";
import ScrollToTop from "./components/common/ScrollToTop";
import CulinaryScrollIndicator from "./components/common/CulinaryScrollIndicator";
import { loadBackend } from "./services/backendLoader.js";

export default function App() {
  const [backendError, setBackendError] = useState(0);
  const location = useLocation();

  useEffect(() => {
    const load = async () => {
      try {
        console.log("BACKEND LOADING...");
        setBackendError(0);

        let isSuccess = false;

        try {
          await loadBackend();
          isSuccess = true;
        } catch (error) {
          console.log("BACKEND ERROR:", error);
          isSuccess = false;
        }

        if (isSuccess) {
          setBackendError(1);
          document.body.style.overflow = "";
          console.log("Backend Successfully loaded");
        } else {
          setBackendError(-1);
          document.body.style.overflow = "hidden";
        }
      } catch (error) {
        console.log("CRITICAL BACKEND ERROR:", error);
        setBackendError(-1);
        document.body.style.overflow = "hidden";
      }
    };

    load();
  }, []);

  return (
    <>
      <ScrollToTop />
      <CulinaryScrollIndicator />
      <BackendModal backendError={backendError} />
      <div
        key={location.pathname}
        className="animate-pageTransition min-h-screen w-full bg-bg-page text-ink transition-colors duration-500"
      >
        <Routes location={location}>
          {/* Main App Routes wrapped in RootLayout with Outlet */}
          <Route element={<RootLayout />}>
            <Route path="/home" element={<Home backendError={backendError} />} />
            <Route path="/about" element={<About backendError={backendError} />} />
            <Route path="/blog" element={<Blog backendError={backendError} />} />
            <Route path="/settings" element={<Settings backendError={backendError} />} />
          </Route>

          {/* Standalone Dashboard Route */}
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Standalone & Auth Routes */}
          <Route path="/" element={<UnderDevelopment backendError={backendError} />} />
          <Route path="/auth" element={<AuthPage backendError={backendError} />} />
          <Route path="/login" element={<Login backendError={backendError} />} />
          <Route path="/signup" element={<SignUp backendError={backendError} />} />
          <Route path="/logout" element={<Logout backendError={backendError} />} />
          <Route path="/under-development" element={<UnderDevelopment backendError={backendError} />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

