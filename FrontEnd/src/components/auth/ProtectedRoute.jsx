import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAuthModal } from "../../context/AuthModalContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { openLogin } = useAuthModal();

  if (isLoading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-[#0B0F17]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-[#FF9F43] border-t-transparent rounded-full animate-spin" />
          <p className="text-white/70 text-sm font-medium">Loading CookVerse...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Prompt login modal on landing page
    setTimeout(() => {
      openLogin();
    }, 100);
    return <Navigate to="/" replace />;
  }

  return children;
}
