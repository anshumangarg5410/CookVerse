import React from "react";
import { Heart, Quote, Star } from "lucide-react";
import { TESTIMONIALS } from "../../../constants/landingData";

/**
 * User testimonials section component.
 */
export default function Testimonials() {
  const starIndexes = [0, 1, 2, 3, 4];

  return (
    <section className="max-w-[1600px] mx-auto px-6 md:px-12 py-20">
      <div className="text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-extrabold flex items-center justify-center gap-2">
          Loved by Home Cooks
          <Heart size={26} className="text-rose-500 fill-rose-500" />
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {TESTIMONIALS.map(function (item) {
          const quoteText = item.quote;
          const authorName = item.name;
          const authorRole = item.role;
          const avatarBgColor = item.color;
          const initialLetter = authorName.charAt(0);

          return (
            <div
              key={authorName}
              className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all"
            >
              <Quote size={22} className="text-amber-500/40 mb-3" />
              <p className="text-[15px] text-neutral-200 leading-relaxed mb-5">
                "{quoteText}"
              </p>

              <div className="flex items-center gap-0.5 mb-4">
                {starIndexes.map(function (starIndex) {
                  return (
                    <Star
                      key={starIndex}
                      size={13}
                      className="fill-amber-400 text-amber-400"
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
                  style={{ backgroundColor: avatarBgColor }}
                >
                  {initialLetter}
                </div>
                <div>
                  <p className="text-sm font-semibold">{authorName}</p>
                  <p className="text-xs text-neutral-500">{authorRole}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

