import { Heart, Star, Utensils } from "lucide-react";
import { TESTIMONIALS } from "../../../constants/landingData";

export default function Testimonials() {
  const starIndexes = [0, 1, 2, 3, 4];

  return (
    <section id="about" className="max-w-[1600px] mx-auto px-6 md:px-12 py-20">
      <div className="text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight flex items-center justify-center gap-2 text-white">
          Loved by Home Cooks
          <Heart size={26} className="text-rose-500 fill-rose-500" />
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {TESTIMONIALS.map((item) => (
          <div
            key={item.name}
            className="group relative bg-white/[0.03] border border-white/10 rounded-3xl p-6 backdrop-blur-md hover:border-amber-500/30 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                  <Utensils size={12} className="text-amber-400" />
                  <span className="text-[11px] font-semibold text-neutral-300">
                    {item.dish}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  {starIndexes.map((starIndex) => (
                    <Star
                      key={starIndex}
                      size={12}
                      className="fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
              </div>

              <p className="text-sm text-neutral-200 leading-relaxed mb-6 italic">
                "{item.quote}"
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-md"
                  style={{ backgroundColor: item.color }}
                >
                  {item.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {item.name}
                  </p>
                  <p className="text-xs text-neutral-400">{item.role}</p>
                </div>
              </div>

              {item.dishImage && (
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/15 shrink-0 shadow-lg">
                  <img
                    src={item.dishImage}
                    alt={item.dish}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
