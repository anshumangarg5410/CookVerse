import { motion } from "framer-motion";
import { Sparkles, Star, Quote } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function TestimonialsSection() {
  const { isDark } = useTheme();

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Home Cook",
      quote:
        "CookVerse has made cooking so much easier for me. I love how I can just enter my ingredients and get delicious recipes instantly without food waste!",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
    {
      name: "Arjun Mehta",
      role: "Fitness Enthusiast",
      quote:
        "The meal planner and shopping list features are total game-changers. I save hours every week and consistently hit my daily nutrition targets.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    },
    {
      name: "Neha Verma",
      role: "Food Blogger",
      quote:
        "The ingredient scanner is amazing! I discover creative recipes with pantry staples I already have at home. The step guidance is crystal clear.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    },
  ];

  return (
    <section
      className={`relative w-full py-20 sm:py-24 px-4 sm:px-6 lg:px-12 select-none transition-colors duration-500 ${
        isDark ? "bg-[#10141C]" : "bg-[#F7F3EB]"
      }`}
    >
      {/* Background Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute top-[25%] left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-[140px] transition-colors duration-500 ${
            isDark ? "bg-[#FF8A24]/10" : "bg-[#FF8A24]/7"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8A24]/10 border border-[#FF8A24]/30 mb-3"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" />
            <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
              LOVED BY HOME CHEFS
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
            What Our <span className="text-[#FF8A24]">Users</span> Say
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
            Real stories from home cooks, meal planners, and food lovers cooking smarter with CookVerse.
          </motion.p>
        </div>

        {/* 3-Column Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {testimonials.map((item, idx) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -5 }}
              className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 group border ${
                isDark
                  ? "bg-[#151A23] border-white/[0.08] hover:border-[#FF8A24]/40 hover:shadow-[0_20px_40px_rgba(255,138,36,0.1)] shadow-lg"
                  : "bg-white border-stone-200 hover:border-[#FF8A24]/50 hover:shadow-[0_20px_40px_rgba(40,30,20,0.08)] shadow-sm"
              }`}
            >
              {/* Quote icon & Star Rating */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 text-[#FFAD45] fill-[#FFAD45]"
                      />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-[#FF8A24]/30" />
                </div>

                <p
                  className={`text-sm sm:text-[15px] leading-relaxed mb-6 font-normal ${
                    isDark ? "text-[#F8F7F4]" : "text-stone-800"
                  }`}
                >
                  "{item.quote}"
                </p>
              </div>

              {/* User Bio */}
              <div
                className={`flex items-center gap-3 pt-4 border-t ${
                  isDark ? "border-white/[0.06]" : "border-stone-100"
                }`}
              >
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-11 h-11 rounded-full object-cover border border-[#FF8A24]/40 shrink-0"
                  loading="lazy"
                />
                <div>
                  <h4
                    className={`text-sm font-bold font-heading ${
                      isDark ? "text-white" : "text-stone-900"
                    }`}
                  >
                    {item.name}
                  </h4>
                  <p className={`text-xs ${isDark ? "text-[#A7A9B1]" : "text-stone-500"}`}>{item.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
