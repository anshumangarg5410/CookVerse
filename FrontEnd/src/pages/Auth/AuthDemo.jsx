import React, { useState } from "react";
import Login from "./Login";
import SignUp from "./SignUp";
import Logout from "./Logout";

export default function AuthDemo({ initialView = "login", onBackToHome }) {
  const [view, setView] = useState(initialView); // login | signup | logout

  return (
    <div>
      {/* Navigation Bar / Switcher Header */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 bg-black/80 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-2xl">
        <button
          onClick={onBackToHome}
          className="px-3.5 py-1.5 rounded-full text-xs font-medium text-amber-400 hover:bg-white/10 transition"
        >
          ← Home
        </button>
        <span className="w-px h-4 bg-white/20" />
        {[
          ["login", "Sign In"],
          ["signup", "Sign Up"],
          ["logout", "Logout"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setView(key)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
              view === key
                ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === "login" && (
        <Login
          onSwitch={() => setView("signup")}
          onLoggedIn={() => setView("logout")}
        />
      )}
      {view === "signup" && (
        <SignUp
          onSwitch={() => setView("login")}
          onSignedUp={() => setView("logout")}
        />
      )}
      {view === "logout" && (
        <Logout
          onSwitch={() => setView("login")}
          onBackToHome={onBackToHome}
        />
      )}
    </div>
  );
}
