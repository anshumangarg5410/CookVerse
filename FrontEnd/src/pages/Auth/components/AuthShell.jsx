import React from "react";
import { ChefHat } from "lucide-react";
import { Link } from "react-router-dom";
import heroBg from "../../../assets/bg3.jpg";

export default function AuthShell(props) {
  const children = props.children;

  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans flex flex-col justify-between items-center p-4 sm:p-8 relative overflow-x-hidden">
      {/* Background texture matching Homepage */}
      <div
        className="fixed inset-0 bg-repeat bg-center opacity-[0.12] pointer-events-none z-0"
        style={{
          backgroundImage: `url(${heroBg})`,
        }}
      />

      {/* Dynamic ambient glowing background gradients */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 20%, rgba(217,119,6,0.18), transparent 45%), radial-gradient(circle at 15% 85%, rgba(190,60,20,0.14), transparent 45%), radial-gradient(circle at 85% 80%, rgba(132,204,22,0.10), transparent 40%)",
        }}
      />

      {/* Top Header Logo */}
      <header className="relative z-10 w-full max-w-2xl flex items-center justify-between py-2">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-900/40 group-hover:scale-105 transition-transform duration-300">
            <ChefHat size={22} className="text-white" strokeWidth={2.2} />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">
            Cook<span className="text-amber-500">Verse</span>
          </span>
        </Link>
      </header>

      {/* Centered Glass Container */}
      <main className="relative z-10 w-full max-w-lg md:max-w-xl my-6">
        <div className="bg-[#16120e]/80 border border-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-10 shadow-2xl shadow-black/80 transition-all duration-300">
          {children}
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 text-center text-xs text-neutral-500 py-2">
        © 2026 CookVerse. All rights reserved.
      </footer>
    </div>
  );
}
