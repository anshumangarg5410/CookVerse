import { Link } from "react-router-dom";
import { ArrowRight, Clock } from "lucide-react";
import { FEATURED_POST } from "../../../constants/blogData";

export default function FeaturedPost() {
  return (
    <section className="relative pb-16">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="group relative rounded-3xl overflow-hidden border border-white/10 bg-white/[0.03] backdrop-blur-md hover:border-amber-500/30 transition-all duration-500">
          <div className="grid md:grid-cols-2 gap-6 md:gap-8 items-center p-6 md:p-10">
            <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden bg-neutral-900">
              <img
                src={FEATURED_POST.image}
                alt={FEATURED_POST.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                Spotlight Article
              </div>
            </div>

            <div className="flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 text-xs text-neutral-400 mb-3">
                  <span className="text-amber-400 font-semibold uppercase tracking-wider">
                    {FEATURED_POST.category}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock size={12} className="text-neutral-500" />
                    {FEATURED_POST.readTime}
                  </span>
                  <span>•</span>
                  <span>{FEATURED_POST.date}</span>
                </div>

                <h2 className="text-2xl md:text-3xl font-black text-white leading-tight group-hover:text-amber-300 transition-colors">
                  {FEATURED_POST.title}
                </h2>

                <p className="mt-4 text-sm text-neutral-400 leading-relaxed">
                  {FEATURED_POST.excerpt}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between pt-6 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <img
                    src={FEATURED_POST.author.avatar}
                    alt={FEATURED_POST.author.name}
                    className="w-10 h-10 rounded-full object-cover border border-white/20"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {FEATURED_POST.author.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {FEATURED_POST.author.role}
                    </p>
                  </div>
                </div>

                <Link
                  to="/under-development"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-xs font-bold text-white transition-transform hover:scale-105 shadow-md shadow-orange-950/30"
                >
                  Read Article
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
