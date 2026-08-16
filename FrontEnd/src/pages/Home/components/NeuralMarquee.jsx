export default function NeuralMarquee() {
  const items = [
    { text: "🍳 AI RECIPE GENERATOR", color: "text-accent" },
    { text: "🥗 SMART DIET PLANNER", color: "text-vivid" },
    { text: "🔍 FOOD INGREDIENT SCANNER", color: "text-fresh" },
    { text: "⏱️ LIVE COOKING ASSISTANT", color: "text-cyan" },
    { text: "🧪 RECIPE EXPERIMENT LAB", color: "text-white" },
  ];

  return (
    <div id="feed" className="py-8 md:py-12 bg-white/[0.02] border-y border-white/10 overflow-hidden">
      <div className="flex whitespace-nowrap animate-marquee">
        <div className="flex items-center space-x-16 md:space-x-28 px-8 md:px-16 font-mono font-bold text-sm md:text-base">
          {items.map((item, idx) => (
            <span key={idx} className="flex items-center space-x-16 md:space-x-28">
              <span className={item.color}>{item.text}</span>
              <span className="text-white/20">✦</span>
            </span>
          ))}
        </div>
        <div className="flex items-center space-x-16 md:space-x-28 px-8 md:px-16 font-mono font-bold text-sm md:text-base">
          {items.map((item, idx) => (
            <span key={`dup-${idx}`} className="flex items-center space-x-16 md:space-x-28">
              <span className={item.color}>{item.text}</span>
              <span className="text-white/20">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
