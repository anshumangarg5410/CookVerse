import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/**
 * Call-to-action banner component encouraging user sign up.
 */
export default function CtaBanner() {
  return (
    <section className="max-w-[1600px] mx-auto px-6 md:px-12 pb-20">
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 px-8 py-16 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_30%,rgba(0,0,0,0.25),transparent_50%),radial-gradient(circle_at_85%_70%,rgba(0,0,0,0.25),transparent_50%)]" />
        <div className="relative z-10">
          <h2 className="text-2xl sm:text-4xl font-extrabold mb-3">
            Start Your Cooking Journey with CookVerse
          </h2>
          <p className="flex items-center justify-center gap-3 text-orange-50/90 text-sm mb-8">
            <span className="w-8 h-px bg-white/40" />
            Smarter recipes. Healthier choices. Happier you.
            <span className="w-8 h-px bg-white/40" />
          </p>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 bg-black text-white font-semibold px-7 py-3.5 rounded-full hover:bg-neutral-900 transition-all shadow-xl"
          >
            Get Started Free <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}


