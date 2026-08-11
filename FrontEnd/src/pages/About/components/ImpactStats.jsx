const stats = [
  { value: "50K+", label: "Recipes Created" },
  { value: "120K+", label: "Meals Cooked" },
  { value: "98%", label: "User Satisfaction" },
  { value: "25K+", label: "Active Foodies" },
];

export default function ImpactStats() {
  return (
    <section className="relative">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-6 md:p-10">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="mt-1 text-xs md:text-sm text-neutral-400">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
