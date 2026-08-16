import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export default function BlogGrid({ posts }) {
  const [visibleCount, setVisibleCount] = useState(6);

  if (posts.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 text-center">
        <p className="text-lg text-neutral-200 font-bold font-mono">
          No dispatches found matching your filter criteria.
        </p>
      </div>
    );
  }

  const visiblePosts = posts.slice(0, visibleCount);

  return (
    <section className="px-6 pb-28">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="blog-card rounded-[2rem] p-5 flex flex-col justify-between group hover:-translate-y-2 transition-all duration-300 shadow-2xl border-2 border-line bg-bg-surface hover:border-accent/60"
            >
              <div>
                <div className="aspect-video rounded-[1.5rem] overflow-hidden mb-6 bg-neutral-900 shadow-inner relative">
                  <img
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src={post.image}
                    alt={post.title}
                  />
                  <div className="absolute top-3 left-3 bg-bg-page/90 backdrop-blur-md border border-line px-3 py-1 rounded-full text-[10px] font-mono font-extrabold text-amber-300 uppercase tracking-widest">
                    {post.tag || post.category.toUpperCase().replace(/\s+/g, "_")}
                  </div>
                </div>

                <div className="px-2 flex-1 text-left">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-accent text-[11px] font-extrabold uppercase tracking-widest">
                      {post.category}
                    </span>
                    <span className="font-mono text-neutral-300 text-[11px] font-bold tracking-wider">
                      {post.readTime}
                    </span>
                  </div>

                  <h3 className="font-ogg text-2xl sm:text-3xl font-bold text-white mb-4 leading-tight group-hover:text-amber-300 transition-colors line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="text-neutral-200 text-sm font-medium leading-relaxed line-clamp-3 mb-6">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-2 pb-2 flex items-center justify-between border-t border-line pt-4">
                <span className="text-[11px] font-mono text-neutral-300 font-bold tracking-wider">
                  {post.date}
                </span>

                <Link
                  to="/under-development"
                  className="w-8 h-8 rounded-full bg-accent/15 border border-accent/40 text-amber-300 flex items-center justify-center hover:bg-accent hover:text-white transition-all shadow-md"
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {visibleCount < posts.length && (
          <div className="mt-16 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 3)}
              className="bg-accent/15 border border-accent/40 px-12 py-4 rounded-full text-xs font-mono font-extrabold tracking-widest text-amber-300 hover:bg-accent hover:text-white transition-all cursor-pointer shadow-xl active:scale-95"
            >
              LOAD_MORE_DISPATCHES [++{posts.length - visibleCount}]
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
