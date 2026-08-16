import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Sparkles, LogOut, User, Settings as SettingsIcon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-6 md:top-8 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl glass-morphism rounded-2xl md:rounded-[2rem] px-6 md:px-10 py-3.5 md:py-4 flex justify-between items-center shadow-2xl border border-white/10">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center space-x-3 group">
        <img
          src="/logo1.png"
          alt="CookVerse Logo"
          className="h-9 md:h-11 w-auto filter drop-shadow-[0_0_12px_rgba(240,100,24,0.5)] group-hover:scale-105 transition-transform"
        />
        <span className="text-lg md:text-xl font-bold tracking-tight text-white font-ogg hidden sm:inline-block">
          Cook<span className="text-accent">Verse</span>
        </span>
      </Link>

      {/* Nav Links */}
      <div className="hidden lg:flex items-center space-x-8 text-sm font-semibold tracking-wide text-white/80">
        <Link
          to="/home"
          className={`transition-colors hover:text-accent ${
            isActive("/home") ? "text-accent font-bold" : ""
          }`}
        >
          Home
        </Link>
        <Link
          to="/about"
          className={`transition-colors hover:text-accent ${
            isActive("/about") ? "text-accent font-bold" : ""
          }`}
        >
          About
        </Link>
        <Link
          to="/blog"
          className={`transition-colors hover:text-accent ${
            isActive("/blog") ? "text-accent font-bold" : ""
          }`}
        >
          Blog
        </Link>
        <a href="/home#features" className="hover:text-accent transition-colors">
          Features
        </a>
        <a href="/home#lab" className="hover:text-accent transition-colors">
          Recipe Lab
        </a>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-3 md:space-x-5">
        {/* User Profile Tag -> Links to Settings */}
        {isAuthenticated ? (
          <Link
            to="/settings"
            title="Account Settings"
            className="hidden md:flex items-center space-x-3 bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-xl shadow-inner transition-all cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-full bg-accent/20 text-accent font-bold flex items-center justify-center text-xs border border-accent/40 group-hover:scale-105 transition-transform">
              {user?.fullName ? user.fullName[0].toUpperCase() : <User size={14} />}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-white max-w-[120px] truncate group-hover:text-accent transition-colors">
                {user?.fullName || user?.username}
              </span>
              <span className="text-[9px] font-mono text-accent uppercase font-bold tracking-wider">
                Chef Settings
              </span>
            </div>
          </Link>
        ) : (
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] uppercase font-mono tracking-widest text-white/50 font-semibold">
              ENGINE STATUS
            </span>
            <span className="text-[11px] font-mono font-bold text-fresh flex items-center gap-1.5">
              ACTIVE{" "}
              <span className="w-2 h-2 bg-fresh rounded-full animate-pulse shadow-[0_0_8px_#00FF66]"></span>
            </span>
          </div>
        )}

        {/* Start Cooking Button */}
        {isAuthenticated ? (
          <button
            type="button"
            onClick={(e) => e.preventDefault()}
            className="bg-accent hover:bg-accent/90 text-white font-bold px-4 md:px-6 py-2.5 md:py-3 rounded-xl text-xs md:text-sm transition-all shadow-lg shadow-accent/20 flex items-center gap-2 cursor-default"
          >
            <Sparkles size={15} /> Start Cooking
          </button>
        ) : (
          <Link
            to="/auth"
            className="bg-accent hover:bg-accent/90 text-white font-bold px-5 md:px-7 py-2.5 md:py-3 rounded-xl text-xs md:text-sm transition-all shadow-lg shadow-accent/20 hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={15} /> Start Cooking
          </Link>
        )}

        {/* Settings & Logout Icons when Logged In */}
        {isAuthenticated && (
          <div className="flex items-center space-x-2">
            <Link
              to="/settings"
              title="Settings"
              className="p-2.5 text-white/70 hover:text-accent bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10 flex items-center justify-center cursor-pointer"
            >
              <SettingsIcon size={16} />
            </Link>
            <Link
              to="/logout"
              title="Sign Out"
              className="p-2.5 text-white/60 hover:text-red-400 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10 flex items-center justify-center cursor-pointer"
            >
              <LogOut size={16} />
            </Link>
          </div>
        )}

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden text-white/80 hover:text-white p-1 cursor-pointer"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 mt-3 glass-morphism rounded-2xl p-6 space-y-4 shadow-2xl flex flex-col lg:hidden z-50 animate-fadeIn bg-charcoal/95 border border-white/10 text-left">
          {isAuthenticated && (
            <Link
              to="/settings"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-3 p-3 bg-white/5 rounded-xl border border-white/10 mb-2 hover:border-accent/40 transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-accent/20 text-accent font-bold flex items-center justify-center text-sm border border-accent/40">
                {user?.fullName ? user.fullName[0].toUpperCase() : <User size={16} />}
              </div>
              <div className="flex flex-col text-left">
                <span className="text-sm font-bold text-white">
                  {user?.fullName || user?.username}
                </span>
                <span className="text-[10px] font-mono text-accent font-bold">
                  Settings &amp; Preferences →
                </span>
              </div>
            </Link>
          )}

          <Link
            to="/home"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/90 hover:text-accent text-sm font-semibold py-1"
          >
            Home
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/90 hover:text-accent text-sm font-semibold py-1"
          >
            About
          </Link>
          <Link
            to="/blog"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/90 hover:text-accent text-sm font-semibold py-1"
          >
            Blog
          </Link>
          <a
            href="/home#features"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/90 hover:text-accent text-sm font-semibold py-1"
          >
            Features
          </a>
          <a
            href="/home#lab"
            onClick={() => setMobileMenuOpen(false)}
            className="text-white/90 hover:text-accent text-sm font-semibold py-1"
          >
            Recipe Lab
          </a>

          {isAuthenticated && (
            <div className="pt-3 border-t border-white/10 space-y-2">
              <Link
                to="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="text-white/90 hover:text-accent text-sm font-bold py-1 flex items-center gap-2"
              >
                <SettingsIcon size={16} /> Account Settings
              </Link>
              <Link
                to="/logout"
                onClick={() => setMobileMenuOpen(false)}
                className="text-red-400 hover:text-red-300 text-sm font-bold py-1 flex items-center gap-2"
              >
                <LogOut size={16} /> Sign Out
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
