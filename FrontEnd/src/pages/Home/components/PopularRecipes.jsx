import {
  Flame,
  ArrowRight,
  Clock,
  BarChart2,
  Star,
  Flame as CalorieIcon,
} from "lucide-react";
import { RECIPES, STATS } from "../../../constants/landingData";

export default function PopularRecipes() {
  return (
    <section
      id="recipes"
      className="max-w-[1600px] mx-auto px-6 md:px-12 py-10"
    >
      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2 mb-1">
            <Flame size={22} className="text-orange-500 fill-orange-500/30" />
            Popular Recipes
          </h2>
          <p className="text-neutral-500 text-sm">Fresh ideas for every meal</p>
        </div>
        <a
          href="#"
          className="hidden sm:flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300 transition"
        >
          View All <ArrowRight size={14} />
        </a>
      </div>

      <div className="grid lg:grid-cols-[1fr_1fr_1fr_1fr_auto] gap-5">
        {RECIPES.map((recipe) => (
          <div
            key={recipe.title}
            className="group rounded-2xl overflow-hidden border border-white/10 bg-white/[0.03] hover:border-amber-500/30 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-orange-950/20"
          >
            <div className="relative h-44 overflow-hidden bg-neutral-900">
              <img
                src={recipe.image}
                alt={recipe.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-transparent to-transparent opacity-80" />
              <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1 text-[10px] text-amber-400 font-semibold">
                <Star size={11} className="fill-amber-400" />
                <span>{recipe.rating}</span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-sm mb-2 text-white group-hover:text-amber-300 transition-colors">
                {recipe.title}
              </h3>
              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                <span className="flex items-center gap-1">
                  <Clock size={11} className="text-amber-400" /> {recipe.time}
                </span>
                <span className="flex items-center gap-1">
                  <BarChart2 size={11} className="text-neutral-500" />{" "}
                  {recipe.difficulty}
                </span>
                <span className="flex items-center gap-1 text-orange-400 font-medium">
                  <CalorieIcon size={11} /> {recipe.calories}
                </span>
              </div>
            </div>
          </div>
        ))}

        <div className="grid grid-cols-2 gap-3 lg:w-52">
          {STATS.map((statItem) => {
            const IconComponent = statItem.icon;
            return (
              <div
                key={statItem.label}
                className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-1.5 hover:border-white/20 transition-colors"
              >
                <IconComponent size={18} className={statItem.color} />
                <p className="text-lg font-bold text-white">{statItem.value}</p>
                <p className="text-[10px] text-neutral-500 leading-tight">
                  {statItem.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
