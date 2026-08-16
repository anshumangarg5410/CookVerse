import { useState, useEffect } from "react";
import { Utensils, ArrowUp } from "lucide-react";

export default function CulinaryScrollIndicator() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const currentProgress = (window.scrollY / totalHeight) * 100;
        setScrollProgress(currentProgress);
        setIsVisible(window.scrollY > 200);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="fixed bottom-6 right-6 z-50 group glass-morphism p-3.5 rounded-full border-2 border-accent/40 bg-bg-surface/90 text-white shadow-[0_10px_30px_rgba(255,107,53,0.35)] hover:scale-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
      aria-label="Scroll to top"
      title="Scroll to top"
    >
      <div className="relative flex items-center justify-center">
        <Utensils className="w-5 h-5 text-accent group-hover:rotate-45 transition-transform duration-300" />
        <ArrowUp className="w-3 h-3 text-amber-300 absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <span className="font-mono text-[11px] font-extrabold text-amber-300 hidden sm:inline-block pr-1">
        {Math.round(scrollProgress)}%
      </span>
    </button>
  );
}
