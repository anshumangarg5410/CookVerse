import React from "react";
import { Flame, ArrowRight, Clock, BarChart2, Star } from "lucide-react";
import { RECIPES, STATS } from "../../../constants/landingData";

export default function PopularRecipes() {
  return (
    <section className="max-w-[1600px] mx-auto px-6 md:px-12 py-10">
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
        {RECIPES.map(({ title, time, difficulty, rating, art, emoji }) => (
          <div
            key={title}
            className="group rounded-2xl overflow-hidden border border-white/10 bg-white/[0.03] hover:border-white/20 transition-all cursor-pointer"
          >
            <div
              className={`h-36 bg-gradient-to-br ${art} flex items-center justify-center text-5xl group-hover:scale-105 transition-transform duration-300`}
            >
              {emoji}
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-sm mb-2">{title}</h3>
              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                <span className="flex items-center gap-1">
                  <Clock size={11} /> {time}
                </span>
                <span className="flex items-center gap-1">
                  <BarChart2 size={11} /> {difficulty}
                </span>
                <span className="flex items-center gap-1 text-amber-400">
                  <Star size={11} className="fill-amber-400" /> {rating}
                </span>
              </div>
            </div>
          </div>
        ))}

        {/* Stats block */}
        <div className="grid grid-cols-2 gap-3 lg:w-52">
          {STATS.map(({ icon: Icon, value, label, color }) => (
            <div
              key={label}
              className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-1.5"
            >
              <Icon size={18} className={color} />
              <p className="text-lg font-bold">{value}</p>
              <p className="text-[10px] text-neutral-500 leading-tight">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
