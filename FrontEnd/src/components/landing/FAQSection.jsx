import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Plus, Minus, HelpCircle } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function FAQSection() {
  const { isDark } = useTheme();
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: "What is CookVerse?",
      a: "CookVerse is an AI-powered smart cooking assistant and culinary workspace. It helps you turn everyday pantry ingredients into delicious recipes, plan balanced weekly meals, track nutrition, and cook step-by-step with real-time AI guidance.",
    },
    {
      q: "How does the AI Recipe Generator work?",
      a: "Simply input the ingredients you have at home (e.g., tomatoes, pasta, cheese). CookVerse analyzes your ingredients along with dietary preferences (such as vegetarian or high-protein) and crafts tailored, step-by-step recipes with preparation times and nutritional estimates.",
    },
    {
      q: "Can I use my own ingredients?",
      a: "Yes! That is one of CookVerse's primary strengths. You can enter any combination of ingredients from your kitchen, and CookVerse will generate customized recipes that maximize what you already have to minimize food waste.",
    },
    {
      q: "Does CookVerse support vegetarian diets?",
      a: "Absolutely. CookVerse includes strict dietary filters for Vegetarian, Vegan, High-Protein, and other dietary preferences, automatically checking ingredients against comprehensive blocklists so every suggestion fits your lifestyle.",
    },
    {
      q: "Can I save my favorite recipes?",
      a: "Yes. When you are signed in, clicking the heart icon on any recipe saves it directly to your personal cookbook. Your saved recipes, custom collections, and shopping lists are seamlessly synchronized across your devices.",
    },
    {
      q: "Is CookVerse available on mobile?",
      a: "Yes! CookVerse is built as a progressive web application (PWA) optimized for mobile and desktop browsers. You can add it directly to your home screen on iOS and Android for a native app feel.",
    },
  ];

  const toggleFAQ = (idx) => {
    setOpenIdx(openIdx === idx ? -1 : idx);
  };

  return (
    <section
      className={`relative w-full py-20 sm:py-24 px-4 sm:px-6 lg:px-12 select-none transition-colors duration-500 ${
        isDark ? "bg-[#10141C]" : "bg-[#F7F3EB]"
      }`}
    >
      {/* Background Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute top-[30%] left-[10%] w-[500px] h-[500px] rounded-full blur-[150px] transition-colors duration-500 ${
            isDark ? "bg-[#FF8A24]/10" : "bg-[#FF8A24]/7"
          }`}
        />
        <div
          className={`absolute bottom-[20%] right-[10%] w-[450px] h-[450px] rounded-full blur-[140px] transition-colors duration-500 ${
            isDark ? "bg-[#FFAD45]/8" : "bg-[#FFAD45]/6"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8A24]/10 border border-[#FF8A24]/30 mb-3"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" />
            <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
              FREQUENTLY ASKED QUESTIONS
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight transition-colors duration-500 ${
              isDark ? "text-[#F8F7F4]" : "text-stone-900"
            }`}
          >
            Got Questions? <span className="text-[#FF8A24]">We've Got Answers.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className={`text-sm sm:text-base mt-3 transition-colors duration-500 ${
              isDark ? "text-[#A7A9B1]" : "text-stone-600"
            }`}
          >
            Everything you need to know about CookVerse and how it transforms your cooking.
          </motion.p>
        </div>

        {/* 2-Column: Accordion on Left/Center, Robot with Cookbook on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Accordion Column */}
          <div className="lg:col-span-8 flex flex-col gap-3.5">
            {faqs.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl transition-all duration-300 border overflow-hidden ${
                    isOpen
                      ? isDark
                        ? "bg-[#151A23] border-[#FF8A24]/50 shadow-[0_10px_30px_rgba(255,138,36,0.1)]"
                        : "bg-white border-[#FF8A24]/60 shadow-md"
                      : isDark
                        ? "bg-[#151A23]/60 border-white/[0.08] hover:border-white/20"
                        : "bg-white/80 border-stone-200 hover:border-stone-300 shadow-sm"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFAQ(idx)}
                    className="w-full px-5 sm:px-6 py-4.5 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span
                      className={`text-sm sm:text-base font-bold font-heading transition-colors ${
                        isDark ? "text-[#F8F7F4]" : "text-stone-900"
                      }`}
                    >
                      {faq.q}
                    </span>
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "bg-[#FF8A24] text-black"
                          : isDark
                            ? "bg-white/[0.06] text-[#A7A9B1] hover:text-white"
                            : "bg-stone-100 text-stone-600 hover:text-stone-900"
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4 stroke-[2.5]" />
                      ) : (
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                      )}
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div
                          className={`px-5 sm:px-6 pb-5 pt-1 text-xs sm:text-sm leading-relaxed border-t ${
                            isDark ? "text-[#A7A9B1] border-white/[0.05]" : "text-stone-600 border-stone-100"
                          }`}
                        >
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right: Robot with Book Illustration */}
          <div className="lg:col-span-4 relative flex items-center justify-center">
            
            {/* Ambient orange aura */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] rounded-full bg-[#FF8A24]/15 blur-[60px] pointer-events-none" />

            {/* Glowing Question Bubble */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className={`absolute top-6 left-10 z-20 w-12 h-12 rounded-full border flex items-center justify-center font-black text-2xl ${
                isDark
                  ? "bg-[#151A23] border-[#FF8A24]/60 shadow-[0_0_20px_rgba(255,138,36,0.4)] text-[#FF8A24]"
                  : "bg-white border-[#FF8A24]/70 shadow-[0_10px_25px_rgba(255,138,36,0.25)] text-[#FF8A24]"
              }`}
            >
              ?
            </motion.div>

            {/* Robot Chef with Cookbook */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-[240px] sm:w-[280px]"
            >
              <img
                src="/assets/cookverse/landing/robots/robot_chef_book.png"
                alt="CookVerse Robot with Cookbook"
                className="w-full h-auto object-contain filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
              />
            </motion.div>
          </div>

        </div>

      </div>
    </section>
  );
}
