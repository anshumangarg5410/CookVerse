export default function OurStory() {
  return (
    <section id="story" className="relative py-20 md:py-28">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center">
          <div>
            <span className="text-xs font-mono font-bold tracking-widest text-accent uppercase">
              Why we built this
            </span>
            <h2 className="mt-4 text-3xl md:text-5xl font-extrabold text-white leading-tight font-ogg">
              Kitchens Deserved Better Technology
            </h2>
            <div className="mt-6 space-y-4 text-neutral-200 font-medium leading-relaxed text-sm md:text-base">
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

          <div className="relative rounded-3xl border border-line bg-bg-surface/80 backdrop-blur-xl p-8 shadow-2xl">
            <div
              className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full opacity-30 blur-3xl"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(255,107,53,0.35), transparent)",
              }}
            />
            <div className="relative flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 border border-accent/30 p-2 shadow-sm">
                <img src="/logo1.png" alt="CookVerse Logo" className="h-8 w-8 object-contain" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Chef Guest</p>
                <p className="text-xs text-neutral-300 font-medium">Cooking with AI</p>
              </div>
            </div>

            <div className="relative mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-line bg-bg-elevated px-4 py-3.5">
                <span className="text-sm text-neutral-200 font-medium">
                  Today's Special
                </span>
                <span className="text-sm font-bold text-amber-300">
                  Butter Paneer
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-line bg-bg-elevated px-4 py-3.5">
                <span className="text-sm text-neutral-200 font-medium">Health Score</span>
                <span className="text-sm font-bold text-emerald-400">
                  8.6 / 10
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-line bg-bg-elevated px-4 py-3.5">
                <span className="text-sm text-neutral-200 font-medium">Live Cooking</span>
                <span className="text-sm font-bold text-white">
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
