import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChefHat, Menu, X } from "lucide-react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Home");

  const navItems = [
    "Home",
    "Recipes",
    "Meal Planner",
    "Ingredients",
    "Pricing",
    "About",
  ];

  return (
    <motion.header
      initial={{ y: -25, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="w-full fixed top-0 left-0 right-0 z-50 px-6 sm:px-10 lg:px-14 py-4"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer group">
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-md group-hover:scale-105 transition-transform">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl sm:text-2xl font-black tracking-tight font-heading text-white">
            CookVerse
          </span>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {navItems.map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                className={`transition-all cursor-pointer text-xs lg:text-sm ${
                  isActive
                    ? "px-4 py-1 rounded-full bg-white/[0.08] border border-white/20 text-white font-semibold shadow-inner"
                    : "text-neutral-300 hover:text-white font-medium"
                }`}
              >
                {item}
              </button>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Search Trigger */}
          <button
            type="button"
            aria-label="Search"
            className="w-9 h-9 rounded-full bg-transparent hover:bg-white/[0.1] flex items-center justify-center text-neutral-300 hover:text-white transition-all cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Log In Button */}
          <button
            type="button"
            className="px-5 py-1.5 rounded-full text-xs lg:text-sm font-medium text-white bg-white/[0.08] hover:bg-white/[0.16] border border-white/20 backdrop-blur-md transition-all cursor-pointer active:scale-95"
          >
            Log In
          </button>

          {/* Get Started Button */}
          <button
            type="button"
            className="px-5 py-1.5 rounded-full text-xs lg:text-sm font-bold text-black bg-[#FF9F43] hover:bg-[#FFB060] shadow-md shadow-[#FF9F43]/25 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            Get Started
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-white/[0.08] border border-white/10 text-white"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -15, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="sm:hidden mt-3 p-5 rounded-2xl bg-[#0B0F17]/95 backdrop-blur-2xl border border-white/15 shadow-2xl space-y-4"
          >
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setActiveNav(item);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-3 py-2 rounded-xl text-sm font-medium ${
                    activeNav === item
                      ? "bg-[#FF9F43]/20 text-[#FF9F43] font-bold"
                      : "text-neutral-300 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
              <button
                type="button"
                className="w-full py-2.5 rounded-xl text-sm font-medium text-white bg-white/10 border border-white/15"
              >
                Log In
              </button>
              <button
                type="button"
                className="w-full py-2.5 rounded-xl text-sm font-bold text-black bg-[#FF9F43]"
              >
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
