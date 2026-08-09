import React, { useState } from "react";
import { notifyMe } from "../../services/emailServices.js";
import {
  ChefHat,
  Send,
  CheckCircle2,
  Clock,
} from "lucide-react";

export default function UnderDevelopment(props) {

  const { backendError } = props;

  const [emailAddress, setEmailAddress] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [sent, setSent] = useState(0);
  const [completeStatus, setcompleteStatus] = useState(1);

  const handleEmailInputChange = (event) => {
    setEmailAddress(event.target.value);
  };

  const handleSubscribeFormSubmit = (event) => {
    event.preventDefault();

    if (emailAddress.trim().length > 0) {
      setIsSubscribed(true);
    }
  };

  const handleNotify = async () => {
    try {
      setSent(0);
      console.log("Sending...");
      await notifyMe(emailAddress);
      setSent(1);
      console.log("Sent");
    } catch (error) {
      console.log("ERROR SENDING MESSAGE", error);
      setSent(-1);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans flex items-center justify-center p-6 relative overflow-hidden">

      {/* BACKEND ERROR */}
      {backendError === -1 && (
        <div className="max-h-screen fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">

          <div className="w-[90%] max-w-md rounded-2xl border border-red-500/30 bg-[#16120e] p-6 text-center shadow-2xl">

            <h2 className="mb-2 text-xl font-bold text-red-400">
              Backend Not Loaded
            </h2>

            <p className="mb-2 text-sm text-neutral-400">
              Sorry, we couldn't connect to the CookVerse backend.
            </p>

          </div>

        </div>
      )}

      {/* BACKEND LOADING */}
      {backendError === 0 && (
        <div className="max-h-screen fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">

          <div className="w-[90%] max-w-md rounded-2xl border border-emerald-500/30 bg-[#16120e] p-6 text-center shadow-2xl">

            <h2 className="mb-2 text-xl font-bold text-emerald-400">
              Cooking.. Please Wait..
            </h2>

          </div>

        </div>
      )}

      {/* BACKGROUND EFFECTS */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-orange-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />

      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-amber-500/15 rounded-full blur-[120px] pointer-events-none animate-pulse delay-700" />

      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none" />

      {/* MAIN CARD */}
      <div className="relative z-10 max-w-2xl w-full bg-[#16120e]/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 sm:p-12 text-center shadow-2xl shadow-black/80">

        <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 text-amber-400 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide mb-8">

          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
          </span>

          Under Active Development

        </div>

        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-xl shadow-orange-900/40 transform hover:scale-105 transition duration-300">

          <ChefHat
            size={42}
            className="text-white"
            strokeWidth={2}
          />

        </div>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">
          Cook<span className="text-amber-500">Verse</span>
        </h1>

        <h2 className="text-xl sm:text-2xl font-bold text-neutral-200 mb-4">
          Something PROTEIN rich is Brewing 🍳
        </h2>

        <p className="text-neutral-400 text-sm sm:text-base leading-relaxed max-w-lg mx-auto mb-8">
          Well, a cooking platform which will store various recipies for you decide which one to make when.. baking in process, result excepted when timer will run off!
        </p>

        {/* PROGRESS */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-8 text-left">

          <div className="flex justify-between items-center text-xs font-semibold mb-2">

            <span className="text-neutral-300 flex items-center gap-1.5">
              <Clock size={14} className="text-amber-400" />
              Kitchen Preparation
            </span>

            <span className="text-amber-400 font-bold">
              {completeStatus}% Complete
            </span>

          </div>

          <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">

            <div
              className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-1000 shadow-sm"
              style={{ width: `${completeStatus}%` }}
            />

          </div>

        </div>

        {/* EMAIL SECTION */}
        <div className="max-w-md mx-auto mb-8">

          {isSubscribed && sent === 1 ? (

            <div className="flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3.5 rounded-2xl text-sm font-medium animate-fadeIn">

              <CheckCircle2 size={18} />

              Thank You for allowing your brain to release dopamine for the recipies this webstie will store, your early access to the website has been sent to you via email!

            </div>

          ) : isSubscribed && sent === -1 ? (

            <div className="flex items-center justify-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 p-3.5 rounded-2xl text-sm font-medium animate-fadeIn">

              <CheckCircle2 size={18} />

              Oh Sorry, the bowl used for baking was not oven safe, it blasted. Check your email and try again or assume it to be a server issue, ya we are poor !!

            </div>

          ) : isSubscribed && sent === 0 ? (

            <div className="flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3.5 rounded-2xl text-sm font-medium animate-fadeIn">

              <CheckCircle2 size={18} />

              Baking

            </div>

          ) : (

            <form
              onSubmit={handleSubscribeFormSubmit}
              className="flex gap-2 bg-black/40 border border-white/10 p-1.5 rounded-2xl focus-within:border-amber-500/50 transition"
            >

              <input
                type="email"
                value={emailAddress}
                onChange={handleEmailInputChange}
                placeholder="Enter your email for early access"
                required
                className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder:text-neutral-500 outline-none"
              />

              <button
                type="submit"
                onClick={handleNotify}
                className="bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-110 text-white font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5 transition shrink-0"
              >
                Notify Me
                <Send size={12} />
              </button>

            </form>

          )}

        </div>

        <div className="mt-8 pt-6 border-t border-white/10 text-xs text-neutral-500">
          © 2026 CookVerse. All rights reserved. 💚
        </div>

      </div>

    </div>
  );
}