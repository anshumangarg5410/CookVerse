import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FEATURED_POST } from "../../../constants/blogData";

export default function FeaturedPost() {
  return (
    <section className="px-6 mb-28">
      <div className="max-w-7xl mx-auto">
        <article className="relative group cursor-pointer overflow-hidden rounded-[2.5rem] bg-bg-surface border-2 border-line shadow-2xl hover:border-accent/60 transition-all duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <div className="aspect-[16/10] lg:aspect-auto overflow-hidden bg-neutral-900 relative">
              <img
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                src={FEATURED_POST.image}
                alt={FEATURED_POST.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg-surface via-transparent to-transparent opacity-60 lg:hidden"></div>
            </div>

            <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-between text-left">
              <div>
                <div className="flex items-center space-x-3 mb-6">
                  <span className="font-mono text-amber-300 text-xs font-extrabold tracking-widest uppercase bg-accent/20 border border-accent/40 px-3 py-1 rounded-md">
                    {FEATURED_POST.dispatchNo || "DISPATCH_042"}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-400"></span>
                  <span className="font-mono text-neutral-200 text-xs font-bold">
                    {FEATURED_POST.date}
                  </span>
                </div>

                <h2 className="font-ogg text-3xl sm:text-5xl lg:text-6xl mb-6 leading-tight text-white font-bold group-hover:text-amber-300 transition-colors">
                  {FEATURED_POST.title}
                </h2>

                <p className="text-neutral-200 text-base md:text-lg mb-8 font-medium leading-relaxed">
                  {FEATURED_POST.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-line mt-4">
                <div className="flex items-center space-x-3">
                  <img
                    src={FEATURED_POST.author.avatar}
                    className="w-11 h-11 rounded-full border-2 border-accent p-0.5 object-cover shadow-md"
                    alt={FEATURED_POST.author.name}
                  />
                  <div>
                    <p className="text-xs font-mono font-extrabold text-white uppercase tracking-wider">
                      {FEATURED_POST.author.name}
                    </p>
                    <p className="text-[11px] font-mono text-neutral-300 font-semibold">
                      {FEATURED_POST.author.role}
                    </p>
                  </div>
                </div>

                <Link
                  to="/under-development"
                  className="font-mono text-amber-300 font-extrabold text-xs sm:text-sm tracking-wider uppercase bg-accent/15 border border-accent/40 px-5 py-2.5 rounded-full hover:bg-accent hover:text-white transition-all inline-flex items-center space-x-2 shadow-md"
                >
                  <span>READ_REPORT</span>
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
