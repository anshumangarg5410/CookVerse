import React from "react";
import { motion } from "framer-motion";
import {
  UtensilsCrossed,
  Calendar,
  Camera,
  BarChart3,
  ShoppingCart,
  Sparkles,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

// 5 Floating Feature Cards
const features = [
  {
    icon: UtensilsCrossed,
    title: "AI Recipes",
    subtitle: "From your ingredients",
  },
  {
    icon: Calendar,
    title: "Meal Planning",
    subtitle: "For your lifestyle",
  },
  {
    icon: Camera,
    title: "Scan Ingredients",
    subtitle: "Snap & Cook",
  },
  {
    icon: BarChart3,
    title: "Nutrition Insights",
    subtitle: "Eat Healthier",
  },
  {
    icon: ShoppingCart,
    title: "Shopping Lists",
    subtitle: "Never miss an item",
  },
];

export default function HowItWorks({ avatar = "male" }) {
  const { isDark } = useTheme();
  const isMale = avatar.toLowerCase() === "male";

  // 4 Illustrated Story Steps
  const steps = [
    {
      number: "01",
      title: "Add Ingredients",
      description: "Tell us what you have at home.",
      image: "/howitworks/step1.png",
      alt: "Add ingredients bowl and pantry checklist",
      floatOffset: [0, -8, 0],
      floatDuration: 5,
    },
    {
      number: "02",
      title: "Get AI Recipes",
      description: "Receive personalized recipe ideas in seconds.",
      image: "/howitworks/step2.png",
      alt: "AI Chef generating recipe ideas",
      floatOffset: [0, -10, 0],
      floatDuration: 5.5,
    },
    {
      number: "03",
      title: "Cook with Guidance",
      description: "Follow step-by-step cooking instructions.",
      image: isMale ? "/howitworks/step3m.png" : "/howitworks/step3F.png",
      alt: "AI Chef assisting with pan cooking steps",
      floatOffset: [0, -7, 0],
      floatDuration: 6,
    },
    {
      number: "04",
      title: "Enjoy Great Food",
      description: "Delicious meals, happier you.",
      image: isMale ? "/howitworks/step4m.png" : "/howitworks/step4F.png",
      alt: "Enjoying delicious homemade food",
      floatOffset: [0, -9, 0],
      floatDuration: 5.2,
    },
  ];

  return (
    <section className="relative w-full pt-0 pb-12 sm:pb-16 select-none transition-colors duration-500">
      {/* ── 1. Large Smooth Inward Curved Transition (Concave Arc) ── */}
      <div className="relative w-full overflow-hidden leading-none z-20 -mt-24 sm:-mt-32 lg:-mt-44 pointer-events-none">
        {/* Ambient Top Glow above the curve */}
        <div
          className={`absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-36 blur-[110px] pointer-events-none transition-opacity duration-500 ${
            isDark ? "bg-[#FF9F43]/20" : "bg-[#FF9F43]/12"
          }`}
        />

        {/* Subtle soft depth fading upward into the Hero (0 -20px 60px rgba(0,0,0,0.03)) */}
        {!isDark && (
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/[0.035] via-black/[0.01] to-transparent pointer-events-none" />
        )}

        <svg
          viewBox="0 0 1440 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-28 sm:h-40 lg:h-52 block transform scale-100 drop-shadow-[0_-8px_20px_rgba(0,0,0,0.02)]"
        >
          {/* Outer Ambient Glow Path */}
          <path
            d="M0,0 C380,180 1060,180 1440,0"
            stroke={isDark ? "url(#curveAmbientGlow)" : "rgba(255, 159, 67, 0.25)"}
            strokeWidth="8"
            strokeLinecap="round"
            className="opacity-40"
          />
          {/* Glowing Neon Stroke */}
          <path
            d="M0,0 C380,180 1060,180 1440,0"
            stroke="url(#curvePrimaryGlow)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Subtle Crisp Inner Highlight */}
          <path
            d="M0,0 C380,180 1060,180 1440,0"
            stroke={isDark ? "rgba(255, 255, 255, 0.45)" : "rgba(255, 255, 255, 0.7)"}
            strokeWidth="1"
            strokeLinecap="round"
          />
          {/* Solid Curved Section Body Fill (Warm Off-White #F7F4EE in Light Mode) */}
          <path
            d="M0,0 C380,180 1060,180 1440,0 L1440,200 L0,200 Z"
            fill={isDark ? "#0D1117" : "#F7F4EE"}
            className="transition-all duration-500"
          />
          <defs>
            <linearGradient
              id="curvePrimaryGlow"
              x1="0"
              y1="0"
              x2="1440"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={isDark ? "#0D1117" : "#F7F4EE"} stopOpacity="0" />
              <stop offset="15%" stopColor={isDark ? "#FF9F43" : "#F59E42"} stopOpacity="0.6" />
              <stop offset="50%" stopColor={isDark ? "#FF9F43" : "#F59E42"} stopOpacity="1" />
              <stop offset="85%" stopColor={isDark ? "#5AA9FF" : "#FFA959"} stopOpacity="0.75" />
              <stop offset="100%" stopColor={isDark ? "#0D1117" : "#F7F4EE"} stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="curveAmbientGlow"
              x1="0"
              y1="0"
              x2="1440"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#0D1117" stopOpacity="0" />
              <stop offset="50%" stopColor="#FF9F43" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#0D1117" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* ── 2. Main Section Container with Seamless Warm Off-White #F7F4EE Theme Background ── */}
      <div
        className={`relative w-full -mt-1 pt-2 pb-10 transition-colors duration-500 ${
          isDark ? "bg-[#0D1117] text-white" : "bg-[#F7F4EE] text-[#111827]"
        }`}
      >
        {/* Cinematic Ambient Background Lighting */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {isDark ? (
            <>
              {/* Central Warm Orange Glow */}
              <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[950px] h-[650px] rounded-full bg-[#FF9F43]/[0.08] blur-[180px]" />
              {/* Soft Blue Accent Glow (Left) */}
              <div className="absolute bottom-[20%] left-[2%] w-[550px] h-[550px] rounded-full bg-[#5AA9FF]/[0.06] blur-[160px]" />
              {/* Soft Warm Glow (Right) */}
              <div className="absolute bottom-[10%] right-[4%] w-[550px] h-[550px] rounded-full bg-[#FF9F43]/[0.06] blur-[170px]" />
            </>
          ) : (
            <>
              {/* Light Mode Soft Glows */}
              <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[850px] h-[550px] rounded-full bg-[#FF9F43]/[0.08] blur-[160px]" />
              <div className="absolute bottom-[15%] right-[5%] w-[450px] h-[450px] rounded-full bg-[#FF9F43]/[0.05] blur-[140px]" />
            </>
          )}
        </div>

        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
          {/* ── 3. Floating Feature Cards Strip ── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="w-full pt-1 pb-16 sm:pb-20"
          >
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    whileHover={{ y: -5, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className={`rounded-2xl backdrop-blur-xl p-3.5 sm:p-4 flex items-center gap-3.5 transition-all duration-300 group cursor-pointer ${
                      isDark
                        ? "bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.10)] shadow-[0_8px_24px_rgba(0,0,0,0.3)] hover:bg-white/[0.10] hover:border-[#FF9F43]/50 hover:shadow-[0_12px_32px_rgba(255,159,67,0.22)]"
                        : "bg-[rgba(252,250,246,0.84)] border border-[#EAE4D8]/90 shadow-[0_8px_30px_rgba(40,30,20,0.06)] hover:bg-[#FFFDF9] hover:border-[#F59E42]/50 hover:shadow-[0_12px_32px_rgba(245,158,66,0.16)]"
                    }`}
                  >
                    {/* Glowing Icon Container */}
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all duration-300 shrink-0 ${
                        isDark
                          ? "bg-[#FF9F43]/10 border border-[#FF9F43]/20 text-[#FF9F43] shadow-[0_0_15px_rgba(255,159,67,0.18)] group-hover:border-[#FF9F43]/70 group-hover:bg-[#FF9F43]/20 group-hover:shadow-[0_0_22px_rgba(255,159,67,0.4)]"
                          : "bg-[#F59E42]/10 border border-[#F59E42]/25 text-[#F59E42] shadow-[0_2px_10px_rgba(245,158,66,0.12)] group-hover:border-[#F59E42]/70 group-hover:bg-[#F59E42]/18 group-hover:shadow-[0_4px_18px_rgba(245,158,66,0.25)]"
                      }`}
                    >
                      <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-110" />
                    </div>

                    {/* Text Content */}
                    <div className="text-left overflow-hidden">
                      <h4
                        className={`text-[13px] sm:text-sm font-bold font-heading tracking-tight transition-colors whitespace-nowrap leading-tight ${
                          isDark
                            ? "text-white group-hover:text-[#FF9F43]"
                            : "text-[#111827] group-hover:text-[#F59E42]"
                        }`}
                      >
                        {item.title}
                      </h4>
                      <p
                        className={`text-[11px] sm:text-xs font-medium whitespace-nowrap leading-tight mt-1 transition-colors ${
                          isDark ? "text-[#A9B1BC]" : "text-[#6B7280]"
                        }`}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* ── 4. Section Heading (Centered & Imposing) ── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-center max-w-3xl mx-auto mb-12 sm:mb-16"
          >
            {/* Small Uppercase Label */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-mono font-bold tracking-[0.24em] uppercase mb-4 transition-colors ${
                isDark
                  ? "bg-[#FF9F43]/10 border border-[#FF9F43]/25 text-[#FF9F43] shadow-[0_0_20px_rgba(255,159,67,0.18)]"
                  : "bg-[#F59E42]/10 border border-[#F59E42]/25 text-[#F59E42] shadow-[0_2px_12px_rgba(245,158,66,0.12)]"
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${isDark ? "text-[#FF9F43]" : "text-[#F59E42]"}`} />
              <span>SIMPLE STEPS, DELICIOUS RESULTS</span>
            </motion.div>

            {/* Main Headline */}
            <h2
              className={`text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-black font-heading tracking-tight leading-[1.1] transition-colors duration-500 ${
                isDark ? "text-white" : "text-[#111827]"
              }`}
            >
              How <span className={`${isDark ? "text-[#FF9F43] drop-shadow-[0_0_35px_rgba(255,159,67,0.45)]" : "text-[#F59E42]"}`}>CookVerse</span> Works
            </h2>

            {/* Subtitle */}
            <p
              className={`text-sm sm:text-base md:text-lg font-normal leading-relaxed mt-4 max-w-2xl mx-auto transition-colors duration-500 ${
                isDark ? "text-[#A9B1BC]" : "text-[#4B5563]"
              }`}
            >
              From ingredients to a delicious meal — in just a few clicks.
            </p>
          </motion.div>

          {/* ── 5. Illustrated Story Timeline (Connected Journey) ── */}
          <div className="relative w-full mt-4 sm:mt-6 mb-16 sm:mb-20">
            {/* Handwritten Annotation 1: Top Left */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
              whileInView={{ opacity: 1, scale: 1, rotate: -4 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="absolute -top-10 sm:-top-8 left-2 sm:left-6 lg:left-8 z-30 pointer-events-none hidden sm:flex flex-col items-start"
            >
              <span
                className={`font-handwriting text-xl sm:text-2xl lg:text-[26px] leading-none ${
                  isDark
                    ? "text-[#FFB86C] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
                    : "text-[#D97706] drop-shadow-[0_1px_3px_rgba(0,0,0,0.15)]"
                }`}
              >
                Your Ingredients<br />Start Here
              </span>
              <svg
                className={`w-10 h-10 -mt-1 ml-6 rotate-12 opacity-85 ${
                  isDark ? "text-[#FFB86C]" : "text-[#D97706]"
                }`}
                viewBox="0 0 50 50"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M10,10 C25,15 35,28 32,42 M22,35 L32,42 L38,32" />
              </svg>
            </motion.div>

            {/* Handwritten Annotation 2: Top Right */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 6 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 4 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="absolute -top-12 sm:-top-10 right-2 sm:right-6 lg:right-8 z-30 pointer-events-none hidden sm:flex flex-col items-end text-right"
            >
              <span
                className={`font-handwriting text-xl sm:text-2xl lg:text-[26px] leading-tight ${
                  isDark
                    ? "text-[#FFB86C] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
                    : "text-[#D97706] drop-shadow-[0_1px_3px_rgba(0,0,0,0.15)]"
                }`}
              >
                Good Food<br />A Brighter You ♡ ♡
              </span>
              <svg
                className={`w-10 h-10 -mt-1 mr-8 -rotate-12 opacity-85 ${
                  isDark ? "text-[#FFB86C]" : "text-[#D97706]"
                }`}
                viewBox="0 0 50 50"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M40,10 C25,15 15,28 18,42 M28,35 L18,42 L12,32" />
              </svg>
            </motion.div>

            {/* Desktop Glowing Wave Journey Line */}
            <div className="absolute left-0 right-0 top-[60%] -translate-y-1/2 w-full pointer-events-none z-10 hidden lg:block">
              <svg
                viewBox="0 0 1200 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-24 overflow-visible"
              >
                {/* Outer Glow Layer */}
                <motion.path
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: isDark ? 0.5 : 0.25 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.6, ease: "easeInOut" }}
                  d="M 50,60 C 200,105 280,20 420,60 C 560,100 640,20 780,60 C 920,100 1000,20 1150,60"
                  stroke="#FF9F43"
                  strokeWidth="7"
                  strokeLinecap="round"
                  className="filter blur-[4px]"
                />
                {/* Crisp Core Line */}
                <motion.path
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.6, ease: "easeInOut" }}
                  d="M 50,60 C 200,105 280,20 420,60 C 560,100 640,20 780,60 C 920,100 1000,20 1150,60"
                  stroke="url(#journeyGradient)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="journeyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF9F43" stopOpacity="0.5" />
                    <stop offset="30%" stopColor="#FF9F43" stopOpacity="1" />
                    <stop offset="70%" stopColor="#FFA959" stopOpacity="1" />
                    <stop offset="100%" stopColor="#FF9F43" stopOpacity="0.5" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* 4 Story Steps Grid */}
            <div className="relative z-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-8 lg:gap-6 items-start">
              {steps.map((step, index) => {
                const isLast = index === steps.length - 1;

                return (
                  <div key={step.number} className="relative flex flex-col items-center text-center">
                    {/* Step Illustration Container */}
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: index * 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="relative w-full h-[260px] sm:h-[280px] lg:h-[300px] flex items-center justify-center group cursor-pointer"
                    >
                      {/* Ambient Glow behind each illustration */}
                      <div
                        className={`absolute inset-0 m-auto w-[220px] h-[220px] rounded-full blur-[60px] group-hover:scale-110 transition-all duration-500 pointer-events-none ${
                          isDark
                            ? "bg-[#FF9F43]/[0.16] group-hover:bg-[#FF9F43]/[0.26]"
                            : "bg-[#FF9F43]/[0.12] group-hover:bg-[#FF9F43]/[0.20]"
                        }`}
                      />

                      {/* Floating Illustration */}
                      <motion.div
                        animate={{ y: step.floatOffset }}
                        transition={{
                          duration: step.floatDuration,
                          repeat: Infinity,
                          repeatType: "reverse",
                          ease: "easeInOut",
                        }}
                        whileHover={{ scale: 1.05 }}
                        className="relative z-10 w-full h-full flex items-center justify-center p-2"
                      >
                        <img
                          src={step.image}
                          alt={step.alt}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)] group-hover:drop-shadow-[0_20px_40px_rgba(255,159,67,0.3)] transition-all duration-300"
                        />
                      </motion.div>
                    </motion.div>

                    {/* Desktop Glowing Milestone Arrow between steps */}
                    {!isLast && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.5 + index * 0.2 }}
                        className="hidden lg:flex absolute -right-3.5 xl:-right-4 top-[58%] -translate-y-1/2 z-30 pointer-events-none items-center justify-center"
                      >
                        <div
                          className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${
                            isDark
                              ? "bg-[#121824] border-[#FF9F43]/70 text-[#FF9F43] shadow-[0_0_15px_rgba(255,159,67,0.5)] backdrop-blur-md"
                              : "bg-[#FAF7F2] border-[#F59E42]/80 text-[#F59E42] shadow-[0_2px_10px_rgba(245,158,66,0.25)]"
                          }`}
                        >
                          <ChevronRight className="w-4 h-4 ml-0.5" strokeWidth={2.5} />
                        </div>
                      </motion.div>
                    )}

                    {/* Step Info: Number + Title + Description */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: 0.2 + index * 0.15 }}
                      className="flex flex-col items-center mt-3 sm:mt-4 px-2"
                    >
                      {/* Step Number Circle Badge */}
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center font-mono font-black text-sm sm:text-base mb-3 transition-all duration-500 ${
                          isDark
                            ? "border-[#FF9F43] bg-[#0B0F17]/90 text-[#FF9F43] shadow-[0_0_18px_rgba(255,159,67,0.4)]"
                            : "border-[#F59E42] bg-[#FAF7F2] text-[#F59E42] shadow-[0_4px_16px_rgba(245,158,66,0.20)]"
                        }`}
                      >
                        <span className={isDark ? "text-[#FF9F43] drop-shadow-[0_0_8px_rgba(255,159,67,0.5)]" : "text-[#F59E42]"}>
                          {step.number}
                        </span>
                      </div>

                      {/* Step Title */}
                      <h3
                        className={`text-lg sm:text-xl font-extrabold font-heading tracking-tight mb-2 transition-colors duration-500 ${
                          isDark ? "text-white" : "text-[#111827]"
                        }`}
                      >
                        {step.title}
                      </h3>

                      {/* Step Description */}
                      <p
                        className={`text-xs sm:text-[13px] font-normal leading-relaxed max-w-[240px] transition-colors duration-500 ${
                          isDark ? "text-[#A9B1BC]" : "text-[#4B5563]"
                        }`}
                      >
                        {step.description}
                      </p>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
