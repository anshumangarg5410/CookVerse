import React, { useState } from "react";
import DashboardSidebar from "./components/DashboardSidebar";
import DashboardHeader from "./components/DashboardHeader";
import KitchenHomeTab from "./components/KitchenHomeTab";
import SavedRecipesTab from "./components/SavedRecipesTab";
import PersonalChefTab from "./components/PersonalChefTab";
import LiveCookingTab from "./components/LiveCookingTab";
import FoodScannerTab from "./components/FoodScannerTab";
import SmartPantryTab from "./components/SmartPantryTab";
import DietPlannerTab from "./components/DietPlannerTab";
import AIChefAssistantModal from "./components/AIChefAssistantModal";
import { useAuth } from "../../context/AuthContext";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("kitchen_home");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCookingModal, setShowCookingModal] = useState(false);
  const { user } = useAuth();

  const handleOpenCookingModal = () => {
    setShowCookingModal(true);
  };

  const handleOpenRecipeGenModal = () => {
    setActiveTab("personal_chef");
  };

  return (
    <div className="antialiased grid-bg flex h-screen overflow-hidden text-white font-sans selection:bg-accent selection:text-white">
      {/* Background Kitchen Surface Texture */}
      <div className="fixed inset-0 kitchen-surface"></div>

      {/* Sidebar Navigation */}
      <DashboardSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Right Content Workspace */}
      <main className="flex-1 h-full overflow-y-auto scroll-hide relative hero-gradient flex flex-col">
        {/* Sticky Header Bar */}
        <DashboardHeader
          setSidebarOpen={setSidebarOpen}
          onQuickAddClick={handleOpenRecipeGenModal}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Tab Views */}
        <div className="flex-1">
          {activeTab === "kitchen_home" && (
            <KitchenHomeTab
              setActiveTab={setActiveTab}
              onOpenCookingModal={handleOpenCookingModal}
              onOpenRecipeGenModal={handleOpenRecipeGenModal}
            />
          )}

          {activeTab === "saved_recipes" && (
            <SavedRecipesTab onOpenCookingModal={handleOpenCookingModal} />
          )}

          {activeTab === "personal_chef" && (
            <PersonalChefTab onOpenCookingModal={handleOpenCookingModal} />
          )}

          {activeTab === "food_scanner" && <FoodScannerTab />}

          {activeTab === "smart_pantry" && (
            <SmartPantryTab onOpenCookingModal={handleOpenCookingModal} />
          )}

          {activeTab === "diet_planner" && (
            <DietPlannerTab onOpenCookingModal={handleOpenCookingModal} />
          )}

          {activeTab === "live_cooking" && (
            <LiveCookingTab onClose={() => setActiveTab("kitchen_home")} />
          )}

          {activeTab === "health_profile" && (
            <div className="p-12 max-w-4xl mx-auto space-y-6">
              <h2 className="text-4xl font-black font-unbounded">Health Profile & Metabolic Biocode</h2>
              <div className="glass-morphism p-8 rounded-3xl border border-white/10 space-y-4 font-mono text-sm">
                <p><strong className="text-accent">User:</strong> {user?.fullName || "N/A"}</p>
                <p><strong className="text-accent">Username:</strong> @{user?.username || "N/A"}</p>
                <p><strong className="text-accent">Dietary Preferences:</strong> {user?.dietaryPreferences?.length ? user.dietaryPreferences.join(", ") : "None specified"}</p>
                <p><strong className="text-accent">Experience Level:</strong> {user?.skillLevel || "Beginner"}</p>
                <p><strong className="text-accent">Daily Target:</strong> {user?.dailyTargets?.calories || 2000} KCAL / {user?.dailyTargets?.protein || 150}g Protein</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Guided Live Cooking Step Overlay Modal */}
      {showCookingModal && (
        <LiveCookingTab onClose={() => setShowCookingModal(false)} />
      )}

      {/* Floating AI Chef Assistant Popover */}
      <AIChefAssistantModal />
    </div>
  );
}
