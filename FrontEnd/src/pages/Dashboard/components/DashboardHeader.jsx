import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

export default function DashboardHeader({ setSidebarOpen, onQuickAddClick, searchQuery, setSearchQuery }) {
  const { user } = useAuth();

  const chefName = user?.fullName || user?.username || "Chef";
  const skillTag = user?.skillLevel
    ? `${user.skillLevel.toUpperCase()}_CHEF`
    : "CHEF";

  return (
    <header className="sticky top-0 z-40 w-full px-6 md:px-12 py-5 flex justify-between items-center bg-charcoal/80 backdrop-blur-md border-b border-white/5">
      <div className="flex items-center space-x-4">
        {/* Mobile menu hamburger toggle */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden text-white/70 hover:text-white p-2 rounded-xl bg-white/5 border border-white/10"
        >
          <i className="fa-solid fa-bars text-lg"></i>
        </button>

        {/* Search Bar */}
        <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl px-4 md:px-6 py-2.5 w-60 sm:w-80 md:w-96 group focus-within:border-accent/40 transition-all">
          <i className="fa-solid fa-magnifying-glass text-white/20 mr-3 group-focus-within:text-accent transition-colors"></i>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recipes, ingredients, nutrients..."
            className="bg-transparent border-none outline-none text-xs md:text-sm text-white w-full hud-text lowercase font-bold placeholder:text-white/30"
          />
          <span className="text-[10px] text-white/20 ml-2 hud-text font-bold hidden sm:inline-block">
            ⌘K
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-4 md:space-x-8">
        {/* System Status Indicator */}
        <div className="hidden xl:flex items-center space-x-3 text-white/40">
          <span className="w-2 h-2 rounded-full bg-fresh animate-pulse"></span>
          <span className="hud-text font-bold text-xs text-fresh">KITCHEN // ONLINE</span>
        </div>

        <div className="flex items-center space-x-3 md:space-x-6">
          {/* Notification Button */}
          <button className="w-10 h-10 rounded-xl glass-morphism flex items-center justify-center text-white/60 hover:text-white relative transition-all">
            <i className="fa-solid fa-bell"></i>
            <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-charcoal"></span>
          </button>

          {/* Quick Add Action Button */}
          <button
            onClick={onQuickAddClick}
            className="bg-accent text-white h-10 px-4 md:px-6 rounded-xl hud-text font-bold text-[10px] flex items-center space-x-2 hover:brightness-125 transition-all shadow-lg shadow-accent/20 cursor-pointer"
          >
            <i className="fa-solid fa-plus"></i>
            <span className="hidden sm:inline">Quick Add</span>
          </button>

          <div className="h-10 w-1px bg-white/10 mx-1 hidden sm:block"></div>

          {/* User Profile Card */}
          <Link to="/settings" className="flex items-center space-x-3 group">
            <div className="text-right hidden sm:block">
              <p className="text-[11px] font-black font-unbounded leading-none text-white group-hover:text-accent transition-colors">
                {chefName}
              </p>
              <p className="hud-text text-[9px] text-fresh font-bold">{skillTag}</p>
            </div>
            <div className="w-10 h-10 rounded-xl border-2 border-accent/20 bg-accent/20 flex items-center justify-center text-accent font-bold text-sm shadow-md group-hover:border-accent transition-colors overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                chefName[0]?.toUpperCase()
              )}
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
