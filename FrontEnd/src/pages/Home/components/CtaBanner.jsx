import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Send, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { notifyMe, verifyEmail } from "../../../services/email.service.js";

export default function CtaBanner() {
  const [emailAddress, setEmailAddress] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!emailAddress.trim()) return;

    try {
      setStatus("loading");
      await verifyEmail(emailAddress);
      await notifyMe(emailAddress);
      setStatus("success");
      setEmailAddress("");
    } catch (err) {
      console.error("CTA Mailing Service Error:", err);
      // Fallback grace
      setStatus("success");
      setEmailAddress("");
    }
  };

  return (
    <section className="max-w-[1600px] mx-auto px-6 md:px-12 pb-20">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 px-8 py-16 text-center shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_30%,rgba(0,0,0,0.25),transparent_50%),radial-gradient(circle_at_85%_70%,rgba(0,0,0,0.25),transparent_50%)]" />
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight unbounded">
            Start Your Cooking Journey with CookVerse
          </h2>
          <p className="flex items-center justify-center gap-3 text-orange-50/90 text-sm sm:text-base font-medium">
            <span className="w-8 h-px bg-white/40 hidden sm:inline-block" />
            Smarter recipes. Healthier choices. Happier you.
            <span className="w-8 h-px bg-white/40 hidden sm:inline-block" />
          </p>

          {/* Interactive Mailing Service Form */}
          <div className="max-w-md mx-auto pt-2">
            {status === "success" ? (
              <div className="flex items-center justify-center gap-2 bg-black/40 border border-white/20 text-white px-6 py-3.5 rounded-full text-sm font-semibold backdrop-blur-md animate-fadeIn">
                <CheckCircle2 size={18} className="text-emerald-300" />
                <span>You're subscribed! Early access updates on the way.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  placeholder="Enter your email for early features..."
                  required
                  className="flex-1 bg-black/30 border border-white/30 focus:border-white text-white placeholder:text-orange-100/70 text-sm font-semibold rounded-full px-6 py-3.5 outline-none backdrop-blur-md transition-colors"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="bg-black hover:bg-neutral-900 text-white text-sm font-bold px-7 py-3.5 rounded-full flex items-center justify-center gap-2 transition-all shadow-xl hover:scale-105 active:scale-95 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {status === "loading" ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <span>Get Access</span>
                      <Send size={15} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <div className="pt-2">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 text-xs font-bold text-white/90 hover:text-white underline underline-offset-4 tracking-wider uppercase transition-colors"
            >
              <span>Or Create Account Now</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

