import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

export default function DashboardSidebar({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen }) {
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  const navItems = [
    { section: "Kitchen", icon: "fa-leaf", items: [
      { id: "kitchen_home", label: "Kitchen Home", icon: "fa-house-chimney" },
      { id: "saved_recipes", label: "Saved Recipes", icon: "fa-hat-chef" },
      { id: "personal_chef", label: "Personal Chef", icon: "fa-wand-sparkles" },
      { id: "live_cooking", label: "Live Cooking", icon: "fa-utensils" },
      { id: "food_scanner", label: "Food Scanner", icon: "fa-barcode-read" },
    ]},
    { section: "Collections", icon: "fa-spoon", items: [
      { id: "personal_chef", label: "Kitchen Lab", icon: "fa-flask" },
      { id: "diet_planner", label: "Diet Planner", icon: "fa-calendar-day" },
      { id: "smart_pantry", label: "Smart Pantry", icon: "fa-boxes-stacked" },
      { id: "smart_pantry", label: "Shopping List", icon: "fa-cart-shopping" },
      { id: "saved_recipes", label: "Favorites", icon: "fa-heart" },
    ]},
    { section: "Meal Insights", items: [
      { id: "health_profile", label: "Health Profile", icon: "fa-user-gear" },
    ]}
  ];

  return (
    <aside
      className={`fixed lg:static top-0 left-0 h-full w-72 glass-morphism border-r border-white/5 flex flex-col z-50 transition-transform duration-300 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Sidebar Header & Brand Logo */}
      <div className="p-8 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 group">
          <img
            src="/logo1.png"
            alt="CookVerse Logo"
            className="h-8 w-auto filter drop-shadow-[0_0_8px_rgba(240,100,24,0.4)] group-hover:scale-105 transition-transform"
          />
          <span className="unbounded font-black text-xl tracking-tighter text-white">
            Cook<span className="text-accent">Verse</span>
          </span>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-white/50 hover:text-white p-2"
        >
          <i className="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-4 space-y-2 scroll-hide">
        {navItems.map((group, groupIdx) => (
          <div key={groupIdx}>
            <div className="hud-text text-white/20 px-4 py-3 mt-4 font-bold flex items-center justify-between">
              <span>{group.section}</span>
              {group.icon && <i className={`fa-solid ${group.icon} text-[8px] opacity-20`}></i>}
            </div>

            <div className="space-y-1">
              {group.items.map((item, itemIdx) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={itemIdx}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center space-x-4 px-4 py-3 rounded-xl group transition-all text-left cursor-pointer ${
                      isActive
                        ? "sidebar-item-active font-bold"
                        : "hover:bg-white/5 text-white/60 hover:text-white"
                    }`}
                  >
                    <i className={`fa-solid ${item.icon} text-lg ${isActive ? "text-accent" : ""}`}></i>
                    <span className="hud-text font-bold">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Navigation (Settings & Logout) */}
      <div className="p-6 mt-auto border-t border-white/5 space-y-2">
        <Link
          to="/settings"
          className="flex items-center space-x-4 px-4 py-3 rounded-xl hover:bg-white/5 text-white/60 hover:text-white group transition-all"
        >
          <i className="fa-solid fa-sliders text-lg"></i>
          <span className="hud-text font-bold">Settings</span>
        </Link>

        <button
          onClick={handleLogout}
          className="flex items-center space-x-4 px-4 py-3 rounded-xl hover:bg-red-500/10 text-white/40 hover:text-red-400 group transition-all w-full text-left cursor-pointer"
        >
          <i className="fa-solid fa-power-off text-lg"></i>
          <span className="hud-text font-bold">Logout</span>
        </button>
      </div>
    </aside>
  );
}
