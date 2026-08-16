import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";

export default function PopularRecipes() {
  const { isAuthenticated } = useAuth();

  const recipes = [
    {
      title: "Green Goddess Pasta",
      details: "15 MIN • VEGAN • HIGH PROTEIN",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_9e39fb4482_745fcb42cb3ae571.png",
      tag: "FEATURED",
    },
    {
      title: "Fig & Arugula Artisanal Pizza",
      details: "25 MIN • GLUTEN-FREE OPTION",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_250e560583_588b41821f6b4e42.png",
      tag: "POPULAR",
    },
    {
      title: "Citrus Berry Superfood Salad",
      details: "10 MIN • LOW CALORIE • ANTIOXIDANT",
      image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_5e7e5f8159_7f562bc37dee091b.png",
      tag: "QUICK & EASY",
    },
  ];

  return (
    <section id="recipes" className="py-24 md:py-36 bg-charcoal relative">
      <div className="container mx-auto px-6 md:px-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-16 gap-6">
          <div>
            <div className="hud-text text-fresh mb-3 font-black tracking-[0.3em]">
              COMMUNITY FAVORITES
            </div>
            <h2 className="text-4xl sm:text-6xl font-black text-white tracking-tighter unbounded">
              Popular <span className="vibrant-gradient-text uppercase">Recipes.</span>
            </h2>
          </div>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={(e) => e.preventDefault()}
              className="hud-text font-bold text-accent hover:text-white flex items-center gap-2 transition-colors text-sm cursor-default"
            >
              EXPLORE ALL RECIPES <ArrowUpRight size={18} />
            </button>
          ) : (
            <Link
              to="/auth"
              className="hud-text font-bold text-accent hover:text-white flex items-center gap-2 transition-colors text-sm cursor-pointer"
            >
              EXPLORE ALL RECIPES <ArrowUpRight size={18} />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {recipes.map((item, idx) => (
            <div
              key={idx}
              className="glass-morphism p-5 rounded-[2.5rem] border border-white/10 hover:border-accent/40 transition-all group overflow-hidden flex flex-col justify-between"
            >
              <div className="relative overflow-hidden rounded-[2rem] mb-6">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 bg-accent/90 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full backdrop-blur-md">
                  {item.tag}
                </span>
              </div>
              <div>
                <div className="text-[10px] font-mono text-white/50 mb-2 font-bold tracking-wider">
                  {item.details}
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-accent transition-colors font-ogg">
                  {item.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
