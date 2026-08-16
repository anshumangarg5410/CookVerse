const stats = [
  { value: "50K+", label: "Recipes Created" },
  { value: "120K+", label: "Meals Cooked" },
  { value: "98%", label: "User Satisfaction" },
  { value: "25K+", label: "Active Foodies" },
];

export default function ImpactStats() {
  return (
    <section className="relative py-6">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 rounded-3xl border border-line bg-bg-surface/80 backdrop-blur-xl p-6 md:p-10 shadow-xl">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl md:text-5xl font-extrabold bg-gradient-to-r from-orange-500 via-amber-400 to-orange-400 bg-clip-text text-transparent font-ogg">
                {stat.value}
              </div>
              <div className="mt-2 text-xs md:text-sm font-bold text-neutral-200 uppercase font-mono tracking-wider">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
