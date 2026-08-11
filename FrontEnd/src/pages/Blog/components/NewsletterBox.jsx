import { Send, Sparkles } from "lucide-react";
import { useState } from "react";

export default function NewsletterBox() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <section className="relative py-16">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 p-8 md:p-14 text-center text-white shadow-2xl">
          <div
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, white, transparent 50%)",
            }}
          />

          <div className="relative max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-black/20 px-4 py-1.5 backdrop-blur-md mb-4 text-xs font-semibold text-amber-200">
              <Sparkles size={14} />
              Weekly AI Cooking Digest
            </div>

            <h2 className="text-3xl md:text-4xl font-black">
              Get Fresh Recipes &amp; AI Tips in Your Inbox
            </h2>

            <p className="mt-3 text-white/90 text-sm md:text-base leading-relaxed">
              Join 25,000+ foodies receiving our weekly curated recipes, pantry
              hack guides, and culinary tech breakdowns.
            </p>

            {subscribed ? (
              <div className="mt-8 rounded-full bg-black/40 border border-white/20 px-6 py-3 text-sm font-bold text-amber-300 animate-fadeIn inline-block">
                🎉 You're subscribed! Check your inbox soon.
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto"
              >
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-full bg-black/30 border border-white/20 px-5 py-3 text-sm text-white placeholder-white/60 focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-black px-7 py-3 text-sm font-semibold text-white transition-transform hover:scale-105 shrink-0"
                >
                  Subscribe
                  <Send size={14} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
