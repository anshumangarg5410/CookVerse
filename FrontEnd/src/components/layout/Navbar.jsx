import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChefHat, Search, ArrowRight, User, Menu, X } from "lucide-react";
import { NAV_LINKS } from "../../constants/landingData";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-[#0b0a09]/85 backdrop-blur-md border-b border-white/10 shadow-xl shadow-black/50 py-3"
          : "bg-[#0b0a09]/40 backdrop-blur-sm border-b border-white/5 py-4"
      }`}
    >
      <nav className="flex items-center justify-between px-6 md:px-12 max-w-[1600px] mx-auto">
        <Link to="/" className="flex items-center gap-2 cursor-pointer group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-900/40 group-hover:scale-105 transition-transform duration-200">
            <ChefHat size={20} className="text-white" strokeWidth={2.2} />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Cook<span className="text-amber-500">Verse</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full px-2 py-1.5 backdrop-blur-sm">
          {NAV_LINKS.map((linkTitle) => {
            const linkClass =
              "px-4 py-1.5 rounded-full text-sm font-medium transition-all text-neutral-400 hover:text-white hover:bg-white/5";

            if (linkTitle === "About") {
              return (
                <Link key={linkTitle} to="/about" className={linkClass}>
                  {linkTitle}
                </Link>
              );
            }

            if (linkTitle === "Blog") {
              return (
                <Link key={linkTitle} to="/blog" className={linkClass}>
                  {linkTitle}
                </Link>
              );
            }

            if (linkTitle === "Home") {
              return (
                <Link key={linkTitle} to="/home" className={linkClass}>
                  {linkTitle}
                </Link>
              );
            }

            return (
              <a
                key={linkTitle}
                href={`/home#${linkTitle.toLowerCase().replace(/\s+/g, "-")}`}
                className={linkClass}
              >
                {linkTitle}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button className="hidden sm:flex w-10 h-10 rounded-full border border-white/15 items-center justify-center text-neutral-300 hover:bg-white/10 hover:text-white transition">
            <Search size={17} />
          </button>

          <Link
            to="/login"
            className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-neutral-300 hover:text-white px-4 py-2 rounded-full hover:bg-white/10 transition"
          >
            <User size={15} /> Sign In
          </Link>

          <Link
            to="/signup"
            className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 transition-all text-sm font-semibold px-5 py-2.5 rounded-full shadow-lg shadow-orange-900/40 text-white hover:scale-105 active:scale-95"
          >
            Start Cooking <ArrowRight size={15} />
          </Link>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-neutral-300 hover:text-white hover:bg-white/10 transition"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#12100e]/95 backdrop-blur-xl border-b border-white/10 px-6 py-4 space-y-3 animate-fadeIn mt-3">
          {NAV_LINKS.map((linkTitle) => {
            const itemClass =
              "block px-4 py-2.5 rounded-xl text-base font-medium text-neutral-300 hover:text-white hover:bg-white/10 transition";

            if (linkTitle === "About") {
              return (
                <Link
                  key={linkTitle}
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className={itemClass}
                >
                  {linkTitle}
                </Link>
              );
            }

            if (linkTitle === "Blog") {
              return (
                <Link
                  key={linkTitle}
                  to="/blog"
                  onClick={() => setMobileMenuOpen(false)}
                  className={itemClass}
                >
                  {linkTitle}
                </Link>
              );
            }

            if (linkTitle === "Home") {
              return (
                <Link
                  key={linkTitle}
                  to="/home"
                  onClick={() => setMobileMenuOpen(false)}
                  className={itemClass}
                >
                  {linkTitle}
                </Link>
              );
            }

            return (
              <a
                key={linkTitle}
                href={`/home#${linkTitle.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => setMobileMenuOpen(false)}
                className={itemClass}
              >
                {linkTitle}
              </a>
            );
          })}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-neutral-300 hover:text-white border border-white/10 font-semibold text-sm hover:bg-white/5"
            >
              <User size={16} /> Sign In
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
