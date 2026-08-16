import { useState } from "react";
import { Link } from "react-router-dom";
import { Send, Loader2 } from "lucide-react";
import { FaTwitter, FaInstagram, FaYoutube, FaGithub } from "react-icons/fa";
import { notifyMe } from "../../services/email.service.js";
import { useAuth } from "../../context/AuthContext";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    try {
      setIsLoading(true);
      await notifyMe(email);
      setSubscribed(true);
      setEmail("");
    } catch (err) {
      console.error("Footer subscribe error:", err);
      setSubscribed(true);
      setEmail("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="bg-charcoal pt-20 md:pt-28 pb-12 relative overflow-hidden border-t border-line">
      <div className="liquid-blob w-[500px] md:w-[800px] h-[500px] md:h-[800px] bg-accent/10 -bottom-1/2 -left-1/2 opacity-20 pointer-events-none"></div>

      <div className="container mx-auto px-6 md:px-12 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 mb-16">
          {/* Newsletter Column */}
          <div className="lg:col-span-6 space-y-6">
            <Link to="/" className="flex items-center space-x-3 group">
              <img
                src="/logo1.png"
                alt="CookVerse Logo"
                className="h-10 w-auto filter drop-shadow-[0_0_12px_rgba(240,100,24,0.5)] group-hover:scale-105 transition-transform"
              />
              <span className="text-2xl font-bold tracking-tight text-white font-ogg">
                Cook<span className="text-accent">Verse</span>
              </span>
            </Link>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight unbounded leading-tight">
              Ready to cook <br />
              <span className="vibrant-gradient-text uppercase">Smarter with AI?</span>
            </h2>

            <p className="text-neutral-300 text-base md:text-lg max-w-md font-medium leading-relaxed">
              Join thousands of home chefs transforming their daily cooking routine with AI recipe generation and smart nutrition planning.
            </p>

            {subscribed ? (
              <div className="bg-accent/15 border border-accent/40 text-amber-300 px-6 py-3.5 rounded-2xl text-sm font-bold max-w-md">
                🎉 Thanks for subscribing! Welcome to CookVerse.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row max-w-lg gap-3">
                <input
                  type="email"
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="!bg-[#161310] border-2 border-line rounded-2xl px-6 py-4 flex-1 !text-white placeholder:text-neutral-300 focus:outline-none focus:border-accent text-sm font-sans font-bold shadow-inner"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-accent hover:bg-accent/90 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-xl shadow-accent/20 hover:scale-105 active:scale-95 text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      Subscribe <Send size={16} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-3 space-y-4 text-left">
            <h4 className="text-xs font-bold text-accent uppercase tracking-widest font-mono">Product Links</h4>
            <ul className="space-y-3 text-sm text-neutral-300 font-medium">
              <li><Link to="/home" className="hover:text-accent transition-colors">Home Dashboard</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">About CookVerse</Link></li>
              <li><Link to="/blog" className="hover:text-accent transition-colors">Blog &amp; Articles</Link></li>
              {isAuthenticated ? (
                <li><Link to="/logout" className="hover:text-accent transition-colors">Sign Out ({user?.fullName?.split(" ")[0] || user?.username})</Link></li>
              ) : (
                <li><Link to="/auth" className="hover:text-accent transition-colors">Sign In / Register</Link></li>
              )}
              <li><Link to="/home#lab" className="hover:text-accent transition-colors">Recipe Lab</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4 text-left">
            <h4 className="text-xs font-bold text-accent uppercase tracking-widest font-mono">Company &amp; Socials</h4>
            <ul className="space-y-3 text-sm text-neutral-300 font-medium mb-6">
              <li><Link to="/about" className="hover:text-accent transition-colors">About Us</Link></li>
              <li><Link to="/blog" className="hover:text-accent transition-colors">Blog &amp; Guides</Link></li>
              {isAuthenticated ? (
                <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-accent transition-colors">Start Cooking</a></li>
              ) : (
                <li><Link to="/auth" className="hover:text-accent transition-colors">Get Started</Link></li>
              )}
              <li><a href="mailto:support@cookverse.com" className="hover:text-accent transition-colors">Contact Support</a></li>
            </ul>
            <div className="flex items-center space-x-4 pt-2 text-white/80">
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-bg-surface border border-line hover:text-accent hover:border-accent transition-colors">
                <FaTwitter size={18} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-bg-surface border border-line hover:text-accent hover:border-accent transition-colors">
                <FaInstagram size={18} />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-bg-surface border border-line hover:text-accent hover:border-accent transition-colors">
                <FaYoutube size={18} />
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-bg-surface border border-line hover:text-accent hover:border-accent transition-colors">
                <FaGithub size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-line flex flex-col sm:flex-row justify-between items-center text-xs text-neutral-400 font-semibold gap-4">
          <div>© 2026 CookVerse. All rights reserved. 🍳</div>
          <div className="flex space-x-6">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-white transition-colors">Cookie Preferences</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
