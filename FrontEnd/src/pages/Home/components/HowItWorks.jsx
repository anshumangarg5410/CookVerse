export default function HowItWorks() {
  const steps = [
    {
      num: "Step 01",
      title: "Add Your Ingredients",
      desc: "Scan your fridge or type what you have. CookVerse learns your pantry in real time.",
      icon: "fa-cart-plus",
      color: "text-accent",
    },
    {
      num: "Step 02",
      title: "Generate a Recipe",
      desc: "Our AI crafts personalized recipes based on your ingredients, diet, and preferences.",
      icon: "fa-wand-magic-sparkles",
      color: "text-fresh",
    },
    {
      num: "Step 03",
      title: "Cook With Guidance",
      desc: "Follow live instructions with timers, tips, and adaptive video support.",
      icon: "fa-fire-burner",
      color: "text-coral",
    },
    {
      num: "Step 04",
      title: "Enjoy & Track",
      desc: "Savor your creation while CookVerse logs nutrition and suggests next steps.",
      icon: "fa-utensils",
      color: "text-blue-400",
    },
  ];

  return (
    <section className="py-24 md:py-32 bg-forest border-y border-sage">
      <div className="container mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto mb-16 md:mb-20">
          <span className="text-accent uppercase tracking-widest text-xs font-bold">
            How It Works
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 text-ink">
            From pantry to plate in minutes.
          </h2>
        </div>

        <div className="relative max-w-4xl mx-auto space-y-12 before:content-[''] before:absolute before:left-7 before:top-0 before:bottom-0 before:w-px before:bg-sage">
          {steps.map((step, idx) => (
            <div key={idx} className="relative pl-20 group">
              <div
                className={`absolute left-0 top-0 w-14 h-14 bg-muted border border-sage rounded-2xl flex items-center justify-center ${step.color} text-xl z-10 shadow-lg group-hover:scale-110 transition-transform`}
              >
                <i className={`fa-solid ${step.icon}`}></i>
              </div>
              <span className="text-xs font-bold text-ink/40 uppercase tracking-widest">
                {step.num}
              </span>
              <h3 className="text-2xl font-bold mt-1 mb-2 text-ink">
                {step.title}
              </h3>
              <p className="text-ink/60 text-base md:text-lg max-w-xl">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
