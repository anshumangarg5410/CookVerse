import { Star } from "lucide-react";

export default function Testimonials() {
  const testimonials = [
    {
      name: "Sarah Jenkins",
      role: "Home Chef & Food Enthusiast",
      avatar: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_417e24b606_6fa353be5d50efa6.png",
      quote:
        '"CookVerse turned my random fridge leftovers into a Michelin-worthy dinner. The AI ingredient matching is scarily accurate!"',
      rating: 5,
    },
    {
      name: "Marcus Lee",
      role: "Fitness & Nutrition Blogger",
      avatar: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_413682cfea_3b2eddb761530fce.png",
      quote:
        '"The food scanner and macro tracking alone are worth it. I finally understand what I\'m eating without manual calorie logging."',
      rating: 5,
    },
    {
      name: "Elena Rossi",
      role: "Retired Baker & Culinary Mentor",
      avatar: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_5175463a8d_8027d5cf277dc392.png",
      quote:
        '"Even after 40 years of cooking, CookVerse taught me new technique swaps. It\'s like having an AI culinary assistant in your kitchen."',
      rating: 5,
    },
  ];

  return (
    <section className="py-20 md:py-32 bg-charcoal border-y border-white/5 relative overflow-hidden">
      <div className="container mx-auto px-6 md:px-12 mb-14">
        <div className="text-center max-w-2xl mx-auto">
          <div className="hud-text text-accent mb-3 font-bold tracking-widest text-xs">
            TESTIMONIALS
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight unbounded">
            Loved by <span className="vibrant-gradient-text uppercase">Home Chefs.</span>
          </h2>
        </div>
      </div>

      <div className="flex space-x-6 px-6 md:px-12 overflow-x-auto hide-scrollbar pb-6">
        {testimonials.map((item, idx) => (
          <div
            key={idx}
            className="min-w-[300px] sm:min-w-[380px] glass-morphism p-8 rounded-3xl border border-white/10 flex flex-col justify-between shrink-0 hover:border-accent/40 transition-all shadow-xl"
          >
            <div className="flex items-center space-x-4 mb-6">
              <img
                className="w-14 h-14 rounded-full object-cover border-2 border-accent/40"
                src={item.avatar}
                alt={item.name}
              />
              <div>
                <h4 className="font-bold text-white text-lg">{item.name}</h4>
                <p className="text-xs text-white/50">{item.role}</p>
                <div className="flex text-amber-400 gap-1 mt-1">
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
              </div>
            </div>
            <p className="text-white/80 italic text-base leading-relaxed">{item.quote}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
