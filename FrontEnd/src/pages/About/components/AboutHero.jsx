export default function AboutHero() {
  return (
    <header className="relative pt-40 pb-24 md:pt-48 md:pb-32 px-6 flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 grid-pattern opacity-25"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-accent/10 rounded-full blur-[140px]"></div>
      </div>

      <div className="relative z-10 text-center max-w-5xl mx-auto">
        <span className="inline-flex items-center space-x-3 bg-accent/10 border border-accent/30 px-5 py-2 rounded-full text-xs font-mono tracking-[0.3em] uppercase mb-8 text-amber-300 backdrop-blur-md shadow-sm">
          <span>The Manifesto v1.0</span>
        </span>
        <h1 className="font-ogg text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-light leading-none tracking-tight mb-10 text-white">
          REDEFINING THE<br />
          <span className="text-outline italic">HUMAN-FOOD</span> INTERFACE.
        </h1>
        <p className="text-neutral-200 text-lg md:text-2xl font-medium max-w-3xl mx-auto leading-relaxed">
          We believe that cooking shouldn't be a chore, but a precision-engineered sensory evolution. CookVerse is where molecular biology meets neural intelligence.
        </p>
      </div>
    </header>
  );
}
