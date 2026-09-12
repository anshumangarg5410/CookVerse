import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, Menu, X } from "lucide-react";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Home");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navItems = [
    "Home",
    "Recipes",
    "Meal Planner",
    "Ingredients",
    "Pricing",
    "About",
  ];

  return (
    <header className="fixed top-5 sm:top-6 left-0 right-0 z-50 flex flex-col items-center px-4 sm:px-8 pointer-events-none">
      {/* Floating Pill Glassmorphic Container (80px Height) */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-auto relative w-full max-w-[1380px] h-[76px] sm:h-[80px] rounded-full bg-[rgba(18,18,22,0.52)] backdrop-blur-[26px] border border-white/[0.12] shadow-[0_20px_50px_rgba(0,0,0,0.6)] px-5 sm:px-8 flex items-center justify-between transition-all duration-300 hover:border-white/[0.20]"
      >
        {/* Subtle Edge Ambient Highlights */}
        <div className="absolute inset-x-12 -top-px h-px bg-gradient-to-r from-transparent via-[#FF9F43]/40 to-transparent pointer-events-none" />
        <div className="absolute inset-x-24 -bottom-px h-px bg-gradient-to-r from-transparent via-[#FF9F43]/20 to-transparent pointer-events-none" />

        {/* --- LEFT: Logo + Divider --- */}
        <div className="flex items-center gap-4 lg:gap-5 shrink-0">
          <div className="flex items-center gap-2.5 cursor-pointer group">
            {/* Outline Orange Chef Hat Icon */}
            <div className="w-8 h-8 flex items-center justify-center text-[#FF9F43] group-hover:scale-105 transition-transform shrink-0">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-6 h-6 text-[#FF9F43] drop-shadow-[0_0_10px_rgba(255,159,67,0.7)]"
              >
                <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
                <line x1="6" y1="17" x2="18" y2="17" />
              </svg>
            </div>

            {/* Brand Typography */}
            <span className="text-xl font-extrabold tracking-tight font-heading select-none whitespace-nowrap">
              <span className="text-white">Cook</span>
              <span className="text-[#FF9F43]">Verse</span>
            </span>
          </div>

          {/* Vertical Divider */}
          <div className="hidden lg:block h-6 w-px bg-white/[0.15]" />
        </div>

        {/* --- CENTER: Generous Nav Links with Richer Active Glass Pill --- */}
        <nav className="hidden lg:flex items-center gap-2 xl:gap-5">
          {navItems.map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                className={`relative px-4 xl:px-5 py-2 rounded-full text-[14px] xl:text-[15px] font-medium transition-all duration-300 cursor-pointer flex flex-col items-center justify-center ${
                  isActive
                    ? "text-[#FF9F43] font-semibold"
                    : "text-white/80 hover:text-white hover:drop-shadow-[0_0_10px_rgba(255,159,67,0.35)]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="navbarActivePill"
                    className="absolute inset-0 bg-white/[0.10] border border-white/[0.18] rounded-full shadow-[0_0_25px_rgba(255,159,67,0.22)] backdrop-blur-md"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10 leading-none">{item}</span>

                {/* Small Orange Dot Indicator */}
                {isActive && (
                  <motion.span
                    layoutId="activeDot"
                    className="relative z-10 w-1.5 h-1.5 rounded-full bg-[#FF9F43] shadow-[0_0_8px_#FF9F43] mt-1.5"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* --- RIGHT: Search + Divider + Log In + Primary CTA --- */}
        <div className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0">
          {/* Search Bar Input */}
          <motion.div
            animate={{ width: searchFocused ? 185 : 155 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.06] border transition-all duration-200 shrink-0 ${
              searchFocused
                ? "border-[#FF9F43]/70 shadow-[0_0_15px_rgba(255,159,67,0.3)] bg-black/50"
                : "border-white/10 hover:border-white/20"
            }`}
          >
            <Search className="w-3.5 h-3.5 text-white/50 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search recipes..."
              className="w-full bg-transparent text-xs text-white placeholder:text-white/40 font-normal outline-none"
            />
          </motion.div>

          {/* Thin Divider */}
          <div className="h-6 w-px bg-white/[0.15] shrink-0" />

          {/* Log In text button */}
          <button
            type="button"
            className="text-white/80 hover:text-white text-xs lg:text-sm font-semibold transition-colors cursor-pointer px-1 py-1 whitespace-nowrap shrink-0"
          >
            Log In
          </button>

          {/* Primary Orange CTA Button: Get Started → */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="px-6 py-2.5 rounded-full text-xs lg:text-sm font-bold text-black bg-gradient-to-r from-[#FF9F43] to-[#FF8C1A] hover:from-[#FFB060] hover:to-[#FFA033] shadow-[0_4px_25px_rgba(255,159,67,0.4)] flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </motion.button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-full bg-white/[0.08] border border-white/10 text-white hover:bg-white/[0.14] transition-colors"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </motion.div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto md:hidden w-full max-w-[1380px] mt-3 p-5 rounded-3xl bg-[#141418]/95 backdrop-blur-2xl border border-white/15 shadow-2xl space-y-4"
          >
            {/* Mobile Search */}
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.06] border border-white/10">
              <Search className="w-4 h-4 text-white/50" />
              <input
                type="text"
                placeholder="Search recipes..."
                className="w-full bg-transparent text-sm text-white placeholder:text-white/40 outline-none"
              />
            </div>

            <div className="flex flex-col space-y-1">
              {navItems.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setActiveNav(item);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    activeNav === item
                      ? "bg-[#FF9F43]/15 text-[#FF9F43] font-bold"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                className="w-1/2 py-2.5 rounded-full text-sm font-medium text-white bg-white/10 border border-white/15"
              >
                Log In
              </button>
              <button
                type="button"
                className="w-1/2 py-2.5 rounded-full text-sm font-bold text-black bg-[#FF9F43]"
              >
                Get Started →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
