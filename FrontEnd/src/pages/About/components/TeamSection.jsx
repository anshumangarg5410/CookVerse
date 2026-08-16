const teamMembers = [
  {
    name: "Elena Vance",
    role: "Chief Culinary Officer",
    desc: "Former executive chef at Zenith, specializing in molecular gastronomy and algorithmic plating.",
    image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_303192187e_215ad68459a706ce.png",
  },
  {
    name: "Julian Thorne",
    role: "Head of Neural Core",
    desc: "Pioneer in flavor-compound mapping and transformer-based recipe generation models.",
    image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_bd0c9dc0be_18ac0121947483d4.png",
  },
  {
    name: "Sloane Reyes",
    role: "Director of Experience",
    desc: "Architecting the physical and digital touchpoints that define the future of the home kitchen.",
    image: "https://storage.googleapis.com/uxpilot-auth.appspot.com/gen_601fe36e85_4cde3bdda76b063c.png",
  },
];

export default function TeamSection() {
  return (
    <section id="team" className="py-24 md:py-32 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 md:mb-24 gap-8">
        <div>
          <h2 className="font-ogg text-5xl sm:text-7xl md:text-8xl font-bold text-white leading-tight">
            The Culinary<br />Architects
          </h2>
          <div className="h-1 w-32 bg-accent mt-6 rounded-full"></div>
        </div>
        <p className="text-neutral-200 max-w-sm text-left md:text-right font-medium text-base">
          A multidisciplinary collective of Michelin-starred chefs, data scientists, and hardware engineers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
        {teamMembers.map((member) => (
          <div key={member.name} className="group text-left">
            <div className="aspect-[3/4] rounded-3xl overflow-hidden mb-6 border border-line relative bg-bg-surface shadow-2xl">
              <img
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                src={member.image}
                alt={member.name}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg-page via-transparent to-transparent opacity-70"></div>
            </div>
            <h3 className="font-ogg text-2xl sm:text-3xl mb-1 text-white font-bold">{member.name}</h3>
            <p className="font-mono text-accent text-xs font-bold uppercase tracking-widest mb-3">
              {member.role}
            </p>
            <p className="text-neutral-200 text-sm font-medium leading-relaxed">
              {member.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
