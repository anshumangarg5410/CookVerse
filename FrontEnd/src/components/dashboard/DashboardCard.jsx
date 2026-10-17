import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function DashboardCard({
  _id,
  title,
  description,
  features = [],
  illustration,
  route,
  themeConfig,
  isComingSoon = false,
}) {
  const { isDark } = useTheme();

  // Dark vs Light color tokens
  const currentTheme = isDark ? themeConfig.dark : themeConfig.light;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="h-full flex"
    >
      <Link
        to={route}
        className={`group relative w-full rounded-[26px] p-5 sm:p-5.5 flex flex-col justify-between transition-all duration-300 border cursor-pointer select-none overflow-hidden ${currentTheme.cardBg} ${currentTheme.borderColor} ${currentTheme.shadowClass}`}
      >
        {/* Subtle Ambient Top Corner Glow */}
        <div
          className={`absolute -top-12 -right-12 w-32 h-32 rounded-full blur-2xl pointer-events-none opacity-40 transition-opacity group-hover:opacity-70 ${currentTheme.glowColor}`}
        />

        {/* ── Illustration Showcase (Top) ── */}
        <div className="relative w-full h-[155px] sm:h-[165px] flex items-center justify-center mb-3">
          <img
            src={illustration}
            alt={title}
            className="h-full max-h-[155px] sm:max-h-[165px] w-auto max-w-full object-contain filter drop-shadow-md transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        </div>

        {/* ── Content Section (Bottom) ── */}
        <div className="flex flex-col flex-1 justify-between">
          <div>
            {/* Title & Circular Arrow Row */}
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3
                  className={`text-[19px] sm:text-[20px] font-bold tracking-tight transition-colors ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  {title}
                </h3>
                {isComingSoon && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase border ${
                      isDark
                        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                        : "bg-amber-50 text-amber-700 border-amber-300 shadow-sm"
                    }`}
                  >
                    Coming Soon
                  </span>
                )}
              </div>

              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 shadow-md transition-transform duration-300 group-hover:scale-110 ${currentTheme.arrowBg}`}
              >
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </div>
            </div>

            {/* Description */}
            <p
              className={`text-[12.5px] sm:text-[13px] font-normal mb-3.5 transition-colors ${
                isDark ? "text-white/65" : "text-slate-600"
              }`}
            >
              {description}
            </p>
          </div>

          {/* Features Bullets List */}
          <ul className="space-y-1.5 pt-2 border-t border-black/5 dark:border-white/5">
            {features.map((item, index) => {
              const IconComponent = item.icon || Check;
              return (
                <li key={index} className="flex items-center gap-2 text-[12px] sm:text-[12.5px]">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${currentTheme.iconBadge}`}
                  >
                    <IconComponent className={`w-2.5 h-2.5 ${currentTheme.iconColor}`} />
                  </span>
                  <span
                    className={`font-medium transition-colors ${
                      isDark ? "text-white/80" : "text-slate-700"
                    }`}
                  >
                    {item.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </Link>
    </motion.div>
  );
}
