import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Sparkles,
  ShieldCheck,
  Leaf,
  Users,
  ChefHat,
  Zap,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useAuthModal } from "../context/AuthModalContext";
import FeatureLayout from "../components/layout/FeatureLayout";

export default function AboutPage() {
  const { isDark } = useTheme();
  const { isAuthenticated } = useAuth();
  const { openSignUp, openLogin } = useAuthModal();

  const values = [
    {
      icon: Heart,
      title: "Universal Food Wellness",
      desc: "Wholesome, healthy nutrition is a fundamental human right. CookVerse is built to be 100% free and accessible to every family, student, and cook worldwide.",
      color: "text-rose-500 bg-rose-500/10 border-rose-500/20",
    },
    {
      icon: Leaf,
      title: "Zero Kitchen Waste",
      desc: "Millions of tons of fresh groceries go to waste every week. Our AI turns random odds and ends in your fridge into balanced, restaurant-quality dishes.",
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      icon: ShieldCheck,
      title: "Privacy & Human Dignity",
      desc: "We never monetize or sell your personal biometrics, health conditions, or dietary choices. Your kitchen data belongs exclusively to you.",
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      icon: Sparkles,
      title: "Joyful Home Cooking",
      desc: "Cooking shouldn't feel like a high-stress chore. With our smart robot chef guiding every timer and step, anyone can feel like a master culinary artist.",
      color: "text-[#FF9F43] bg-[#FF9F43]/10 border-[#FF9F43]/20",
    },
  ];

  const milestones = [
    { number: "100%", label: "Free Forever" },
    { number: "8+", label: "AI Culinary Modules" },
    { number: "0s", label: "Paywalls or Hidden Tiers" },
    { number: "24/7", label: "Kitchen Companion" },
  ];

  return (
    <FeatureLayout
      title="About CookVerse"
      subtitle="We are on a mission to democratize smart, nutritious, and joyful cooking for kitchens everywhere."
      badgeText="Our Story & Vision"
      badgeColor="text-[#FF9F43] bg-[#FF9F43]/15"
    >
      <div className="space-y-12 sm:space-y-16 pb-12 max-w-5xl mx-auto">
        {/* Hero Story Banner */}
        <div
          className={`relative rounded-3xl p-8 sm:p-12 border overflow-hidden ${
            isDark
              ? "bg-gradient-to-br from-[#1A1510] via-[#141822] to-[#0D1017] border-[#FF9F43]/30 shadow-2xl"
              : "bg-gradient-to-br from-[#FFF9F2] via-white to-[#FDF4E7] border-orange-200 shadow-xl"
          }`}
        >
          {/* Subtle culinary background blur */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#FF9F43]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#FF9F43] bg-[#FF9F43]/15">
                <ChefHat className="w-3.5 h-3.5" /> AI That Cooks Smiles
              </span>
              <h2 className="text-3xl sm:text-4xl font-black font-serif tracking-tight leading-tight">
                Born From A Love Of Good Food & Real Kitchens.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed opacity-85">
                CookVerse was created around a simple question:{" "}
                <span className="font-semibold text-[#FF9F43]">
                  What if your kitchen could inspire you, rather than exhaust you?
                </span>
              </p>
              <p className="text-xs sm:text-sm leading-relaxed opacity-75">
                Most people want to eat healthy, home-cooked food. But between busy workdays, confusing recipe websites flooded with ads, and ingredients wilting in the crisper drawer, ordering takeout is too easy. CookVerse pairs advanced computer vision and culinary AI with warm, human design to make wholesome home cooking effortless.
              </p>
            </div>

            <div className="md:col-span-5 flex justify-center">
              <div className="relative w-56 sm:w-64 h-56 sm:h-64 flex items-center justify-center">
                <img
                  src="/dashboard/hero_robot_chef_clean.png"
                  alt="CookVerse Robot Chef"
                  className="max-h-full max-w-full object-contain select-none drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Impact Numbers */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {milestones.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-2xl p-5 sm:p-6 text-center border transition-all ${
                isDark
                  ? "bg-[#141822]/90 border-white/10"
                  : "bg-white border-[#EADFCF] shadow-sm"
              }`}
            >
              <p className="text-2xl sm:text-3xl font-extrabold text-[#FF9F43] font-serif mb-1">
                {m.number}
              </p>
              <p className="text-xs font-semibold opacity-70 tracking-wide uppercase">
                {m.label}
              </p>
            </div>
          ))}
        </div>

        {/* Core Values */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[#FF9F43] bg-[#FF9F43]/15 mb-2">
              <Sparkles className="w-3.5 h-3.5" /> What Drives Us
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold font-serif tracking-tight">
              Our Core Principles
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <div
                  key={i}
                  className={`rounded-3xl p-6 sm:p-8 border transition-all duration-300 ${
                    isDark
                      ? "bg-[#141822]/85 border-white/10 hover:border-[#FF9F43]/30"
                      : "bg-white border-[#EADFCF] hover:border-orange-300 shadow-sm"
                  }`}
                >
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 border ${v.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-lg font-bold font-serif mb-2">{v.title}</h4>
                  <p className="text-xs sm:text-sm opacity-80 leading-relaxed">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div
          className={`rounded-3xl p-8 sm:p-10 border text-center ${
            isDark
              ? "bg-[#141822]/90 border-white/10 shadow-xl"
              : "bg-white border-[#EADFCF] shadow-md"
          }`}
        >
          <h3 className="text-2xl sm:text-3xl font-extrabold font-serif mb-3">
            Experience CookVerse Today
          </h3>
          <p className="text-sm opacity-80 max-w-lg mx-auto mb-6">
            Step into the future of food. No credit cards, no subscriptions, just pure culinary joy.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="px-6 py-3 rounded-full text-sm font-bold bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-black shadow-lg hover:shadow-xl hover:scale-105 transition-all"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={openSignUp}
                  className="px-6 py-3 rounded-full text-sm font-bold bg-gradient-to-r from-[#FF9F43] to-[#FF8008] text-black shadow-lg hover:shadow-xl hover:scale-105 transition-all cursor-pointer"
                >
                  Get Started Free
                </button>
                <Link
                  to="/features"
                  className={`px-6 py-3 rounded-full text-sm font-bold border transition-all cursor-pointer ${
                    isDark
                      ? "bg-white/[0.08] hover:bg-white/[0.14] text-white border-white/20"
                      : "bg-white hover:bg-stone-50 text-stone-900 border-stone-300 shadow-sm"
                  }`}
                >
                  Browse Features
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </FeatureLayout>
  );
}
