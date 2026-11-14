import React from "react";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

/**
 * How CookVerse Works Section
 * Clean, premium 4-step interactive flow using official transparent clipart assets.
 */
export default function HowCookVerseWorks({ avatar = "male" }) {
  const { isDark } = useTheme();
  const { user } = useAuth();

  // Match avatar gender preference if configured, default to consistent character
  const avatarUrlStr = typeof user?.avatar === "string" ? user.avatar : user?.avatar?.url || user?.avatarUrl || "";
  const isFemale =
    user?.gender === "female" ||
    (typeof avatarUrlStr === "string" && avatarUrlStr.toLowerCase().includes("female")) ||
    avatar === "female";

  const steps = [
    {
      number: "01",
      title: "Add Ingredients",
      description: "Tell us what you have at home.",
      image: "/howitworks/step1.png",
      alt: "Add Ingredients - Fresh produce and pantry essentials",
    },
    {
      number: "02",
      title: "Get AI Recipes",
      description: "Receive personalized recipe ideas in seconds.",
      image: "/howitworks/step2.png",
      alt: "Get AI Recipes - Chef robot generating tailored recipes",
    },
    {
      number: "03",
      title: "Cook with Guidance",
      description: "Follow step-by-step cooking instructions.",
      image: isFemale ? "/howitworks/step3F.png" : "/howitworks/step3m.png",
      alt: "Cook with Guidance - Step by step cooking with Chef robot",
    },
    {
      number: "04",
      title: "Enjoy Great Food",
      description: "Enjoy delicious meals.",
      image: isFemale ? "/howitworks/step4F.png" : "/howitworks/step4m.png",
      alt: "Enjoy Great Food - Tasting delicious homemade dish",
    },
  ];

  return (
    <section
      id="how-it-works"
      className={`scroll-mt-24 sm:scroll-mt-28 relative w-full py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-12 overflow-hidden select-none transition-colors duration-500 ${
        isDark ? "bg-[#10141C]" : "bg-[#F7F3EB]"
      }`}
    >
      {/* ── Ambient Background Lighting ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Central warm orange ambient glow */}
        <div
          className={`absolute top-[18%] left-1/2 -translate-x-1/2 w-[720px] h-[320px] rounded-full blur-[150px] transition-colors duration-500 ${
            isDark ? "bg-[#FF8A24]/[0.09]" : "bg-[#FF8A24]/[0.07]"
          }`}
        />
        {/* Soft bottom-right amber highlight */}
        <div
          className={`absolute bottom-[10%] right-[8%] w-[420px] h-[320px] rounded-full blur-[130px] transition-colors duration-500 ${
            isDark ? "bg-[#FFAD45]/[0.06]" : "bg-[#FFAD45]/[0.05]"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        {/* ── Section Header ── */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14 lg:mb-16">
          {/* Eyebrow Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FF8A24]/10 border border-[#FF8A24]/30 mb-3.5 shadow-[0_0_15px_rgba(255,138,36,0.15)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" />
            <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
              SIMPLE STEPS, DELICIOUS RESULTS
            </span>
          </motion.div>

          {/* Main Headline */}
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`text-3xl sm:text-4xl lg:text-[46px] font-black font-heading tracking-tight leading-tight transition-colors duration-500 ${
              isDark ? "text-white" : "text-stone-900"
            }`}
          >
            How CookVerse{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7200] via-[#FF8A24] to-[#FFA742] drop-shadow-[0_0_28px_rgba(255,138,36,0.35)]">
              Works
            </span>
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className={`text-sm sm:text-base mt-3 max-w-xl mx-auto leading-relaxed transition-colors duration-500 ${
              isDark ? "text-stone-400" : "text-stone-600"
            }`}
          >
            From ingredients to a delicious meal — in just a few clicks.
          </motion.p>
        </div>

        {/* ── 4 Steps Timeline Container ── */}
        <div className="relative">
          {/* Desktop Connecting Line between columns */}
          <div
            className={`hidden lg:block absolute top-[105px] xl:top-[115px] left-[12%] right-[12%] h-[1px] bg-gradient-to-r from-transparent ${
              isDark ? "via-[#FF8A24]/25" : "via-[#FF8A24]/40"
            } to-transparent pointer-events-none z-0`}
          />

          {/* 4 Steps Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-8 lg:gap-6 relative z-10 items-start">
            {steps.map((step, idx) => {
              const isLast = idx === steps.length - 1;

              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.55, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex flex-col items-center text-center group"
                >
                  {/* Illustration Container */}
                  <div className="relative w-full h-[190px] sm:h-[210px] lg:h-[215px] xl:h-[230px] flex items-center justify-center mb-5">
                    {/* Ambient subtle warm backlight glow behind transparent PNG */}
                    <div className="absolute w-36 h-36 bg-[#FF8A24]/12 rounded-full blur-2xl pointer-events-none group-hover:bg-[#FF8A24]/22 group-hover:scale-115 transition-all duration-500" />

                    {/* Clipart Asset */}
                    <motion.img
                      src={step.image}
                      alt={step.alt}
                      whileHover={{ scale: 1.05, y: -4 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="relative z-10 max-h-full w-auto max-w-full object-contain select-none pointer-events-none drop-shadow-[0_12px_26px_rgba(0,0,0,0.35)] group-hover:drop-shadow-[0_18px_34px_rgba(255,138,36,0.25)] transition-all duration-300"
                      loading="lazy"
                    />

                    {/* Subtle Elegant Desktop Connector Arrow between Steps */}
                    {!isLast && (
                      <div
                        className={`hidden lg:flex absolute -right-3.5 xl:-right-4 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full border items-center justify-center backdrop-blur-sm z-20 group-hover:scale-110 transition-all ${
                          isDark
                            ? "bg-[#141924]/90 border-[#FF8A24]/35 text-[#FFAD45] shadow-[0_2px_10px_rgba(0,0,0,0.6)] group-hover:border-[#FF8A24]"
                            : "bg-white border-[#FF8A24]/40 text-[#FF8A24] shadow-sm group-hover:border-[#FF8A24]"
                        }`}
                      >
                        <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
                      </div>
                    )}
                  </div>

                  {/* Refined Numbered Circle Badge */}
                  <div
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center text-xs font-mono font-black mb-2.5 transition-all duration-300 ${
                      isDark
                        ? "bg-[#161B26] border-[#FF8A24]/40 text-[#FFAD45] shadow-[0_0_14px_rgba(255,138,36,0.18)] group-hover:border-[#FF8A24] group-hover:bg-[#FF8A24]/15"
                        : "bg-white border-[#FF8A24]/50 text-[#FF8A24] shadow-sm group-hover:border-[#FF8A24] group-hover:bg-[#FF8A24]/10"
                    }`}
                  >
                    <span>{step.number}</span>
                  </div>

                  {/* Step Title */}
                  <h3
                    className={`text-base sm:text-lg font-bold font-heading group-hover:text-[#FF8A24] transition-colors mb-1.5 tracking-tight ${
                      isDark ? "text-white" : "text-stone-900"
                    }`}
                  >
                    {step.title}
                  </h3>

                  {/* Step Description */}
                  <p
                    className={`text-xs sm:text-[13px] max-w-[220px] leading-relaxed mx-auto ${
                      isDark ? "text-stone-400" : "text-stone-600"
                    }`}
                  >
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

