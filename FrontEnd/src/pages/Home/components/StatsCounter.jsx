export default function StatsCounter() {
  const stats = [
    {
      label: "UNIQUE RECIPES",
      value: "50,000+",
      colorText: "text-accent",
      bgColor: "bg-accent",
    },
    {
      label: "MEALS PLANNED",
      value: "120,000+",
      colorText: "text-fresh",
      bgColor: "bg-fresh",
    },
    {
      label: "HEALTHY CHOICES",
      value: "98%",
      colorText: "text-vivid",
      bgColor: "bg-vivid",
    },
    {
      label: "ACTIVE CHEFS",
      value: "20,000+",
      colorText: "text-cyan",
      bgColor: "bg-cyan",
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-charcoal relative">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="glass-morphism p-6 md:p-8 rounded-3xl border border-white/10 group hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div>
                <div className={`text-[10px] md:text-xs font-mono font-bold tracking-widest ${stat.colorText} mb-3 uppercase`}>
                  {stat.label}
                </div>
                <div className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight unbounded">
                  {stat.value}
                </div>
              </div>
              <div className="w-full h-1.5 bg-white/10 mt-6 overflow-hidden rounded-full">
                <div className={`w-full h-full ${stat.bgColor} rounded-full`}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
