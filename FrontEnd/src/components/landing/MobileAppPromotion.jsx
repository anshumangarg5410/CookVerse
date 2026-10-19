import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Sparkles, Smartphone, Globe, ArrowRight, Download } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "../../context/ThemeContext";

export default function MobileAppPromotion() {
  const { isDark } = useTheme();

  const handleAppNotice = (platform) => {
    toast.info(`${platform} app is in active preview! CookVerse is fully responsive on mobile web and installable as a PWA today.`);
  };

  return (
    <section
      id="mobile-app"
      className={`relative w-full py-20 sm:py-24 px-4 sm:px-6 lg:px-12 select-none overflow-hidden transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17]" : "bg-[#FAF7F2]"
      }`}
    >
      {/* Background glow effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute top-[30%] right-[15%] w-[500px] h-[500px] rounded-full blur-[150px] transition-colors duration-500 ${
            isDark ? "bg-[#FF8A24]/12" : "bg-[#FF8A24]/8"
          }`}
        />
        <div
          className={`absolute bottom-[10%] left-[10%] w-[400px] h-[400px] rounded-full blur-[130px] transition-colors duration-500 ${
            isDark ? "bg-[#FFAD45]/8" : "bg-[#FFAD45]/6"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        <div
          className={`rounded-3xl border p-8 sm:p-12 lg:p-14 relative overflow-hidden shadow-2xl transition-all duration-300 ${
            isDark
              ? "bg-gradient-to-br from-[#151A23] via-[#10141C] to-[#0D1017] border-white/[0.08]"
              : "bg-gradient-to-br from-white via-[#FCF9F3] to-[#F5ECE0] border-[#E8DCCF]"
          }`}
        >
          
          {/* Subtle top amber highlight line */}
          <div className="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#FF8A24]/50 to-transparent pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
            
            {/* ══════════════════════════════════════════════════════════
                LEFT: Copy & App Badges
                ══════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-7 flex flex-col justify-center text-left">
              
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8A24]/10 border border-[#FF8A24]/30 mb-4 w-fit">
                <Smartphone className="w-3.5 h-3.5 text-[#FF8A24]" />
                <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
                  TAKE ANYWHERE
                </span>
              </div>

              <h2
                className={`text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight mb-4 transition-colors duration-500 ${
                  isDark ? "text-[#F8F7F4]" : "text-stone-900"
                }`}
              >
                Get the <span className="text-[#FF8A24]">CookVerse</span> App
              </h2>

              <p
                className={`text-sm sm:text-base max-w-xl leading-relaxed mb-8 transition-colors duration-500 ${
                  isDark ? "text-[#A7A9B1]" : "text-stone-600"
                }`}
              >
                Take your AI chef with you wherever you go. Instant recipe generation,
                smart timers, camera ingredient scanning, and synced grocery lists right in your pocket.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                {/* Web App Direct Launch */}
                <Link
                  to="/recipes"
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF8A24] to-[#FFAD45] hover:from-[#FFA033] hover:to-[#FFBD63] text-black font-bold text-xs sm:text-sm uppercase tracking-wider transition-all shadow-lg shadow-[#FF8A24]/25 hover:scale-105"
                >
                  <Globe className="w-4 h-4 stroke-[2.5]" />
                  <span>Explore Web App</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </Link>

                {/* iOS App Store Badge */}
                <button
                  type="button"
                  onClick={() => handleAppNotice("Apple iOS")}
                  className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl border transition-all text-left group cursor-pointer ${
                    isDark
                      ? "bg-[#0B0F17] border-white/[0.12] hover:border-[#FF8A24]/50"
                      : "bg-white border-stone-200 hover:border-[#FF8A24]/60 shadow-sm"
                  }`}
                >
                  <div className={`${isDark ? "text-white" : "text-stone-900"} group-hover:text-[#FF8A24] transition-colors`}>
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.63-.76 1.05-1.81.93-2.87-1 .04-2.19.67-2.88 1.48-.59.69-1.12 1.77-.98 2.81 1.11.08 2.29-.62 2.93-1.42z" />
                    </svg>
                  </div>
                  <div>
                    <p className={`text-[9px] uppercase tracking-wider font-semibold ${isDark ? "text-[#A7A9B1]" : "text-stone-500"}`}>
                      Available on the
                    </p>
                    <p className={`text-xs font-bold ${isDark ? "text-white" : "text-stone-900"} group-hover:text-[#FF8A24] transition-colors`}>
                      App Store (Preview)
                    </p>
                  </div>
                </button>

                {/* Google Play Badge */}
                <button
                  type="button"
                  onClick={() => handleAppNotice("Google Play")}
                  className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl border transition-all text-left group cursor-pointer ${
                    isDark
                      ? "bg-[#0B0F17] border-white/[0.12] hover:border-[#FF8A24]/50"
                      : "bg-white border-stone-200 hover:border-[#FF8A24]/60 shadow-sm"
                  }`}
                >
                  <div className={`${isDark ? "text-white" : "text-stone-900"} group-hover:text-[#FF8A24] transition-colors`}>
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                      <path d="M3.609 1.814L13.792 12 3.61 22.186c-.34-.3-.54-.74-.54-1.25V3.064c0-.51.2-.95.539-1.25zm11.597 11.598l2.368 2.368-12.016 6.942 9.648-9.31zm0-2.824L5.558 1.278l12.016 6.942-2.368 2.368zm1.414 1.414l3.197 1.846c.907.524.907 1.378 0 1.902l-3.197 1.846-2.122-2.122 2.122-2.072z" />
                    </svg>
                  </div>
                  <div>
                    <p className={`text-[9px] uppercase tracking-wider font-semibold ${isDark ? "text-[#A7A9B1]" : "text-stone-500"}`}>
                      Get it on
                    </p>
                    <p className={`text-xs font-bold ${isDark ? "text-white" : "text-stone-900"} group-hover:text-[#FF8A24] transition-colors`}>
                      Google Play (Preview)
                    </p>
                  </div>
                </button>
              </div>

              {/* Status footer note */}
              <p className={`text-xs mt-5 flex items-center gap-2 ${isDark ? "text-[#A7A9B1]/80" : "text-stone-600"}`}>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>PWA installable directly in Safari, Chrome & Brave. Native apps coming soon!</span>
              </p>
            </div>

            {/* ══════════════════════════════════════════════════════════
                RIGHT: Phone Mockup + Waving Mascot Illustration
                ══════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-5 relative flex items-center justify-center min-h-[380px] sm:min-h-[440px]">
              
              {/* Backlight Glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full bg-[#FF8A24]/20 blur-[80px] pointer-events-none" />

              {/* Mobile Phone Mockup */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="relative z-10 w-[210px] sm:w-[250px] drop-shadow-[0_25px_50px_rgba(0,0,0,0.85)]"
              >
                <img
                  src="/assets/cookverse/landing/mobile/mobile_app_screen.png"
                  alt="CookVerse Mobile Application"
                  className="w-full h-auto object-contain rounded-[32px] border-2 border-white/10"
                  loading="lazy"
                />
              </motion.div>

              {/* Friendly Robot Mascot Waving */}
              <motion.div
                initial={{ opacity: 0, x: 25 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="absolute -right-2 sm:right-4 bottom-2 z-20 w-[140px] sm:w-[170px]"
              >
                <motion.img
                  src="/assets/cookverse/landing/mobile/mobile_app_robot.png"
                  alt="CookVerse Mascot Waving"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="w-full h-auto object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.9)]"
                  loading="lazy"
                />
              </motion.div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
