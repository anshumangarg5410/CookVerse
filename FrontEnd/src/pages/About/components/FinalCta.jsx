import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

export default function FinalCta() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="py-36 md:py-48 text-center relative px-6 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl opacity-10 pointer-events-none flex items-center justify-center">
        <i className="fa-solid fa-atom text-[320px] sm:text-[450px] animate-spin-slow text-accent"></i>
      </div>
      <div className="relative z-10 max-w-4xl mx-auto">
        <h2 className="font-ogg text-5xl sm:text-7xl md:text-8xl mb-8 italic text-white font-bold">
          Join the Movement.
        </h2>
        <p className="text-neutral-200 text-lg sm:text-xl md:text-2xl mb-14 font-medium max-w-2xl mx-auto leading-relaxed">
          We're not just building an app; we're launching a new era of human vitality. Be among the first to witness the evolution.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={(e) => e.preventDefault()}
              className="w-full sm:w-auto bg-accent text-white px-12 sm:px-16 py-5 sm:py-6 rounded-full text-base sm:text-lg font-bold shadow-[0_0_50px_rgba(255,107,53,0.4)] cursor-default"
            >
              INITIALIZE PROTOCOL
            </button>
          ) : (
            <Link
              to="/auth"
              className="w-full sm:w-auto bg-accent text-white px-12 sm:px-16 py-5 sm:py-6 rounded-full text-base sm:text-lg font-bold hover:scale-105 transition-all shadow-[0_0_50px_rgba(255,107,53,0.4)] cursor-pointer"
            >
              INITIALIZE PROTOCOL
            </Link>
          )}
          <a
            href="mailto:lab@cookverse.io"
            className="w-full sm:w-auto bg-bg-surface/80 border border-line text-white px-12 sm:px-16 py-5 sm:py-6 rounded-full text-base sm:text-lg font-bold hover:bg-bg-elevated transition-all cursor-pointer"
          >
            CONTACT THE LAB
          </a>
        </div>
      </div>
    </section>
  );
}
