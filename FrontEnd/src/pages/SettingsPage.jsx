import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { HelpCircle, Mail, MessageSquare } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import ProfileInformationCard from "../components/settings/ProfileInformationCard";
import AccountActionsCard from "../components/settings/AccountActionsCard";
import DietaryPreferencesCard from "../components/settings/DietaryPreferencesCard";
import NutritionGoalsCard from "../components/settings/NutritionGoalsCard";
import AppPreferencesCard from "../components/settings/AppPreferencesCard";
import NotificationsCard from "../components/settings/NotificationsCard";
import ConnectedAccountsCard from "../components/settings/ConnectedAccountsCard";
import DataPrivacyCard from "../components/settings/DataPrivacyCard";
import NutritionThresholdsCard from "../components/settings/NutritionThresholdsCard";
import {
  ChangePasswordModal,
  ManageEmailModal,
  TwoFactorModal,
  DeleteAccountModal,
  InfoModal,
} from "../components/settings/SettingsModals";

export default function SettingsPage() {
  const { isDark } = useTheme();
  const location = useLocation();
  const [highlightNotifs, setHighlightNotifs] = useState(false);

  useEffect(() => {
    if (location.hash === "#notifications") {
      const scrollTimer = setTimeout(() => {
        const el = document.getElementById("notifications");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          setHighlightNotifs(true);
          const clearTimer = setTimeout(() => setHighlightNotifs(false), 3000);
          return () => clearTimeout(clearTimer);
        }
      }, 200);
      return () => clearTimeout(scrollTimer);
    }
  }, [location.hash]);

  // Modal Dialog States
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [twoFactorModalOpen, setTwoFactorModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [infoModal, setInfoModal] = useState({
    isOpen: false,
    title: "",
    content: "",
  });

  const openPrivacyPolicy = () => {
    setInfoModal({
      isOpen: true,
      title: "CookVerse Privacy Policy",
      content:
        "Your privacy is central to CookVerse. We never sell your personal biometric, dietary, or health data. Recipe preferences and scanning history are encrypted and used exclusively to personalize your culinary insights and nutritional calculations.",
    });
  };

  const openTerms = () => {
    setInfoModal({
      isOpen: true,
      title: "CookVerse Terms of Service",
      content:
        "By using CookVerse, you acknowledge that generated recipes, meal plans, and nutritional calculations are for informational and culinary guidance and do not replace certified medical or clinical dietary advice.",
    });
  };

  const openHelpCenter = () => {
    setInfoModal({
      isOpen: true,
      title: "CookVerse Help Center",
      content:
        "Welcome to CookVerse Help! Explore our interactive guides on recipe scanning, weekly meal planning, macro tracking, and personalized diet recommendations. Need quick tips? Check out our feature tours in the recipes section.",
    });
  };

  const openContactSupport = () => {
    setInfoModal({
      isOpen: true,
      title: "Contact CookVerse Support",
      content:
        "Have questions, feedback, or encountered a glitch? Our culinary technology team is always ready to assist! Reach out directly at support@cookverse.ai or submit feedback through our community channel.",
    });
  };

  const openFaq = () => {
    setInfoModal({
      isOpen: true,
      title: "Frequently Asked Questions",
      content:
        "Q: How are AI recipes generated?\nA: Recipes are created dynamically based on your available ingredients, dietary preferences, and target macros.\n\nQ: Can I customize my calorie and protein goals?\nA: Yes! Update your targets directly in the Nutrition Goals card above.",
    });
  };

  return (
    <DashboardLayout>
      <div className="w-full space-y-6 sm:space-y-7 max-w-full pb-8">
        {/* ── Settings Page Header with Decorative Chef & Script Slogan ── */}
        <header className="relative w-full rounded-[26px] overflow-hidden p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between min-h-[140px] border border-white/[0.04]">
          {/* Subtle Ambient Background Gradient */}
          <div
            className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${
              isDark
                ? "bg-gradient-to-r from-[#FF922E]/[0.07] via-transparent to-[#FF922E]/[0.03]"
                : "bg-gradient-to-r from-[#FF922E]/[0.08] via-transparent to-orange-100/40"
            }`}
          />

          {/* Floating Subtle Ambient Leaves in Background */}
          <div className="absolute top-3 left-1/3 opacity-30 pointer-events-none hidden lg:block">
            <img
              src="/dashboard/leaf_left.png"
              alt=""
              className="w-8 h-8 object-contain animate-float"
            />
          </div>
          <div className="absolute bottom-3 left-1/2 opacity-25 pointer-events-none hidden lg:block">
            <img
              src="/dashboard/leaf_right.png"
              alt=""
              className="w-7 h-7 object-contain"
            />
          </div>

          {/* Left Title & Subtitle */}
          <div className="relative z-10 max-w-xl">
            <h1
              className={`text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 ${
                isDark ? "text-[#FFF8EF]" : "text-stone-900"
              }`}
            >
              Settings
            </h1>
            <p
              className={`text-xs sm:text-sm leading-relaxed ${
                isDark ? "text-stone-400" : "text-stone-600"
              }`}
            >
              Manage your account, preferences and personalize your CookVerse experience.
            </p>
          </div>

          {/* Right Decorative Slogan + Chef Illustration */}
          <div className="relative z-10 mt-4 md:mt-0 flex items-center gap-3 sm:gap-4 shrink-0 self-end md:self-center select-none">
            {/* Script Slogan in Warm Gold */}
            <div className="text-right hidden sm:block">
              <span className="block font-serif italic text-base sm:text-lg font-bold text-[#EAB308] tracking-wide drop-shadow-xs">
                Better Ingredients
              </span>
              <span className="block font-serif italic text-sm sm:text-base font-bold text-[#FF922E] tracking-wide">
                Happier You! ❤️
              </span>
            </div>

            {/* Chef Robot Holding Spatula */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 drop-shadow-xl">
              <img
                src="/dashboard/hero_robot_chef_clean.png"
                alt="Chef Robot"
                className="w-full h-full object-contain pointer-events-none"
                onError={(e) => {
                  e.currentTarget.src = "/assets/settings/chef_profile_avatar.png";
                }}
              />
            </div>
          </div>
        </header>

        {/* ── Unified Settings Grid (Full Width, No Redundant Sidebar) ── */}

        {/* ── Row 1: Profile Information (~2/3) + Account Actions (~1/3) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 flex">
            <ProfileInformationCard />
          </div>
          <div className="lg:col-span-4 flex">
            <AccountActionsCard
              onChangePassword={() => setPasswordModalOpen(true)}
              onManageEmail={() => setEmailModalOpen(true)}
              onTwoFactor={() => setTwoFactorModalOpen(true)}
            />
          </div>
        </div>

        {/* ── Dedicated Nutrition Preferences & Thresholds Card (Full Width) ── */}
        <div className="w-full">
          <NutritionThresholdsCard />
        </div>

        {/* ── Row 2: Dietary Preferences, Nutrition Goals, App Preferences (3 cols) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          <div className="flex">
            <DietaryPreferencesCard />
          </div>
          <div className="flex">
            <NutritionGoalsCard />
          </div>
          <div className="flex">
            <AppPreferencesCard />
          </div>
        </div>

        {/* ── Row 3: Notifications, Connected Accounts, Data & Privacy (3 cols) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          <div className="flex">
            <NotificationsCard highlight={highlightNotifs} />
          </div>
          <div className="flex">
            <ConnectedAccountsCard />
          </div>
          <div className="flex">
            <DataPrivacyCard
              onDeleteAccount={() => setDeleteModalOpen(true)}
              onOpenPrivacy={openPrivacyPolicy}
              onOpenTerms={openTerms}
            />
          </div>
        </div>

        {/* ── Unobtrusive Help & Support Footer Link Section ── */}
        <div
          className={`w-full rounded-2xl p-4 sm:p-5 border flex flex-wrap items-center justify-between gap-4 transition-colors ${
            isDark
              ? "bg-[#181512]/60 border-white/[0.06] text-stone-400"
              : "bg-white/70 border-stone-200 text-stone-600"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-medium">
            <HelpCircle className="w-4 h-4 text-[#FF922E]" />
            <span>Need assistance with your CookVerse preferences or account settings?</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <button
              type="button"
              onClick={openHelpCenter}
              className="hover:text-[#FF922E] transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>Help Center</span>
            </button>
            <span className="opacity-40">•</span>
            <button
              type="button"
              onClick={openContactSupport}
              className="hover:text-[#FF922E] transition-colors cursor-pointer flex items-center gap-1"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Support</span>
            </button>
            <span className="opacity-40">•</span>
            <button
              type="button"
              onClick={openFaq}
              className="hover:text-[#FF922E] transition-colors cursor-pointer flex items-center gap-1"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>FAQs</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Action Modals ── */}
      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
      <ManageEmailModal
        isOpen={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
      />
      <TwoFactorModal
        isOpen={twoFactorModalOpen}
        onClose={() => setTwoFactorModalOpen(false)}
      />
      <DeleteAccountModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
      />
      <InfoModal
        isOpen={infoModal.isOpen}
        onClose={() => setInfoModal({ isOpen: false, title: "", content: "" })}
        title={infoModal.title}
        content={infoModal.content}
      />
    </DashboardLayout>
  );
}
