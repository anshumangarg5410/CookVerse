import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Login from "./Login";
import SignUp from "./SignUp";
import Logout from "./Logout";

export default function AuthDemo({ initialView = "login" }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Determine current active view based on path or fallback initialView
  const currentPath = location.pathname.substring(1);
  const view = ["login", "signup", "logout"].includes(currentPath)
    ? currentPath
    : initialView;

  return (
    <div>
      {/* Navigation Bar / Switcher Header */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 bg-black/80 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-2xl">
        <Link
          to="/"
          className="px-3.5 py-1.5 rounded-full text-xs font-medium text-amber-400 hover:bg-white/10 transition"
        >
          ← Home
        </Link>
        <span className="w-px h-4 bg-white/20" />
        {[
          ["login", "Sign In", "/login"],
          ["signup", "Sign Up", "/signup"],
        ].map(([key, label, path]) => (
          <Link
            key={key}
            to={path}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
              view === key
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {view === "login" && (
        <Login
          onSwitch={() => navigate("/signup")}
          onLoggedIn={() => navigate("/")}
        />
      )}
      {view === "signup" && (
        <SignUp
          onSwitch={() => navigate("/login")}
          onSignedUp={() => navigate("/")}
        />
      )}
      {view === "logout" && (
        <Logout
          onSwitch={() => navigate("/login")}
          onBackToHome={() => navigate("/")}
        />
      )}
    </div>
  );
}


