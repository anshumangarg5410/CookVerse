import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Login from "./Login";
import SignUp from "./SignUp";
import Logout from "./Logout";

// Available tabs for authentication navigation
const AUTH_TABS = [
  { id: "login", label: "Sign In", path: "/login" },
  { id: "signup", label: "Sign Up", path: "/signup" },
];

/**
 * AuthDemo container page that switches between Login, SignUp, and Logout views.
 */
export default function AuthDemo(props) {
  const initialView = props.initialView ? props.initialView : "login";

  const location = useLocation();
  const navigate = useNavigate();

  // Extract path name without leading slash (e.g. "login")
  const currentPath = location.pathname.substring(1);

  let activeView = initialView;
  if (currentPath === "login" || currentPath === "signup" || currentPath === "logout") {
    activeView = currentPath;
  }

  // Navigation handlers
  function handleGoToSignup() {
    navigate("/signup");
  }

  function handleGoToLogin() {
    navigate("/login");
  }

  function handleGoToHome() {
    navigate("/");
  }

  return (
    <div>
      {/* Navigation Switcher Bar */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 bg-black/80 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-2xl">
        <Link
          to="/"
          className="px-3.5 py-1.5 rounded-full text-xs font-medium text-amber-400 hover:bg-white/10 transition"
        >
          ← Home
        </Link>
        <span className="w-px h-4 bg-white/20" />

        {AUTH_TABS.map(function (tab) {
          const isSelected = activeView === tab.id;
          let linkStyle = "px-4 py-1.5 rounded-full text-xs font-medium transition ";
          if (isSelected) {
            linkStyle += "bg-gradient-to-r from-orange-500 to-amber-500 text-white";
          } else {
            linkStyle += "text-neutral-400 hover:text-white";
          }

          return (
            <Link key={tab.id} to={tab.path} className={linkStyle}>
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Main View Display */}
      {activeView === "login" ? (
        <Login onSwitch={handleGoToSignup} onLoggedIn={handleGoToHome} />
      ) : null}

      {activeView === "signup" ? (
        <SignUp onSwitch={handleGoToLogin} onSignedUp={handleGoToHome} />
      ) : null}

      {activeView === "logout" ? (
        <Logout onSwitch={handleGoToLogin} onBackToHome={handleGoToHome} />
      ) : null}
    </div>
  );
}



