import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  MapPin,
  ArrowRight,
  ArrowUp,
  Sparkles,
  Heart,
  Leaf,
  ChefHat,
  CheckCircle2,
} from "lucide-react";
import {
  FaInstagram,
  FaXTwitter,
  FaYoutube,
  FaPinterestP,
  FaLinkedinIn,
} from "react-icons/fa6";
import { useTheme } from "../../context/ThemeContext";

export default function Footer() {
  const { isDark } = useTheme();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email && email.includes("@")) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setEmail("");
      }, 5000);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer
      className={`relative w-full overflow-hidden text-white pt-6 sm:pt-10 pb-8 transition-colors duration-500 select-none ${
        isDark ? "bg-[#06080D]" : "bg-[#090D15]"
      }`}
    >
      {/* ── Background Ambient Lighting & Glows ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* Central Warm Ambient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] sm:w-[1300px] h-[500px] rounded-full bg-[#FF9F43]/[0.08] blur-[180px]" />
        {/* Soft Amber Accent Glows */}
        <div className="absolute bottom-[25%] left-[-5%] w-[450px] h-[450px] rounded-full bg-[#FF9F43]/[0.05] blur-[150px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[#5AA9FF]/[0.04] blur-[160px]" />
      </div>

      {/* ── 1. TOP CTA SECTION ── */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full rounded-[28px] sm:rounded-[36px] overflow-hidden border border-white/[0.1] bg-gradient-to-b from-[#131826]/90 via-[#0E121D]/95 to-[#090C14] backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.65)] px-6 py-9 sm:py-12 lg:py-12 sm:px-10 lg:px-14"
        >
          {/* Subtle Top Border Glow Line */}
          <div className="absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-[#FF9F43]/50 to-transparent pointer-events-none" />

          {/* Ambient Glows Inside the Card */}
          <div className="absolute right-[4%] top-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-[#FF9F43]/[0.18] blur-[120px] pointer-events-none" />
          <div className="absolute left-[5%] top-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full bg-[#FF8008]/[0.12] blur-[100px] pointer-events-none" />

          {/* Grid Layout: Left Tomato & Basil | Center Content | Right Chef Robot */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-4">
            
            {/* ── LEFT: Floating Ripe Tomato & Fresh Basil Decoration ── */}
            <div className="hidden lg:flex lg:col-span-3 flex-col items-center justify-center relative">
              {/* Handwritten Note Top Left */}
              <motion.div
                initial={{ opacity: 0, rotate: -8, scale: 0.9 }}
                whileInView={{ opacity: 1, rotate: -6, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="absolute -top-6 left-2 xl:left-4 z-20 pointer-events-none flex flex-col items-start"
              >
                <span className="font-handwriting text-2xl xl:text-[26px] text-[#FFB86C] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] leading-tight">
                  Good<br />Food<br />A Brighter You
                </span>
                <span className="font-handwriting text-xl text-[#FFB86C] ml-6 -mt-1">♡</span>
              </motion.div>

              {/* Floating Tomato & Basil Image */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-[180px] h-[180px] xl:w-[210px] xl:h-[210px] rounded-full flex items-center justify-center group"
              >
                <div className="absolute inset-2 rounded-full bg-[#FF9F43]/20 blur-xl group-hover:bg-[#FF9F43]/35 transition-all duration-500 pointer-events-none" />
                <img
                  src="/footer/tomato_basil.jpg"
                  alt="Fresh tomato and basil"
                  className="w-full h-full object-cover rounded-full shadow-[0_15px_35px_rgba(0,0,0,0.5)] border border-white/[0.08] transition-transform duration-500 group-hover:scale-105"
                  style={{
                    maskImage: "radial-gradient(circle at center, black 65%, transparent 100%)",
                    WebkitMaskImage: "radial-gradient(circle at center, black 65%, transparent 100%)",
                  }}
                />
              </motion.div>
            </div>

            {/* ── CENTER: Main Heading, Subtitle & Primary Button ── */}
            <div className="lg:col-span-6 flex flex-col items-center text-center px-2 sm:px-4">
              {/* Eyebrow / Tracker Tag */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.28em] text-[#FFB86C] uppercase mb-3 bg-[#FF9F43]/10 border border-[#FF9F43]/25 shadow-[0_0_15px_rgba(255,159,67,0.15)]"
              >
                <Sparkles className="w-3 h-3 text-[#FF9F43]" />
                <span>GOOD FOOD. A BRIGHTER YOU.</span>
              </motion.div>

              {/* Main Headline */}
              <motion.h2
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-3xl sm:text-4xl lg:text-[44px] font-black font-heading tracking-tight leading-[1.15] text-white"
              >
                Ready to{" "}
                <span className="bg-gradient-to-r from-[#FF9F43] via-[#FFA959] to-[#FF8008] bg-clip-text text-transparent drop-shadow-[0_0_35px_rgba(255,159,67,0.45)]">
                  Cook Smarter?
                </span>
              </motion.h2>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-sm sm:text-base text-[#A9B1BC] max-w-md mx-auto leading-relaxed mt-3"
              >
                Join thousands of home cooks who are creating delicious,
                healthy meals with the power of AI.
              </motion.p>

              {/* Large Primary Action Button */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mt-6 flex flex-col items-center"
              >
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className="px-8 sm:px-10 py-3.5 sm:py-4 rounded-full font-heading font-extrabold text-sm sm:text-base tracking-tight flex items-center gap-2.5 bg-gradient-to-r from-[#FF9F43] via-[#FFA959] to-[#FF8008] text-[#0A0D14] shadow-[0_0_32px_rgba(255,159,67,0.45)] hover:shadow-[0_0_48px_rgba(255,159,67,0.7)] transition-all duration-300 cursor-pointer group relative overflow-hidden"
                >
                  <span className="relative z-10 font-bold">Get Started Free</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 relative z-10"
                    strokeWidth={2.6}
                  />
                  {/* Subtle Shimmer Ray */}
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
                </motion.button>

                {/* Chalk Handwritten Sub-note Below Button */}
                <span className="font-handwriting text-lg sm:text-xl text-[#FFB86C]/90 mt-2.5 flex items-center gap-1">
                  Same Ingredients. A Healthier, Happier You. ♡
                </span>
              </motion.div>
            </div>

            {/* ── RIGHT: 3D AI Robot Chef Illustration ── */}
            <div className="lg:col-span-3 flex flex-col items-center justify-center relative mt-6 lg:mt-0">
              {/* Handwritten Note Top Right */}
              <motion.div
                initial={{ opacity: 0, rotate: 6, scale: 0.9 }}
                whileInView={{ opacity: 1, rotate: 5, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="absolute -top-7 right-2 sm:right-6 z-20 pointer-events-none hidden sm:flex flex-col items-end text-right"
              >
                <span className="font-handwriting text-xl sm:text-2xl text-[#FFB86C] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] leading-tight">
                  Let's<br />Cook a<br />Happier<br />Tomorrow
                </span>
                <span className="font-handwriting text-lg text-[#FFB86C] mr-4">♡</span>
              </motion.div>

              {/* Floating Chef Robot Card */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="relative w-[200px] h-[200px] sm:w-[230px] sm:h-[230px] xl:w-[250px] xl:h-[250px] rounded-3xl flex items-center justify-center group"
              >
                {/* Warm Glow behind Robot */}
                <div className="absolute inset-0 rounded-full bg-[#FF9F43]/25 blur-2xl group-hover:bg-[#FF9F43]/40 transition-all duration-500 pointer-events-none" />
                <img
                  src="/footer/robot_chef.jpg"
                  alt="CookVerse AI Robot Chef"
                  className="w-full h-full object-cover rounded-3xl shadow-[0_20px_45px_rgba(0,0,0,0.6)] border border-white/[0.1] transition-transform duration-500 group-hover:scale-105"
                  style={{
                    maskImage: "radial-gradient(circle at center, black 70%, transparent 100%)",
                    WebkitMaskImage: "radial-gradient(circle at center, black 70%, transparent 100%)",
                  }}
                />
              </motion.div>
            </div>

          </div>
        </motion.div>
      </div>

      {/* ── 2. CURVED DIVIDER (Golden Luminous Flowing Wave) ── */}
      <div className="relative w-full overflow-hidden leading-none z-10 my-7 sm:my-10 pointer-events-none">
        {/* Ambient Top Glow */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-16 bg-[#FF9F43]/15 blur-2xl" />

        <svg
          viewBox="0 0 1440 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-16 sm:h-20 lg:h-24 block"
        >
          {/* Ambient Thick Soft Glow Path */}
          <path
            d="M 0,35 C 380,85 860,10 1440,55"
            stroke="url(#curvedDividerGlow)"
            strokeWidth="10"
            strokeLinecap="round"
            className="opacity-45 blur-[4px]"
          />

          {/* Crisp Glowing Core Neon Line */}
          <path
            d="M 0,35 C 380,85 860,10 1440,55"
            stroke="url(#curvedDividerPrimary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Center White-Gold Laser Highlight */}
          <path
            d="M 0,35 C 380,85 860,10 1440,55"
            stroke="url(#curvedDividerHighlight)"
            strokeWidth="1"
            strokeLinecap="round"
          />

          <defs>
            <linearGradient
              id="curvedDividerPrimary"
              x1="0"
              y1="0"
              x2="1440"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FF9F43" stopOpacity="0.1" />
              <stop offset="18%" stopColor="#FF9F43" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#FFA959" stopOpacity="1" />
              <stop offset="82%" stopColor="#FF8008" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FF9F43" stopOpacity="0.1" />
            </linearGradient>

            <linearGradient
              id="curvedDividerGlow"
              x1="0"
              y1="0"
              x2="1440"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#06080D" stopOpacity="0" />
              <stop offset="25%" stopColor="#FF9F43" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#FFA959" stopOpacity="0.9" />
              <stop offset="75%" stopColor="#FF9F43" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#06080D" stopOpacity="0" />
            </linearGradient>

            <linearGradient
              id="curvedDividerHighlight"
              x1="0"
              y1="0"
              x2="1440"
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#FFF2D6" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* ── 3. MAIN FOOTER (4-Column Layout + Far-Right Newsletter) ── */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 pt-2 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          
          {/* ── COLUMN 1: CookVerse Brand, Bio, Socials & Contact ── */}
          <div className="lg:col-span-3 flex flex-col justify-between">
            <div>
              {/* Official CookVerse Logo */}
              <div className="mb-4 cursor-pointer group flex flex-col items-start">
                <img
                  src="/logo/logo_Dark.png"
                  alt="CookVerse"
                  className="h-10 sm:h-11 w-auto max-w-full object-contain select-none transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    // Fallback to stylized text logo if image fails
                    e.currentTarget.style.display = "none";
                    if (e.currentTarget.nextSibling) {
                      e.currentTarget.nextSibling.style.display = "flex";
                    }
                  }}
                />
                <div className="hidden items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF9F43]/20 to-[#FF8008]/10 border border-[#FF9F43]/30 flex items-center justify-center text-[#FF9F43]">
                    <ChefHat className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black font-heading tracking-tight text-white">
                      CookVerse
                    </h3>
                    <p className="text-[9px] font-mono tracking-[0.22em] text-[#FFB86C] uppercase font-bold">
                      GOOD FOOD. A BRIGHTER YOU.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bio / Description */}
              <p className="text-xs sm:text-[13px] text-[#A9B1BC] leading-relaxed max-w-[280px] mb-6">
                Your AI chef for everyday cooking. Turn simple ingredients into
                incredible meals with the power of artificial intelligence.
              </p>

              {/* Sleek Glassmorphic Social Media Icons */}
              <div className="flex items-center gap-2.5 mb-6">
                {[
                  { icon: FaInstagram, label: "Instagram", href: "#" },
                  { icon: FaXTwitter, label: "X (Twitter)", href: "#" },
                  { icon: FaYoutube, label: "YouTube", href: "#" },
                  { icon: FaPinterestP, label: "Pinterest", href: "#" },
                  { icon: FaLinkedinIn, label: "LinkedIn", href: "#" },
                ].map((social) => {
                  const Icon = social.icon;
                  return (
                    <motion.a
                      key={social.label}
                      href={social.href}
                      aria-label={social.label}
                      whileHover={{ scale: 1.12, y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      className="w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.1] text-[#A9B1BC] hover:text-[#FF9F43] hover:border-[#FF9F43]/60 hover:bg-[#FF9F43]/15 hover:shadow-[0_0_18px_rgba(255,159,67,0.35)] transition-all duration-300 cursor-pointer"
                    >
                      <Icon className="w-4 h-4" />
                    </motion.a>
                  );
                })}
              </div>

              {/* Contact Metadata: Email & Location */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#A9B1BC]">
                <a
                  href="mailto:hello@cookverse.ai"
                  className="inline-flex items-center gap-1.5 hover:text-[#FF9F43] transition-colors group cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 text-[#FF9F43] group-hover:scale-110 transition-transform" />
                  <span>hello@cookverse.ai</span>
                </a>
                <div className="inline-flex items-center gap-1.5 hover:text-[#FF9F43] transition-colors">
                  <MapPin className="w-3.5 h-3.5 text-[#FF9F43]" />
                  <span>India</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── COLUMN 2: Product Links ── */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold font-heading uppercase tracking-wider text-white mb-4 flex items-center gap-2">
              Product
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#A9B1BC]">
              {[
                "Recipes",
                "Meal Planner",
                "Ingredient Scanner",
                "Nutrition Insights",
                "Shopping Lists",
                "AI Cooking Assistant",
              ].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="hover:text-[#FF9F43] hover:translate-x-1 inline-block transition-all duration-200"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLUMN 3: Company Links ── */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold font-heading uppercase tracking-wider text-white mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#A9B1BC]">
              {[
                "About",
                "Pricing",
                "Blog",
                "Contact",
                "FAQ",
              ].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="hover:text-[#FF9F43] hover:translate-x-1 inline-block transition-all duration-200"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLUMN 4: Resources Links ── */}
          <div className="lg:col-span-2">
            <h4 className="text-sm font-bold font-heading uppercase tracking-wider text-white mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#A9B1BC]">
              {[
                "Help Center",
                "Privacy Policy",
                "Terms",
                "Cookie Policy",
                "API",
                "Community",
              ].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="hover:text-[#FF9F43] hover:translate-x-1 inline-block transition-all duration-200"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLUMN 5: Newsletter Card (Far-Right Desktop) ── */}
          <div className="lg:col-span-3">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.3 }}
              className="relative rounded-[24px] p-5 sm:p-6 bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/[0.1] hover:border-[#FF9F43]/40 shadow-[0_12px_36px_rgba(0,0,0,0.4)] backdrop-blur-2xl overflow-hidden transition-all duration-300 group"
            >
              {/* Soft Ambient Inner Glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#FF9F43]/15 blur-2xl pointer-events-none" />

              {/* Tracker Badge */}
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-[0.2em] text-[#FF9F43] uppercase mb-2">
                <Sparkles className="w-3 h-3 text-[#FF9F43]" />
                <span>STAY IN THE LOOP</span>
              </div>

              {/* Heading */}
              <h4 className="text-lg sm:text-xl font-extrabold font-heading text-white tracking-tight leading-snug">
                New Recipes. Fresh Ideas.
              </h4>

              {/* Subtext */}
              <p className="text-xs text-[#A9B1BC] leading-relaxed mt-1.5 mb-4">
                Get the latest recipes, cooking tips, and product updates straight to your inbox.
              </p>

              {/* Email Form */}
              <form onSubmit={handleSubscribe} className="relative w-full">
                <div className="relative flex items-center rounded-full bg-black/50 border border-white/[0.14] focus-within:border-[#FF9F43]/80 p-1 transition-all duration-300 shadow-inner">
                  <Mail className="w-4 h-4 text-[#A9B1BC] ml-3 shrink-0" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    required
                    className="w-full bg-transparent px-2.5 py-2 text-xs sm:text-[13px] text-white placeholder:text-[#6B7280] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-[#0A0D14] font-heading font-bold text-xs shrink-0 hover:shadow-[0_0_20px_rgba(255,159,67,0.5)] transition-all duration-300 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="w-3 h-3" strokeWidth={2.5} />
                  </button>
                </div>

                {/* Subscribed Feedback Toast */}
                {subscribed && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 text-xs text-emerald-400 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>You're on the list! Welcome to CookVerse.</span>
                  </motion.div>
                )}
              </form>

              {/* 3 Trust Badges */}
              <div className="flex items-center justify-between mt-4 pt-3.5 border-t border-white/[0.07] text-[10px] text-[#A9B1BC]">
                <div className="flex items-center gap-1">
                  <Leaf className="w-3 h-3 text-[#FF9F43]" />
                  <span>No spam</span>
                </div>
                <div className="flex items-center gap-1">
                  <Heart className="w-3 h-3 text-[#FF9F43]" />
                  <span>Just good food</span>
                </div>
                <div className="flex items-center gap-1">
                  <ChefHat className="w-3 h-3 text-[#FF9F43]" />
                  <span>Always free</span>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>

      {/* ── 4. BOTTOM BAR ── */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="border-t border-white/[0.08] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A9B1BC]">
          
          {/* Copyright */}
          <div>
            © 2026 CookVerse. All rights reserved.
          </div>

          {/* Heart & AI Tagline */}
          <div className="flex items-center gap-1 font-medium">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline animate-pulse" />
            <span>and AI for healthier cooking.</span>
          </div>

          {/* Links & Back to Top */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <span className="text-white/20">|</span>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <span className="text-white/20">|</span>
              <a href="#" className="hover:text-white transition-colors">Cookies</a>
            </div>

            {/* Circular Back to Top Button */}
            <motion.button
              onClick={scrollToTop}
              whileHover={{ scale: 1.15, y: -2 }}
              whileTap={{ scale: 0.92 }}
              aria-label="Back to top"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.12] text-[#A9B1BC] hover:text-[#FF9F43] hover:border-[#FF9F43]/60 hover:bg-[#FF9F43]/15 hover:shadow-[0_0_18px_rgba(255,159,67,0.35)] transition-all duration-300 cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
            </motion.button>
          </div>

        </div>
      </div>

      {/* ── Floating Corner Basil Leaves for Depth-of-Field Magic ── */}
      <div className="absolute -bottom-6 -left-6 w-24 h-24 pointer-events-none opacity-40 blur-[1px] rotate-[-20deg]">
        <img
          src="/footer/basil_leaf.jpg"
          alt="Floating basil"
          className="w-full h-full object-cover rounded-full"
          style={{
            maskImage: "radial-gradient(circle at center, black 50%, transparent 95%)",
            WebkitMaskImage: "radial-gradient(circle at center, black 50%, transparent 95%)",
          }}
        />
      </div>
      <div className="absolute -bottom-8 -right-8 w-28 h-28 pointer-events-none opacity-40 blur-[1px] rotate-[35deg]">
        <img
          src="/footer/basil_leaf.jpg"
          alt="Floating basil"
          className="w-full h-full object-cover rounded-full"
          style={{
            maskImage: "radial-gradient(circle at center, black 50%, transparent 95%)",
            WebkitMaskImage: "radial-gradient(circle at center, black 50%, transparent 95%)",
          }}
        />
      </div>
    </footer>
  );
}
