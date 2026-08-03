import React from "react";
import { ChefHat, Send } from "lucide-react";
import { FaInstagram, FaYoutube, FaTwitter, FaLinkedin } from "react-icons/fa";
import { FOOTER_LINKS } from "../../constants/landingData";

// Social media icon components array
const SOCIAL_ICONS = [FaInstagram, FaYoutube, FaTwitter, FaLinkedin];

/**
 * Global Footer component.
 */
export default function Footer() {
  const footerSections = Object.keys(FOOTER_LINKS);

  return (
    <footer className="border-t border-white/10">
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 py-14 grid lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.3fr] gap-10">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center">
              <ChefHat size={16} />
            </div>
            <span className="text-lg font-bold">CookVerse</span>
          </div>
          <p className="text-sm text-neutral-500">Cooking smarter, together.</p>
        </div>

        {footerSections.map(function (sectionTitle) {
          const linksList = FOOTER_LINKS[sectionTitle];

          return (
            <div key={sectionTitle}>
              <h4 className="text-sm font-semibold mb-4">{sectionTitle}</h4>
              <ul className="space-y-2.5">
                {linksList.map(function (linkItemTitle) {
                  return (
                    <li key={linkItemTitle}>
                      <a
                        href="#"
                        className="text-sm text-neutral-500 hover:text-amber-400 transition"
                      >
                        {linkItemTitle}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        <div>
          <h4 className="text-sm font-semibold mb-4">Stay in the loop!</h4>
          <p className="text-sm text-neutral-500 mb-4">
            Get recipes, tips and healthy living ideas.
          </p>
          <div className="flex items-center gap-2 mb-5">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-sm placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/50"
            />
            <button className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 flex items-center justify-center hover:brightness-110 transition">
              <Send size={14} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            {SOCIAL_ICONS.map(function (IconComponent, index) {
              return (
                <a
                  key={index}
                  href="#"
                  className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-neutral-400 hover:text-white hover:border-white/30 transition"
                >
                  <IconComponent size={13} />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-neutral-600">
        © 2026 CookVerse. All rights reserved. 💚
      </div>
    </footer>
  );
}

