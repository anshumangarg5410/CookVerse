import { Link } from "react-router-dom";
import { Clock, ArrowRight, Bookmark } from "lucide-react";

export default function BlogGrid({ posts }) {
  if (posts.length === 0) {
    return (
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-16 text-center">
        <p className="text-lg text-neutral-400">
          No articles found matching your filter criteria.
        </p>
      </div>
    );
  }

  return (
    <section className="relative py-12">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <h2 className="text-2xl font-bold text-white mb-8">Latest Articles</h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <div
              key={post.id}
              className="group rounded-3xl overflow-hidden border border-white/10 bg-white/[0.03] backdrop-blur-md hover:border-amber-500/30 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-neutral-900">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a09] via-transparent to-transparent opacity-80" />
                  <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-[10px] font-semibold text-amber-400 uppercase tracking-wider">
                    {post.category}
                  </div>
                  <button className="absolute top-3 right-3 p-2 rounded-full bg-black/60 border border-white/10 text-neutral-300 hover:text-amber-400 transition">
                    <Bookmark size={14} />
                  </button>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-neutral-400 mb-3">
                    <span className="flex items-center gap-1">
                      <Clock size={11} className="text-amber-400" />
                      {post.readTime}
                    </span>
                    <span>•</span>
                    <span>{post.date}</span>
                  </div>

                  <h3 className="text-lg font-bold text-white leading-snug group-hover:text-amber-300 transition-colors line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="mt-3 text-xs text-neutral-400 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 flex items-center justify-between border-t border-white/10">
                <div className="flex items-center gap-2.5">
                  <img
                    src={post.author.avatar}
                    alt={post.author.name}
                    className="w-7 h-7 rounded-full object-cover border border-white/20"
                  />
                  <span className="text-xs text-neutral-300 font-medium">
                    {post.author.name}
                  </span>
                </div>

                <Link
                  to="/under-development"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
                >
                  Read <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
