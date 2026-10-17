import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";

export default function HowCookVerseWorks() {
  const steps = [
    {
      number: "01",
      title: "Add Ingredients",
      description: "Tell us what you have at home.",
      image: "/assets/cookverse/landing/food/salad_bowl_fresh.png",
      alt: "Add Ingredients fresh produce",
    },
    {
      number: "02",
      title: "Get AI Recipes",
      description: "Receive personalized recipe ideas in seconds.",
      image: "/assets/cookverse/landing/robots/robot_chef_laptop.png",
      alt: "AI Chef generating recipe ideas",
    },
    {
      number: "03",
      title: "Cook with Guidance",
      description: "Follow step-by-step cooking instructions.",
      image: "/assets/cookverse/landing/food/cooking_prep_board.png",
      alt: "Cooking prep and step-by-step guidance",
    },
    {
      number: "04",
      title: "Enjoy Great Food",
      description: "Enjoy delicious meals.",
      image: "/assets/cookverse/landing/food/creamy_tomato_pasta.png",
      alt: "Enjoy delicious home cooked meal",
    },
  ];

  return (
    <section
      id="how-it-works"
      className="relative w-full bg-[#10141C] py-20 sm:py-24 px-4 sm:px-6 lg:px-12 overflow-hidden select-none"
    >
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-[#FF8A24]/10 blur-[140px] rounded-full" />
        <div className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] bg-[#FFAD45]/8 blur-[120px] rounded-full" />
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
              SIMPLE STEPS, DELICIOUS RESULTS
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading tracking-tight text-[#F8F7F4]"
          >
            How CookVerse <span className="text-[#FF8A24]">Works</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="text-sm sm:text-base text-[#A7A9B1] mt-3"
          >
            From ingredients to a delicious meal — in just a few clicks.
          </motion.p>
        </div>

        {/* Desktop Connecting Line behind steps */}
        <div className="relative">
          <div className="hidden lg:block absolute top-[90px] left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-transparent via-[#FF8A24]/40 to-transparent pointer-events-none z-0" />

          {/* 4 Steps Grid (Horizontal on Desktop, Clean Vertical Timeline on Mobile) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 relative z-10">
            {steps.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.12 }}
                className="flex flex-col items-center text-center group"
              >
                {/* Illustration Container */}
                <div className="relative w-full h-[190px] sm:h-[210px] flex items-center justify-center mb-6">
                  {/* Soft circular aura */}
                  <div className="absolute inset-x-8 inset-y-4 rounded-full bg-gradient-to-b from-[#FF8A24]/15 to-transparent blur-[25px] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <motion.img
                    src={step.image}
                    alt={step.alt}
                    whileHover={{ scale: 1.05, y: -4 }}
                    transition={{ duration: 0.3 }}
                    className="max-h-[170px] sm:max-h-[190px] w-auto max-w-[90%] object-contain filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.6)]"
                    loading="lazy"
                  />

                  {/* Connector Arrow for Desktop between columns */}
                  {idx < steps.length - 1 && (
                    <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#151A23] border border-[#FF8A24]/40 items-center justify-center text-[#FF8A24] z-20 shadow-md">
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  )}
                </div>

                {/* Numbered Marker Badge */}
                <div className="w-9 h-9 rounded-full bg-[#151A23] border border-[#FF8A24]/50 flex items-center justify-center text-xs font-mono font-bold text-[#FFAD45] mb-3 shadow-[0_0_15px_rgba(255,138,36,0.25)] group-hover:scale-110 group-hover:bg-[#FF8A24] group-hover:text-black transition-all duration-300">
                  {step.number}
                </div>

                {/* Step Title */}
                <h3 className="text-base sm:text-lg font-bold font-heading text-[#F8F7F4] group-hover:text-[#FF8A24] transition-colors mb-1.5">
                  {step.title}
                </h3>

                {/* Step Description */}
                <p className="text-xs sm:text-sm text-[#A7A9B1] max-w-[220px] leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
