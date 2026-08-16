export default function LabStats() {
  return (
    <section className="py-24 bg-bg-surface/90 border-y border-line relative overflow-hidden">
      <div className="absolute inset-0 grid-pattern opacity-15 pointer-events-none"></div>
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 text-center">
          <div className="space-y-3">
            <p className="font-mono text-accent text-xs uppercase tracking-[0.3em] font-extrabold">Ingredients Mapped</p>
            <p className="font-ogg text-5xl sm:text-7xl md:text-8xl font-bold text-white">10M+</p>
          </div>
          <div className="space-y-3">
            <p className="font-mono text-accent text-xs uppercase tracking-[0.3em] font-extrabold">Neural Nodes</p>
            <p className="font-ogg text-5xl sm:text-7xl md:text-8xl font-bold text-white">42.5k</p>
          </div>
          <div className="space-y-3">
            <p className="font-mono text-accent text-xs uppercase tracking-[0.3em] font-extrabold">Lab Prototypes</p>
            <p className="font-ogg text-5xl sm:text-7xl md:text-8xl font-bold text-white">850</p>
          </div>
          <div className="space-y-3">
            <p className="font-mono text-accent text-xs uppercase tracking-[0.3em] font-extrabold">Carbon Saved</p>
            <p className="font-ogg text-5xl sm:text-7xl md:text-8xl font-bold text-white">1.2k t</p>
          </div>
        </div>
      </div>
    </section>
  );
}
