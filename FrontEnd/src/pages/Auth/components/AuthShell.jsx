import { Link } from "react-router-dom";
import heroBg from "../../../assets/bg3.jpg";

export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans flex flex-col justify-between items-center p-4 sm:p-8 relative overflow-x-hidden">
      <div
        className="fixed inset-0 bg-repeat bg-center opacity-[0.12] pointer-events-none z-0"
        style={{
          backgroundImage: `url(${heroBg})`,
        }}
      />

      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 20%, rgba(217,119,6,0.18), transparent 45%), radial-gradient(circle at 15% 85%, rgba(190,60,20,0.14), transparent 45%), radial-gradient(circle at 85% 80%, rgba(132,204,22,0.10), transparent 40%)",
        }}
      />

      <header className="relative z-10 w-full max-w-2xl flex items-center justify-between py-2">
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src="/logo1.png"
            alt="CookVerse Logo"
            className="h-14 sm:h-16 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
          />
          <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Cook<span className="text-amber-500">Verse</span>
          </span>
        </Link>
      </header>

      <main className="relative z-10 w-full max-w-lg md:max-w-xl my-6">
        <div className="bg-[#16120e]/80 border border-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-10 shadow-2xl shadow-black/80 transition-all duration-300">
          {children}
        </div>
      </main>

      <footer className="relative z-10 text-center text-xs text-neutral-500 py-2">
        © 2026 CookVerse. All rights reserved.
      </footer>
    </div>
  );
}
