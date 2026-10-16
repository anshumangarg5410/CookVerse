import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function FeatureLayout({
  title,
  subtitle,
  badgeText,
  badgeColor = "text-[#FF9F43] bg-[#FF9F43]/15",
  children,
}) {
  const { isDark } = useTheme();
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between overflow-x-hidden selection:bg-[#FF9F43]/30">
      {/* ── Background Kitchen Art ── */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat transition-all duration-700"
        style={{
          backgroundImage: `url('${isDark ? "/bg_Dark.png" : "/bg_Light.png"}')`,
        }}
      >
        <div
          className={`absolute inset-0 transition-colors duration-700 ${
            isDark
              ? "bg-[#0B0F17]/85 backdrop-blur-[2px]"
              : "bg-[#FAF7F2]/80 backdrop-blur-[1.5px]"
          }`}
        />
      </div>

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Top Dual Navbar */}
        <Navbar />

        {/* Feature Container */}
        <main
          className={`w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 flex-1 flex flex-col ${
            isAuthenticated ? "pt-4" : "pt-28 sm:pt-32"
          }`}
        >
          {/* Top Bar with "Back to Dashboard / Home" button */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <Link
              to={isAuthenticated ? "/dashboard" : "/"}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 border cursor-pointer ${
                isDark
                  ? "bg-[#181C26]/85 hover:bg-[#202534] border-white/10 text-white/90 hover:text-white"
                  : "bg-white/85 hover:bg-white border-slate-200 text-slate-700 hover:text-slate-900 shadow-sm"
              }`}
            >
              <ArrowLeft className="w-4 h-4 text-[#FF9F43]" />
              {isAuthenticated ? "Back to Dashboard" : "Back to Home"}
            </Link>

            {badgeText && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${badgeColor}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {badgeText}
              </span>
            )}
          </div>

          {/* Feature Header */}
          {title && (
            <div className="mb-8">
              <h1
                className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight font-serif mb-2 transition-colors ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {title}
              </h1>
              {subtitle && (
                <p
                  className={`text-sm sm:text-base max-w-2xl transition-colors ${
                    isDark ? "text-white/70" : "text-slate-600"
                  }`}
                >
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {/* Children Content */}
          <div className="flex-1">{children}</div>
        </main>

        {/* ── CookVerse Footer ── */}
        <Footer />
      </div>
    </div>
  );
}
