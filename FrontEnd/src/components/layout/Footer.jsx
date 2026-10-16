import { useState } from "react";
import { Link } from "react-router-dom";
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
  AlertCircle,
} from "lucide-react";
import {
  FaInstagram,
  FaXTwitter,
  FaYoutube,
  FaPinterestP,
  FaLinkedinIn,
} from "react-icons/fa6";
import { useTheme } from "../../context/ThemeContext";
import { subscribeToNewsletter } from "../../services/newsletterService.js";

export default function Footer() {
  const { isDark } = useTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmed || !emailRegex.test(trimmed)) {
      setFeedback({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      const result = await subscribeToNewsletter(trimmed);
      setLoading(false);

      if (result.success) {
        if (result.alreadySubscribed) {
          setFeedback({
            type: "info",
            message: "You're already subscribed to CookVerse!",
          });
        } else {
          setEmail("");
          setFeedback({
            type: "success",
            title: "You're on the list! 🎉",
            message:
              "Thanks for subscribing to CookVerse. Your email has been added to our subscriber list. Regular newsletters aren't available just yet, but we'll let you know when they're ready.",
          });
        }
      } else {
        setFeedback({
          type: "error",
          message:
            result.message ||
            "We couldn't complete your subscription right now. Please try again.",
        });
      }
    } catch (_err) {
      setLoading(false);
      setFeedback({
        type: "error",
        message:
          "We couldn't complete your subscription right now. Please try again.",
      });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="relative w-full overflow-hidden select-none">
      {/* ── 1. CURVED DIVIDER (Exact Boundary Separation: Footer starts directly at this curve) ── */}
      <div className="relative w-full overflow-hidden leading-none z-10 pointer-events-none -mb-[1px]">
        <svg
          viewBox="0 0 1440 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="w-full h-14 sm:h-20 lg:h-24 block"
        >
          {/* Filled footer body underneath the curve */}
          <path
            d="M 0,35 C 380,85 860,10 1440,55 L 1440,90 L 0,90 Z"
            fill={isDark ? "#06080D" : "#F3EFE6"}
          />

          {/* Crisp Core Line */}
          <path
            d="M 0,35 C 380,85 860,10 1440,55"
            stroke="url(#curvedDividerPrimary)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Center Subtle Highlight */}
          <path
            d="M 0,35 C 380,85 860,10 1440,55"
            stroke="url(#curvedDividerHighlight)"
            strokeWidth="1.2"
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
              <stop offset="18%" stopColor={isDark ? "#FF9F43" : "#F59E42"} stopOpacity="0.85" />
              <stop offset="50%" stopColor="#FFA959" stopOpacity="1" />
              <stop offset="82%" stopColor={isDark ? "#FF8008" : "#EA580C"} stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FF9F43" stopOpacity="0.1" />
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

      {/* ── 2. FOOTER CONTENT BODY (Begins seamlessly right under the curve) ── */}
      <div
        className={`relative w-full pb-8 transition-colors duration-500 ${
          isDark ? "bg-[#06080D] text-white" : "bg-[#F3EFE6] text-[#111827]"
        }`}
      >
        {/* ── Background Ambient Lighting & Glows ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div
            className={`absolute bottom-[25%] left-[-5%] w-[450px] h-[450px] rounded-full blur-[150px] transition-colors duration-500 ${
              isDark ? "bg-[#FF9F43]/[0.05]" : "bg-[#FF9F43]/[0.04]"
            }`}
          />
          <div
            className={`absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] rounded-full blur-[160px] transition-colors duration-500 ${
              isDark ? "bg-[#5AA9FF]/[0.04]" : "bg-[#FFA959]/[0.04]"
            }`}
          />
        </div>

        {/* ── 3. MAIN FOOTER (4-Column Layout + Far-Right Newsletter) ── */}
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 pt-4 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          
          {/* ── COLUMN 1: CookVerse Brand, Bio, Socials & Contact ── */}
          <div className="lg:col-span-3 flex flex-col justify-between">
            <div>
              {/* Official CookVerse Logo (Theme Sensitive) */}
              <div className="mb-4 cursor-pointer group flex flex-col items-start">
                <img
                  src={isDark ? "/logo/logo_Dark.png" : "/logo/logo_Light.png"}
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
                    <h3
                      className={`text-xl font-black font-heading tracking-tight ${
                        isDark ? "text-white" : "text-[#111827]"
                      }`}
                    >
                      CookVerse
                    </h3>
                    <p
                      className={`text-[9px] font-mono tracking-[0.22em] uppercase font-bold ${
                        isDark ? "text-[#FFB86C]" : "text-[#D97706]"
                      }`}
                    >
                      GOOD FOOD. A BRIGHTER YOU.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bio / Description */}
              <p
                className={`text-xs sm:text-[13px] leading-relaxed max-w-[280px] mb-6 transition-colors duration-500 ${
                  isDark ? "text-[#A9B1BC]" : "text-[#555E6C]"
                }`}
              >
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
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                        isDark
                          ? "bg-white/[0.04] border border-white/[0.1] text-[#A9B1BC] hover:text-[#FF9F43] hover:border-[#FF9F43]/60 hover:bg-[#FF9F43]/15 hover:shadow-[0_0_18px_rgba(255,159,67,0.35)]"
                          : "bg-black/[0.04] border border-[#DDD5C7] text-[#4B5563] hover:text-[#EA580C] hover:border-[#EA580C]/60 hover:bg-[#EA580C]/10 hover:shadow-[0_0_15px_rgba(234,88,12,0.25)] shadow-sm"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </motion.a>
                  );
                })}
              </div>

              {/* Contact Metadata: Email & Location */}
              <div
                className={`flex flex-wrap items-center gap-4 text-xs transition-colors duration-500 ${
                  isDark ? "text-[#A9B1BC]" : "text-[#555E6C]"
                }`}
              >
                <a
                  href="mailto:cookverse@gmail.com"
                  className={`inline-flex items-center gap-1.5 transition-colors group cursor-pointer ${
                    isDark ? "hover:text-[#FF9F43]" : "hover:text-[#EA580C]"
                  }`}
                >
                  <Mail
                    className={`w-3.5 h-3.5 group-hover:scale-110 transition-transform ${
                      isDark ? "text-[#FF9F43]" : "text-[#EA580C]"
                    }`}
                  />
                  <span>hello@cookverse.ai</span>
                </a>
                <div
                  className={`inline-flex items-center gap-1.5 transition-colors ${
                    isDark ? "hover:text-[#FF9F43]" : "hover:text-[#EA580C]"
                  }`}
                >
                  <MapPin
                    className={`w-3.5 h-3.5 ${
                      isDark ? "text-[#FF9F43]" : "text-[#EA580C]"
                    }`}
                  />
                  <span>India</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── COLUMN 2: Product Links ── */}
          <div className="lg:col-span-2">
            <h4
              className={`text-sm font-bold font-heading uppercase tracking-wider mb-4 flex items-center gap-2 transition-colors duration-500 ${
                isDark ? "text-white" : "text-[#111827]"
              }`}
            >
              Product
            </h4>
            <ul
              className={`space-y-2.5 text-xs sm:text-[13px] transition-colors duration-500 ${
                isDark ? "text-[#A9B1BC]" : "text-[#555E6C]"
              }`}
            >
              {[
                { label: "Overview & Features", to: "/features" },
                { label: "AI Recipe Generator", to: "/recipes" },
                { label: "Meal Planner", to: "/meal-planner" },
                { label: "Ingredient Scanner", to: "/ingredient-scanner" },
                { label: "Nutrition Insights", to: "/nutrition" },
                { label: "Shopping List", to: "/shopping-list" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className={`hover:translate-x-1 inline-block transition-all duration-200 ${
                      isDark ? "hover:text-[#FF9F43]" : "hover:text-[#EA580C]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLUMN 3: Company Links ── */}
          <div className="lg:col-span-2">
            <h4
              className={`text-sm font-bold font-heading uppercase tracking-wider mb-4 transition-colors duration-500 ${
                isDark ? "text-white" : "text-[#111827]"
              }`}
            >
              Company
            </h4>
            <ul
              className={`space-y-2.5 text-xs sm:text-[13px] transition-colors duration-500 ${
                isDark ? "text-[#A9B1BC]" : "text-[#555E6C]"
              }`}
            >
              {[
                { label: "Home", to: "/" },
                { label: "Features", to: "/features" },
                { label: "Pricing", to: "/pricing" },
                { label: "About Us", to: "/about" },
                { label: "Contact Us", to: "/contact" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className={`hover:translate-x-1 inline-block transition-all duration-200 ${
                      isDark ? "hover:text-[#FF9F43]" : "hover:text-[#EA580C]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── COLUMN 4: Resources Links ── */}
          <div className="lg:col-span-2">
            <h4
              className={`text-sm font-bold font-heading uppercase tracking-wider mb-4 transition-colors duration-500 ${
                isDark ? "text-white" : "text-[#111827]"
              }`}
            >
              Resources
            </h4>
            <ul
              className={`space-y-2.5 text-xs sm:text-[13px] transition-colors duration-500 ${
                isDark ? "text-[#A9B1BC]" : "text-[#555E6C]"
              }`}
            >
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
                    className={`hover:translate-x-1 inline-block transition-all duration-200 ${
                      isDark ? "hover:text-[#FF9F43]" : "hover:text-[#EA580C]"
                    }`}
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
              className={`relative rounded-[24px] p-5 sm:p-6 backdrop-blur-2xl overflow-hidden transition-all duration-500 group ${
                isDark
                  ? "bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/[0.1] hover:border-[#FF9F43]/40 shadow-[0_12px_36px_rgba(0,0,0,0.4)]"
                  : "bg-gradient-to-b from-[#FFFDF9] to-[#F5EFE4] border border-[#E5DAC6] hover:border-[#EA580C]/40 shadow-[0_12px_36px_rgba(180,130,80,0.12)]"
              }`}
            >
              {/* Soft Ambient Inner Glow */}
              <div
                className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none transition-colors duration-500 ${
                  isDark ? "bg-[#FF9F43]/15" : "bg-[#FF9F43]/10"
                }`}
              />

              {/* Tracker Badge */}
              <div
                className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-[0.2em] uppercase mb-2 ${
                  isDark ? "text-[#FF9F43]" : "text-[#EA580C]"
                }`}
              >
                <Sparkles
                  className={`w-3 h-3 ${isDark ? "text-[#FF9F43]" : "text-[#EA580C]"}`}
                />
                <span>STAY IN THE LOOP</span>
              </div>

              {/* Heading */}
              <h4
                className={`text-lg sm:text-xl font-extrabold font-heading tracking-tight leading-snug transition-colors duration-500 ${
                  isDark ? "text-white" : "text-[#111827]"
                }`}
              >
                New Recipes. Fresh Ideas.
              </h4>

              {/* Subtext */}
              <p
                className={`text-xs leading-relaxed mt-1.5 mb-4 transition-colors duration-500 ${
                  isDark ? "text-[#A9B1BC]" : "text-[#555E6C]"
                }`}
              >
                Get the latest recipes, cooking tips, and product updates straight to your inbox.
              </p>

              {/* Email Form */}
              <form onSubmit={handleSubscribe} className="relative w-full">
                <div
                  className={`relative flex items-center rounded-full p-1 transition-all duration-300 ${
                    isDark
                      ? "bg-black/50 border border-white/[0.14] focus-within:border-[#FF9F43]/80 shadow-inner"
                      : "bg-white border border-[#DDD5C7] focus-within:border-[#EA580C]/80 shadow-sm"
                  }`}
                >
                  <Mail
                    className={`w-4 h-4 ml-3 shrink-0 ${
                      isDark ? "text-[#A9B1BC]" : "text-[#6B7280]"
                    }`}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    required
                    className={`w-full bg-transparent px-2.5 py-2 text-xs sm:text-[13px] focus:outline-none transition-colors ${
                      isDark
                        ? "text-white placeholder:text-[#6B7280]"
                        : "text-[#111827] placeholder:text-[#9CA3AF]"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className={`px-4 py-2 sm:py-2.5 rounded-full font-heading font-bold text-xs shrink-0 transition-all duration-300 flex items-center gap-1 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed ${
                      isDark
                        ? "bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-[#0A0D14] hover:shadow-[0_0_20px_rgba(255,159,67,0.5)]"
                        : "bg-gradient-to-r from-[#FF9F43] to-[#EA580C] text-white shadow-[0_4px_16px_rgba(234,88,12,0.35)] hover:shadow-[0_6px_22px_rgba(234,88,12,0.5)]"
                    }`}
                  >
                    <span>{loading ? "Subscribing..." : "Subscribe"}</span>
                    {!loading && <ArrowRight className="w-3 h-3" strokeWidth={2.5} />}
                  </button>
                </div>

                {/* Subscribed / Status Feedback Toast */}
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-2.5 text-xs font-medium rounded-xl p-3 flex flex-col gap-1 transition-all ${
                      feedback.type === "success"
                        ? isDark
                          ? "bg-emerald-500/10 border border-emerald-500/25 text-emerald-300"
                          : "bg-emerald-50 border border-emerald-200 text-emerald-800"
                        : feedback.type === "info"
                        ? isDark
                          ? "bg-amber-500/10 border border-amber-500/25 text-amber-300"
                          : "bg-amber-50 border border-amber-200 text-amber-800"
                        : isDark
                        ? "bg-rose-500/10 border border-rose-500/25 text-rose-300"
                        : "bg-rose-50 border border-rose-200 text-rose-800"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {feedback.type === "success" ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : feedback.type === "info" ? (
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {feedback.title || feedback.message}
                      </span>
                    </div>
                    {feedback.title && (
                      <p className="text-[11px] leading-relaxed opacity-90 pl-5">
                        {feedback.message}
                      </p>
                    )}
                  </motion.div>
                )}
              </form>

              {/* 3 Trust Badges */}
              <div
                className={`flex items-center justify-between mt-4 pt-3.5 border-t text-[10px] transition-colors duration-500 ${
                  isDark
                    ? "border-white/[0.07] text-[#A9B1BC]"
                    : "border-[#E5DAC6] text-[#6B7280]"
                }`}
              >
                <div className="flex items-center gap-1">
                  <Leaf className={`w-3 h-3 ${isDark ? "text-[#FF9F43]" : "text-[#EA580C]"}`} />
                  <span>No spam</span>
                </div>
                <div className="flex items-center gap-1">
                  <Heart className={`w-3 h-3 ${isDark ? "text-[#FF9F43]" : "text-[#EA580C]"}`} />
                  <span>Just good food</span>
                </div>
                <div className="flex items-center gap-1">
                  <ChefHat className={`w-3 h-3 ${isDark ? "text-[#FF9F43]" : "text-[#EA580C]"}`} />
                  <span>Always free</span>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>

      {/* ── 4. BOTTOM BAR ── */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12">
        <div
          className={`border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs transition-colors duration-500 ${
            isDark
              ? "border-white/[0.08] text-[#A9B1BC]"
              : "border-[#E5DAC6] text-[#6B7280]"
          }`}
        >
          {/* Copyright */}
          <div>
            © 2026 CookVerse. All rights reserved.
          </div>

          {/* Heart & AI Tagline */}
          <div className="flex items-center gap-1 font-medium">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline animate-pulse" />
            <span>for healthier cooking.</span>
          </div>

          {/* Links & Back to Top */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <a
                href="#"
                className={`transition-colors ${
                  isDark ? "hover:text-white" : "hover:text-[#111827]"
                }`}
              >
                Privacy
              </a>
              <span className={isDark ? "text-white/20" : "text-black/20"}>|</span>
              <a
                href="#"
                className={`transition-colors ${
                  isDark ? "hover:text-white" : "hover:text-[#111827]"
                }`}
              >
                Terms
              </a>
              <span className={isDark ? "text-white/20" : "text-black/20"}>|</span>
              <a
                href="#"
                className={`transition-colors ${
                  isDark ? "hover:text-white" : "hover:text-[#111827]"
                }`}
              >
                Cookies
              </a>
            </div>

            {/* Circular Back to Top Button */}
            <motion.button
              onClick={scrollToTop}
              whileHover={{ scale: 1.15, y: -2 }}
              whileTap={{ scale: 0.92 }}
              aria-label="Back to top"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                isDark
                  ? "bg-white/[0.04] border border-white/[0.12] text-[#A9B1BC] hover:text-[#FF9F43] hover:border-[#FF9F43]/60 hover:bg-[#FF9F43]/15 hover:shadow-[0_0_18px_rgba(255,159,67,0.35)]"
                  : "bg-white border border-[#DDD5C7] text-[#4B5563] hover:text-[#EA580C] hover:border-[#EA580C] hover:bg-[#EA580C]/10 hover:shadow-[0_0_15px_rgba(234,88,12,0.25)] shadow-sm"
              }`}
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
      </div>
    </footer>
  );
}
