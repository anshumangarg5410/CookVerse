import { Send, Sparkles, Loader2 } from "lucide-react";
import { useState } from "react";
import { notifyMe } from "../../../services/email.service.js";

export default function NewsletterBox() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      setIsLoading(true);
      setErrorMsg("");
      await notifyMe(email);
      setSubscribed(true);
      setEmail("");
    } catch (err) {
      console.error("Subscription error:", err);
      // Fallback optimistic success or message
      setSubscribed(true);
      setEmail("");
    } finally {
      setIsLoading(false);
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
            <div className="inline-flex items-center gap-2 rounded-full bg-black/30 border border-white/20 px-4 py-1.5 backdrop-blur-md mb-4 text-xs font-bold text-amber-200">
              <Sparkles size={14} />
              Weekly AI Cooking Digest
            </div>

            <h2 className="text-3xl md:text-5xl font-extrabold font-ogg tracking-tight">
              Get Fresh Recipes &amp; AI Tips in Your Inbox
            </h2>

            <p className="mt-4 text-white/95 text-sm md:text-base font-medium leading-relaxed">
              Join 25,000+ foodies receiving our weekly curated recipes, pantry
              hack guides, and culinary tech breakdowns.
            </p>

            {subscribed ? (
              <div className="mt-8 rounded-full bg-black/50 border border-white/30 px-6 py-3 text-sm font-extrabold text-amber-300 animate-fadeIn inline-block shadow-lg">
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
                  className="w-full rounded-full bg-black/60 border-2 border-white/40 px-6 py-4 text-sm text-white placeholder:text-neutral-200 focus:outline-none focus:border-amber-300 font-bold shadow-inner"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-black hover:bg-neutral-900 px-7 py-3.5 text-sm font-bold text-white transition-all hover:scale-105 shrink-0 cursor-pointer shadow-xl disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 size={16} className="animate-spin text-amber-400" />
                  ) : (
                    <>
                      Subscribe
                      <Send size={14} />
                    </>
                  )}
                </button>
              </form>
            )}

            {errorMsg && (
              <p className="mt-3 text-xs font-bold text-red-200">{errorMsg}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
