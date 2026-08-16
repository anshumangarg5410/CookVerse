export default function VisionSection() {
  return (
    <section id="vision" className="py-24 md:py-32 px-6 border-y border-line bg-bg-surface/90 relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <div className="relative">
            <div className="absolute -top-12 -left-12 w-48 h-48 bg-accent/20 rounded-full blur-3xl"></div>
            <div className="rounded-3xl overflow-hidden border border-line shadow-2xl relative z-10">
              <img
                className="w-full h-[450px] sm:h-[600px] object-cover"
                src="https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_9d69a35d5a_1d0438a1838bfda2.png"
                alt="Chef's hands placing edible flower with extreme precision"
              />
            </div>
          </div>
          <div className="space-y-8 text-left">
            <h2 className="font-ogg text-4xl sm:text-6xl md:text-7xl font-bold text-white">
              Beyond the Recipe.
            </h2>
            <p className="text-neutral-200 text-base md:text-lg font-medium leading-relaxed">
              Traditional cookbooks are static artifacts of the past. At CookVerse, we've decoded the fundamental language of flavor compounds to create a dynamic, reactive ecosystem that understands your biology.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
              <div className="p-4 rounded-2xl bg-bg-elevated/60 border border-line">
                <h3 className="font-mono text-accent text-xs uppercase tracking-widest font-extrabold mb-2">Precision</h3>
                <p className="text-sm text-neutral-200 font-medium">0.1mg accuracy in nutrient tracking and flavor balancing.</p>
              </div>
              <div className="p-4 rounded-2xl bg-bg-elevated/60 border border-line">
                <h3 className="font-mono text-accent text-xs uppercase tracking-widest font-extrabold mb-2">Neural</h3>
                <p className="text-sm text-neutral-200 font-medium">Deep learning models trained on 100+ years of culinary data.</p>
              </div>
              <div className="p-4 rounded-2xl bg-bg-elevated/60 border border-line">
                <h3 className="font-mono text-accent text-xs uppercase tracking-widest font-extrabold mb-2">Sustainable</h3>
                <p className="text-sm text-neutral-200 font-medium">Zero-waste algorithms that optimize every scrap in your pantry.</p>
              </div>
              <div className="p-4 rounded-2xl bg-bg-elevated/60 border border-line">
                <h3 className="font-mono text-accent text-xs uppercase tracking-widest font-extrabold mb-2">Adaptive</h3>
                <p className="text-sm text-neutral-200 font-medium">Real-time adjustments based on your active biometric feedback.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
