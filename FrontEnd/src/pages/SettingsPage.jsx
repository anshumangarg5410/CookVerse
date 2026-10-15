import React, { useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import SettingsSidebar from "../components/settings/SettingsSidebar";
import ProfileInformationCard from "../components/settings/ProfileInformationCard";
import AccountActionsCard from "../components/settings/AccountActionsCard";
import DietaryPreferencesCard from "../components/settings/DietaryPreferencesCard";
import NutritionGoalsCard from "../components/settings/NutritionGoalsCard";
import AppPreferencesCard from "../components/settings/AppPreferencesCard";
import NotificationsCard from "../components/settings/NotificationsCard";
import ConnectedAccountsCard from "../components/settings/ConnectedAccountsCard";
import DataPrivacyCard from "../components/settings/DataPrivacyCard";
import {
  ChangePasswordModal,
  ManageEmailModal,
  TwoFactorModal,
  DeleteAccountModal,
  InfoModal,
} from "../components/settings/SettingsModals";
import Footer from "../components/layout/Footer";

export default function SettingsPage() {
  const { isDark } = useTheme();
  const [activeSection, setActiveSection] = useState("account");

  // Modal Dialog States
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [twoFactorModalOpen, setTwoFactorModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [infoModal, setInfoModal] = useState({ isOpen: false, title: "", content: "" });

  const handleSelectSection = (sectionId) => {
    setActiveSection(sectionId);
    if (sectionId === "support") {
      setInfoModal({
        isOpen: true,
        title: "CookVerse Help & Support",
        content:
          "Have questions about meal planning, ingredient scanning, or dietary restrictions? Our culinary AI team is here to assist you! Reach out directly at support@cookverse.ai or explore our community guides in the recipe discovery feed.",
      });
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const openPrivacyPolicy = () => {
    setInfoModal({
      isOpen: true,
      title: "CookVerse Privacy Policy",
      content:
        "Your privacy is central to CookVerse. We never sell your personal biometric or dietary information. Recipe preferences and scanning history are encrypted and used exclusively to personalize your culinary and nutritional insights.",
    });
  };

  const openTerms = () => {
    setInfoModal({
      isOpen: true,
      title: "CookVerse Terms of Service",
      content:
        "By using CookVerse, you acknowledge that generated recipes and nutritional suggestions are for informational and culinary guidance and do not replace certified medical or clinical dietary advice.",
    });
  };

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-500 overflow-x-hidden selection:bg-[#FF9828]/30 ${
        isDark ? "bg-[#100E0C] text-[#F8EFE3]" : "bg-[#FFF7EC] text-[#2D2119]"
      }`}
    >
      {/* ── Top Navigation Bar ── */}
      <DashboardHeader />

      {/* ── Main Page Container ── */}
      <main className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-20">
        {/* Page Heading */}
        <div className="mb-6 lg:mb-8">
          <h1
            className={`text-3xl sm:text-4xl lg:text-[44px] font-extrabold font-serif tracking-tight mb-1.5 transition-colors ${
              isDark ? "text-[#F8EFE3]" : "text-[#2D2119]"
            }`}
          >
            Settings
          </h1>
          <p
            className={`text-xs sm:text-sm font-normal transition-colors ${
              isDark ? "text-[#A89E94]" : "text-[#7C6E65]"
            }`}
          >
            Manage your account, preferences and personalized experience.
          </p>
        </div>

        {/* ── Two-Column Layout: Left Sidebar + Main Content Grid ── */}
        <div className="flex flex-col lg:flex-row items-start gap-6 xl:gap-8">
          {/* Left Settings Navigation Sidebar */}
          <SettingsSidebar
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
          />

          {/* Right Main Cards Grid */}
          <div className="flex-1 w-full space-y-6">
            {/* ── Row 1: Profile Information (2 cols) & Account Actions (1 col) ── */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
              <div className="xl:col-span-8 flex">
                <ProfileInformationCard />
              </div>
              <div className="xl:col-span-4 flex">
                <AccountActionsCard
                  onChangePassword={() => setPasswordModalOpen(true)}
                  onManageEmail={() => setEmailModalOpen(true)}
                  onTwoFactor={() => setTwoFactorModalOpen(true)}
                />
              </div>
            </div>

            {/* ── Row 2: Dietary Preferences, Nutrition Goals, App Preferences ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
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

            {/* ── Row 3: Notifications, Connected Accounts, Data & Privacy ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
              <div className="flex">
                <NotificationsCard />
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
          </div>
        </div>
      </main>

      {/* ── Original CookVerse Footer ── */}
      <Footer />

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
    </div>
  );
}
