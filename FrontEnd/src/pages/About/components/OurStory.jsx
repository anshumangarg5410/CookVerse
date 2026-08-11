export default function OurStory() {
  return (
    <section className="relative py-24 md:py-32">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div>
            <span className="text-xs font-semibold tracking-wide text-amber-400 uppercase">
              Why we built this
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-bold text-white leading-tight">
              Kitchens deserved better technology
            </h2>
            <div className="mt-6 space-y-4 text-neutral-400 leading-relaxed">
              <p>
                Most recipe apps assume you already have everything you need,
                follow a script exactly, and never get confused mid-step. Real
                kitchens don't work that way — ingredients run out,
                substitutions happen, and questions come up while your hands are
                covered in flour.
              </p>
              <p>
                CookVerse was built by people who wanted an AI companion that
                actually understands what's in the pantry, adapts guidance in
                real time, and cares as much about your health goals as it does
                about flavor.
              </p>
              <p>
                What started as a simple recipe generator grew into a full
                culinary companion — one that scans, plans, teaches, and learns
                your taste the more you cook with it.
              </p>
            </div>
          </div>

          <div className="relative rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-8">
            <div
              className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full opacity-30 blur-3xl"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(249,115,22,0.35), transparent)",
              }}
            />
            <div className="relative flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-500/20 to-amber-500/20 border border-amber-500/30 p-1">
                <img src="/logo1.png" alt="CookVerse Logo" className="h-7 w-7 object-contain" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Chef Guest</p>
                <p className="text-xs text-neutral-400">Cooking with AI</p>
              </div>
            </div>

            <div className="relative mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
                <span className="text-sm text-neutral-300">
                  Today's Special
                </span>
                <span className="text-sm font-semibold text-amber-400">
                  Butter Paneer
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
                <span className="text-sm text-neutral-300">Health Score</span>
                <span className="text-sm font-semibold text-emerald-400">
                  8.6 / 10
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
                <span className="text-sm text-neutral-300">Live Cooking</span>
                <span className="text-sm font-semibold text-white">
                  08:20 min left
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
