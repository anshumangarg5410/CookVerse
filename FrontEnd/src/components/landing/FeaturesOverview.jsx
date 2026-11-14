import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function FeaturesOverview() {
  const { isDark } = useTheme();

  const features = [
    {
      id: "recipe-generator",
      title: "AI Recipe Generator",
      description: "Turn your ingredients into delicious recipes using AI.",
      image: "/assets/cookverse/landing/food/salmon_grilled_plate.png",
      link: "/recipes",
      alt: "AI Recipe Generator gourmet plate",
    },
    {
      id: "meal-planner",
      title: "Smart Meal Planner",
      description: "Plan your week with personalized meals.",
      image: "/assets/cookverse/landing/features/clipboard_checklist.png",
      link: "/meal-planner",
      alt: "Smart Meal Planner checklist",
    },
    {
      id: "ingredient-scanner",
      title: "Ingredient Scanner",
      description: "Scan food products and discover relevant information.",
      image: "/assets/cookverse/landing/features/scanner_phone.png",
      link: "/ingredient-scanner",
      alt: "Ingredient Scanner mobile phone",
    },
    {
      id: "nutrition-insights",
      title: "Nutrition Insights",
      description: "Get nutritional information to support informed food choices.",
      image: "/assets/cookverse/landing/food/acai_smoothie_bowl.png",
      link: "/nutrition",
      alt: "Nutrition Insights healthy bowl",
    },
    {
      id: "shopping-lists",
      title: "Shopping Lists",
      description: "Automatically create shopping lists from recipes.",
      image: "/assets/cookverse/landing/features/grocery_bag.png",
      link: "/shopping-list",
      alt: "Shopping Lists grocery bag",
    },
    {
      id: "cooking-assistant",
      title: "AI Cooking Assistant",
      description: "Get real-time cooking guidance through AI chat.",
      image: "/assets/cookverse/landing/robots/robot_chef_cloche.png",
      link: "/dashboard",
      alt: "AI Cooking Assistant robot chef",
    },
  ];

  return (
    <section
      id="features"
      className={`scroll-mt-24 sm:scroll-mt-28 relative w-full py-20 sm:py-24 px-4 sm:px-6 lg:px-12 select-none transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17]" : "bg-[#FAF7F2]"
      }`}
    >
      {/* Background Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute top-[30%] left-[5%] w-[450px] h-[450px] rounded-full blur-[140px] transition-colors duration-500 ${
            isDark ? "bg-[#FF8A24]/8" : "bg-[#FF8A24]/6"
          }`}
        />
        <div
          className={`absolute bottom-[20%] right-[5%] w-[500px] h-[500px] rounded-full blur-[150px] transition-colors duration-500 ${
            isDark ? "bg-[#FFAD45]/8" : "bg-[#FFAD45]/6"
          }`}
        />
      </div>

      <div className="relative z-10 max-w-[1380px] mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF8A24]/10 border border-[#FF8A24]/30 mb-3"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FF8A24]" />
            <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-[#FFAD45]">
              POWERFUL FEATURES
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
            Everything You Need for a <span className="text-[#FF8A24]">Smarter Kitchen</span>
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
            Powerful AI tools to help you cook, plan, and eat better — all in one place.
          </motion.p>
        </div>

        {/* 6 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              whileHover={{ y: -6, scale: 1.015 }}
              className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 group cursor-pointer border ${
                isDark
                  ? "bg-[#151A23] border-white/[0.08] hover:border-[#FF8A24]/40 hover:bg-[#181E29] hover:shadow-[0_20px_40px_rgba(255,138,36,0.12)] shadow-lg"
                  : "bg-white border-stone-200 hover:border-[#FF8A24]/50 hover:bg-white hover:shadow-[0_20px_40px_rgba(40,30,20,0.08)] shadow-sm"
              }`}
            >
              <Link to={feature.link} className="flex flex-col h-full justify-between">
                
                {/* Illustration Frame */}
                <div
                  className={`w-full h-[150px] sm:h-[160px] rounded-2xl border flex items-center justify-center p-3 mb-5 overflow-hidden group-hover:border-[#FF8A24]/30 transition-all duration-300 ${
                    isDark
                      ? "bg-[#0B0F17]/60 border-white/[0.05]"
                      : "bg-[#FFF9F2] border-[#F0E4D3]"
                  }`}
                >
                  <motion.img
                    src={feature.image}
                    alt={feature.alt}
                    whileHover={{ scale: 1.08 }}
                    transition={{ duration: 0.3 }}
                    className="max-h-[130px] sm:max-h-[140px] w-auto max-w-[90%] object-contain filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
                    loading="lazy"
                  />
                </div>

                {/* Content */}
                <div>
                  <h3
                    className={`text-lg sm:text-xl font-bold font-heading group-hover:text-[#FF8A24] transition-colors mb-2 ${
                      isDark ? "text-[#F8F7F4]" : "text-stone-900"
                    }`}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed mb-5 ${
                      isDark ? "text-[#A7A9B1]" : "text-stone-600"
                    }`}
                  >
                    {feature.description}
                  </p>
                </div>

                {/* Learn More Link */}
                <div
                  className={`inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#FF8A24] group-hover:text-[#FFAD45] transition-colors pt-2 border-t ${
                    isDark ? "border-white/[0.05]" : "border-stone-100"
                  }`}
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Link to Full Feature Suite */}
        <div className="mt-12 sm:mt-14 flex justify-center">
          <Link
            to="/features"
            className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer border shadow-sm hover:shadow-md hover:scale-[1.02] ${
              isDark
                ? "bg-white/[0.06] hover:bg-white/[0.12] text-white border-white/10 hover:border-[#FF8A24]/50"
                : "bg-white hover:bg-stone-50 text-stone-900 border-stone-200 hover:border-[#FF8A24]/60"
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#FF8A24]" />
            <span>Explore Full CookVerse Feature Suite & Roadmap</span>
            <ArrowRight className="w-4 h-4 text-[#FF8A24]" />
          </Link>
        </div>

      </div>
    </section>
  );
}
