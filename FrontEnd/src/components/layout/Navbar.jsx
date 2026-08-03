import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChefHat, Search, ArrowRight, User, LogOut } from "lucide-react";
import { NAV_LINKS } from "../../constants/landingData";
import { useAuth } from "../../context/AuthContext";

/**
 * Global Navigation Header Component.
 */
export default function Navbar() {
  const auth = useAuth();
  const isLoggedIn = auth.isLoggedIn;
  const user = auth.user;
  const logout = auth.logout;

  const navigate = useNavigate();

  // User name display fallback
  let userName = "Chef";
  if (user && user.name) {
    userName = user.name;
  }

  // Logout action handler
  function handleLogoutClick() {
    logout();
    navigate("/logout");
  }

  return (
    <nav className="flex items-center justify-between px-6 md:px-12 py-5 max-w-[1600px] mx-auto">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center gap-2 cursor-pointer">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-900/40">
          <ChefHat size={20} className="text-white" strokeWidth={2.2} />
        </div>
        <span className="text-xl font-bold tracking-tight">
          Cook<span className="text-amber-500">Verse</span>
        </span>
      </Link>

      {/* Navigation Links */}
      <div className="hidden lg:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-sm">
        {NAV_LINKS.map(function (linkTitle, index) {
          let linkClass = "px-4 py-1.5 rounded-full text-sm font-medium transition-all ";
          if (index === 0) {
            linkClass += "bg-white/10 text-white";
          } else {
            linkClass += "text-neutral-400 hover:text-white";
          }

          return (
            <a key={linkTitle} href="#" className={linkClass}>
              {linkTitle}
            </a>
          );
        })}
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-3">
        <button className="hidden sm:flex w-10 h-10 rounded-full border border-white/15 items-center justify-center text-neutral-300 hover:bg-white/5 transition">
          <Search size={17} />
        </button>

        {isLoggedIn ? (
          /* Logged In View */
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-full text-xs font-semibold text-amber-300">
              <User size={14} />
              <span>{userName}</span>
            </div>

            <button
              onClick={handleLogoutClick}
              className="flex items-center gap-1.5 text-sm font-semibold text-rose-400 hover:text-rose-300 px-4 py-2 rounded-full border border-rose-500/25 hover:bg-rose-500/10 transition"
            >
              <LogOut size={15} /> Logout
            </button>
          </div>
        ) : (
          /* Logged Out View */
          <React.Fragment>
            <Link
              to="/login"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-neutral-300 hover:text-white px-4 py-2 rounded-full hover:bg-white/5 transition"
            >
              <User size={15} /> Sign In
            </Link>

            <Link
              to="/signup"
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 transition-all text-sm font-semibold px-5 py-2.5 rounded-full shadow-lg shadow-orange-900/40 text-white"
            >
              Start Cooking <ArrowRight size={15} />
            </Link>
          </React.Fragment>
        )}
      </div>
    </nav>
  );
}



