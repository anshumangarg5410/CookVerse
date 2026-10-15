import { motion } from "framer-motion";
import { ChefHat, ArrowRight, Leaf, Heart, Clock } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuthModal } from "../../context/AuthModalContext";

export default function CTASection() {
  const { isDark } = useTheme();
  const { openSignUp } = useAuthModal();

  return (
    <section
      className={`relative w-full py-6 sm:py-10 px-3 sm:px-6 lg:px-8 overflow-hidden select-none transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17]" : "bg-[#F7F4EE]"
      }`}
      aria-label="Cook Smarter CTA Banner"
    >
      {/* Ambient background lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[360px] blur-[100px] transition-all duration-500 ${
            isDark
              ? "bg-[radial-gradient(ellipse_at_center,rgba(255,159,67,0.12)_0%,transparent_70%)]"
              : "bg-[radial-gradient(ellipse_at_center,rgba(245,158,66,0.10)_0%,transparent_70%)]"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1360px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-30px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={`relative w-full rounded-[26px] sm:rounded-[30px] backdrop-blur-2xl overflow-hidden px-4 sm:px-8 lg:px-10 py-6 sm:py-8 lg:py-9 transition-all duration-500 ${
            isDark
              ? "border border-white/[0.09] bg-gradient-to-b from-[#131722]/95 via-[#0D1017]/95 to-[#080B11] shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
              : "border border-[#E8DEC8] bg-gradient-to-b from-[#FFFDF9]/95 via-[#FAF6ED]/95 to-[#F3EDE0] shadow-[0_20px_50px_rgba(180,130,80,0.12),0_2px_10px_rgba(0,0,0,0.03)]"
          }`}
        >
          {/* Subtle Top & Bottom Glowing Border Rays */}
          <div
            className={`absolute inset-x-20 top-0 h-px pointer-events-none transition-colors duration-500 ${
              isDark
                ? "bg-gradient-to-r from-transparent via-[#FF9F43]/45 to-transparent"
                : "bg-gradient-to-r from-transparent via-[#F59E42]/60 to-transparent"
            }`}
          />
          <div
            className={`absolute inset-x-32 bottom-0 h-px pointer-events-none transition-colors duration-500 ${
              isDark
                ? "bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
                : "bg-gradient-to-r from-transparent via-[#E6DCBF]/70 to-transparent"
            }`}
          />

          {/* Warm glow behind robot and dish */}
          <div
            className={`absolute right-[5%] top-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full blur-[80px] pointer-events-none transition-opacity duration-500 ${
              isDark
                ? "bg-[radial-gradient(circle,rgba(255,159,67,0.18)_0%,transparent_70%)]"
                : "bg-[radial-gradient(circle,rgba(245,158,66,0.14)_0%,transparent_70%)]"
            }`}
          />
          <div
            className={`absolute left-[5%] top-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full blur-[75px] pointer-events-none transition-opacity duration-500 ${
              isDark
                ? "bg-[radial-gradient(circle,rgba(255,159,67,0.14)_0%,transparent_70%)]"
                : "bg-[radial-gradient(circle,rgba(245,158,66,0.11)_0%,transparent_70%)]"
            }`}
          />

          {/* ── 3-COLUMN SLEEK BANNER GRID ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-4 relative z-10">
            
            {/* ══════════════════════════════════════════════════════════
                LEFT: Gourmet Dish + Handwritten Notes (~30%)
                ══════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-4 relative flex items-center justify-center min-h-[240px] sm:min-h-[270px]">
              
              {/* Handwritten Note (Top Left) */}
              <motion.div
                initial={{ opacity: 0, rotate: -6 }}
                whileInView={{ opacity: 1, rotate: -4 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="absolute top-0 -left-1 sm:left-2 z-20 pointer-events-none flex flex-col items-start leading-[1.15]"
              >
                <span
                  className={`font-['Caveat',cursive] text-xl sm:text-2xl transition-colors duration-500 ${
                    isDark
                      ? "text-[#FFB86C] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                      : "text-[#D97706] drop-shadow-[0_1px_3px_rgba(217,119,6,0.2)]"
                  }`}
                >
                  Good
                  <br />
                  Food
                  <br />
                  A Brighter You
                </span>
                <span
                  className={`font-['Caveat',cursive] text-lg ml-4 mt-0.5 transition-colors duration-500 ${
                    isDark ? "text-[#FFB86C]" : "text-[#D97706]"
                  }`}
                >
                  ♡
                </span>
              </motion.div>

              {/* Salmon Plate (Compact banner size, overflow feel) */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 w-[210px] sm:w-[250px] xl:w-[275px] flex items-center justify-center group"
              >
                <img
                  src="/banner/food.png"
                  alt="Pan-seared gourmet salmon with fresh herbs"
                  className={`w-full h-auto object-contain filter brightness-[1.03] contrast-[1.05] transition-all duration-500 group-hover:scale-105 ${
                    isDark
                      ? "drop-shadow-[0_18px_38px_rgba(0,0,0,0.85)]"
                      : "drop-shadow-[0_16px_36px_rgba(160,110,60,0.22)]"
                  }`}
                  loading="eager"
                />
              </motion.div>

              {/* Floating Basil Leaf */}
              <motion.div
                animate={{
                  y: [0, -8, 0],
                  rotate: [18, 25, 18],
                }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
                className={`absolute top-2 right-4 sm:right-8 z-20 w-8 sm:w-10 pointer-events-none transition-all duration-500 ${
                  isDark
                    ? "drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]"
                    : "drop-shadow-[0_6px_14px_rgba(160,110,60,0.25)]"
                }`}
              >
                <img
                  src="/banner/leave.png"
                  alt="Basil leaf"
                  className="w-full h-auto object-contain"
                />
              </motion.div>

              {/* Handwritten Note & Arrow (Bottom Left) */}
              <motion.div
                initial={{ opacity: 0, rotate: 6 }}
                whileInView={{ opacity: 1, rotate: 4 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="absolute -bottom-2 sm:bottom-0 left-0 sm:left-2 z-20 pointer-events-none flex items-center gap-1.5"
              >
                <div
                  className={`font-['Caveat',cursive] text-lg sm:text-xl leading-tight transition-colors duration-500 ${
                    isDark
                      ? "text-[#FFB86C] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                      : "text-[#D97706] drop-shadow-[0_1px_3px_rgba(217,119,6,0.2)]"
                  }`}
                >
                  Real Ingredients
                  <br />
                  Real Happiness
                </div>

                {/* Hand-drawn curved arrow pointing up-right towards dish */}
                <svg
                  width="36"
                  height="30"
                  viewBox="0 0 36 30"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className={`-mt-1 ml-0.5 transition-colors duration-500 ${
                    isDark
                      ? "text-[#FFB86C] drop-shadow-[0_0_6px_rgba(255,159,67,0.5)]"
                      : "text-[#D97706] drop-shadow-[0_1px_3px_rgba(217,119,6,0.25)]"
                  }`}
                >
                  <path
                    d="M 4,24 Q 18,18 26,8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M 18,7 L 27,7 L 26,16"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
              </motion.div>

            </div>

            {/* ══════════════════════════════════════════════════════════
                CENTER: Headline, Subtitle, CTA Button & Features (~42%)
                ══════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-5 flex flex-col items-center text-center px-1 sm:px-3">
              
              {/* Pill Badge: AI POWERED RECIPES • HEALTHIER YOU */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full mb-3 transition-colors duration-500 ${
                  isDark
                    ? "bg-[#FF9F43]/10 border border-[#FF9F43]/30 shadow-[0_0_15px_rgba(255,159,67,0.18)]"
                    : "bg-[#F59E42]/12 border border-[#F59E42]/35 shadow-[0_2px_12px_rgba(245,158,66,0.14)]"
                }`}
              >
                <Leaf className={`w-3 h-3 ${isDark ? "text-[#FF9F43]" : "text-[#D97706]"}`} />
                <span
                  className={`text-[10px] sm:text-[11px] font-mono font-semibold tracking-wider uppercase ${
                    isDark ? "text-[#FFB86C]" : "text-[#D97706]"
                  }`}
                >
                  AI Powered Recipes &bull; Healthier You
                </span>
              </motion.div>

              {/* Headline: Ready to Cook Smarter? */}
              <motion.h2
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className={`text-2xl sm:text-3xl lg:text-[34px] font-black font-heading tracking-tight leading-tight transition-colors duration-500 ${
                  isDark ? "text-white" : "text-[#111827]"
                }`}
              >
                Ready to{" "}
                <span
                  className={`bg-clip-text text-transparent ${
                    isDark
                      ? "bg-gradient-to-r from-[#FF9F43] via-[#FFA959] to-[#FF7B00] drop-shadow-[0_0_25px_rgba(255,159,67,0.35)]"
                      : "bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-[#D97706]"
                  }`}
                >
                  Cook Smarter?
                </span>
              </motion.h2>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className={`text-xs sm:text-[13px] max-w-sm mt-2 leading-relaxed transition-colors duration-500 ${
                  isDark ? "text-[#A1A1AA]" : "text-[#4B5563]"
                }`}
              >
                Join thousands of home cooks who are creating delicious,
                healthy meals with the power of AI.
              </motion.p>

              {/* CTA Button: [ChefHat] Get Started Free → */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-4"
              >
                <motion.button
                  onClick={openSignUp}
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  className={`px-6 sm:px-8 py-2.5 sm:py-3 rounded-full font-heading font-extrabold text-sm sm:text-base tracking-tight flex items-center gap-2 transition-all duration-300 cursor-pointer group relative overflow-hidden ${
                    isDark
                      ? "bg-gradient-to-r from-[#FF9F43] via-[#FFA44D] to-[#FF7500] text-[#0A0D14] shadow-[0_0_24px_rgba(255,159,67,0.45)] hover:shadow-[0_0_36px_rgba(255,159,67,0.65)]"
                      : "bg-gradient-to-r from-[#FF9F43] via-[#FFA44D] to-[#F5820D] text-white shadow-[0_6px_25px_rgba(245,130,13,0.38)] hover:shadow-[0_8px_32px_rgba(245,130,13,0.52)] border-t border-white/40"
                  }`}
                >
                  <ChefHat
                    className={`w-4 h-4 ${isDark ? "text-[#0A0D14]" : "text-white"}`}
                    strokeWidth={2.5}
                  />
                  <span className="relative z-10 font-extrabold">Get Started Free</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 relative z-10"
                    strokeWidth={2.6}
                  />

                  {/* Animated Continuous Sheen Beam */}
                  <motion.div
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      repeatDelay: 1.2,
                      ease: "easeInOut",
                    }}
                    className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-25deg] pointer-events-none"
                  />
                </motion.button>
              </motion.div>

              {/* 3 Inline Feature Items */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="mt-4 flex items-center justify-center gap-4 sm:gap-6 text-left"
              >
                {/* Feature 1 */}
                <div className="flex items-center gap-1.5 group">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                      isDark
                        ? "bg-[#FF9F43]/15 border border-[#FF9F43]/30 text-[#FF9F43] shadow-[0_0_8px_rgba(255,159,67,0.25)]"
                        : "bg-[#F59E42]/15 border border-[#F59E42]/35 text-[#D97706] shadow-[0_2px_8px_rgba(245,158,66,0.15)]"
                    }`}
                  >
                    <Leaf className="w-3 h-3" />
                  </div>
                  <div className="text-[11px] leading-[1.15]">
                    <span
                      className={`block font-medium transition-colors ${
                        isDark ? "text-[#D1D5DB]" : "text-[#1F2937]"
                      }`}
                    >
                      Personalized
                    </span>
                    <span
                      className={`block transition-colors ${
                        isDark ? "text-[#9CA3AF]" : "text-[#6B7280]"
                      }`}
                    >
                      Recipes
                    </span>
                  </div>
                </div>

                {/* Feature 2 */}
                <div className="flex items-center gap-1.5 group">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                      isDark
                        ? "bg-[#FF9F43]/15 border border-[#FF9F43]/30 text-[#FF9F43] shadow-[0_0_8px_rgba(255,159,67,0.25)]"
                        : "bg-[#F59E42]/15 border border-[#F59E42]/35 text-[#D97706] shadow-[0_2px_8px_rgba(245,158,66,0.15)]"
                    }`}
                  >
                    <Heart className="w-3 h-3" />
                  </div>
                  <div className="text-[11px] leading-[1.15]">
                    <span
                      className={`block font-medium transition-colors ${
                        isDark ? "text-[#D1D5DB]" : "text-[#1F2937]"
                      }`}
                    >
                      Healthier
                    </span>
                    <span
                      className={`block transition-colors ${
                        isDark ? "text-[#9CA3AF]" : "text-[#6B7280]"
                      }`}
                    >
                      Choices
                    </span>
                  </div>
                </div>

                {/* Feature 3 */}
                <div className="flex items-center gap-1.5 group">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                      isDark
                        ? "bg-[#FF9F43]/15 border border-[#FF9F43]/30 text-[#FF9F43] shadow-[0_0_8px_rgba(255,159,67,0.25)]"
                        : "bg-[#F59E42]/15 border border-[#F59E42]/35 text-[#D97706] shadow-[0_2px_8px_rgba(245,158,66,0.15)]"
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                  </div>
                  <div className="text-[11px] leading-[1.15]">
                    <span
                      className={`block font-medium transition-colors ${
                        isDark ? "text-[#D1D5DB]" : "text-[#1F2937]"
                      }`}
                    >
                      Save Time
                    </span>
                    <span
                      className={`block transition-colors ${
                        isDark ? "text-[#9CA3AF]" : "text-[#6B7280]"
                      }`}
                    >
                      Cook Better
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Handwritten Note Below Features */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mt-3"
              >
                <span
                  className={`font-['Caveat',cursive] text-sm sm:text-base transition-colors duration-500 ${
                    isDark ? "text-[#FFB86C]/90" : "text-[#D97706]"
                  }`}
                >
                  Same Ingredients. A Healthier, Happier You. ♡
                </span>
              </motion.div>

            </div>

            {/* ══════════════════════════════════════════════════════════
                RIGHT: 3D Robot Chef + Handwritten Note + Badge (~28%)
                ══════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-3 relative flex items-center justify-center min-h-[250px] sm:min-h-[280px]">
              
              {/* Handwritten Note (Top Right) */}
              <motion.div
                initial={{ opacity: 0, rotate: 6 }}
                whileInView={{ opacity: 1, rotate: 4 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="absolute top-0 right-0 sm:right-2 z-20 pointer-events-none flex flex-col items-end text-right leading-[1.15]"
              >
                <span
                  className={`font-['Caveat',cursive] text-xl sm:text-2xl transition-colors duration-500 ${
                    isDark
                      ? "text-[#FFB86C] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                      : "text-[#D97706] drop-shadow-[0_1px_3px_rgba(217,119,6,0.2)]"
                  }`}
                >
                  Let's
                  <br />
                  Cook a
                  <br />
                  Happier
                  <br />
                  Tomorrow
                </span>
                <span
                  className={`font-['Caveat',cursive] text-lg mr-4 mt-0.5 transition-colors duration-500 ${
                    isDark ? "text-[#FFB86C]" : "text-[#D97706]"
                  }`}
                >
                  ♡
                </span>
              </motion.div>

              {/* 3D Chef Robot with gentle idle float */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 w-[170px] sm:w-[200px] xl:w-[220px] flex items-center justify-center group"
              >
                <img
                  src="/banner/robot.png"
                  alt="3D AI Chef Robot with wooden spoon"
                  className={`w-full h-auto object-contain filter brightness-[1.02] transition-all duration-500 group-hover:scale-105 ${
                    isDark
                      ? "drop-shadow-[0_20px_35px_rgba(0,0,0,0.85)]"
                      : "drop-shadow-[0_16px_35px_rgba(160,110,60,0.22)]"
                  }`}
                  loading="eager"
                />
              </motion.div>

              {/* Bottom Right Floating Badge: AI-Powered Recipes tailored for you */}
              <motion.div
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className={`absolute bottom-1 sm:bottom-2 right-1 sm:right-4 z-20 w-[160px] sm:w-[190px] transition-all duration-300 hover:scale-105 pointer-events-none ${
                  isDark
                    ? "drop-shadow-[0_10px_25px_rgba(0,0,0,0.7)]"
                    : "drop-shadow-[0_8px_24px_rgba(160,110,60,0.18)]"
                }`}
              >
                <img
                  src="/banner/ban.png"
                  alt="AI-Powered Recipes tailored for you badge"
                  className={`w-full h-auto object-contain rounded-xl transition-colors duration-500 ${
                    isDark ? "border border-white/[0.12]" : "border border-[#E4DAC7]"
                  }`}
                />
              </motion.div>

            </div>

          </div>

        </motion.div>
      </div>
    </section>
  );
}
