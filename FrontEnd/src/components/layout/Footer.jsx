import { Link } from "react-router-dom";
import { ChefHat, Send } from "lucide-react";
import { FaInstagram, FaYoutube, FaTwitter, FaLinkedin } from "react-icons/fa";
import { FOOTER_SECTIONS } from "../../constants/landingData";

const SOCIAL_ICONS = [FaInstagram, FaYoutube, FaTwitter, FaLinkedin];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 relative z-10 bg-[#0b0a09]/80 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-14 grid lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.3fr] gap-10">
        <div>
          <Link to="/home" className="flex items-center gap-2 mb-3 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-900/30 group-hover:scale-105 transition-transform">
              <ChefHat size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-white">
              Cook<span className="text-amber-500">Verse</span>
            </span>
          </Link>
          <p className="text-sm text-neutral-400">Cooking smarter, together.</p>
        </div>

        {FOOTER_SECTIONS.map((section) => (
          <div key={section.title}>
            <h4 className="text-sm font-bold text-white mb-4">
              {section.title}
            </h4>
            <ul className="space-y-2.5">
              {section.links.map((link) => {
                const isAnchor = link.href.startsWith("/home#");
                return (
                  <li key={link.name}>
                    {isAnchor ? (
                      <a
                        href={link.href}
                        className="text-sm text-neutral-400 hover:text-amber-400 transition"
                      >
                        {link.name}
                      </a>
                    ) : (
                      <Link
                        to={link.href}
                        onClick={() =>
                          window.scrollTo({ top: 0, behavior: "smooth" })
                        }
                        className="text-sm text-neutral-400 hover:text-amber-400 transition"
                      >
                        {link.name}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <div>
          <h4 className="text-sm font-bold text-white mb-4">
            Stay in the loop!
          </h4>
          <p className="text-sm text-neutral-400 mb-4">
            Get recipes, tips and healthy living ideas.
          </p>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-2 mb-5"
          >
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-500/50"
            />
            <button
              type="submit"
              className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 flex items-center justify-center hover:brightness-110 transition shadow-md"
            >
              <Send size={14} className="text-white" />
            </button>
          </form>
          <div className="flex items-center gap-3">
            {SOCIAL_ICONS.map((IconComponent, index) => (
              <a
                key={index}
                href="#"
                className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-neutral-400 hover:text-white hover:border-white/30 transition"
              >
                <IconComponent size={13} />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-neutral-500">
        © 2026 CookVerse. All rights reserved. 💚
      </div>
    </footer>
  );
}
