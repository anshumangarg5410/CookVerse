import { motion } from "framer-motion";
import DashboardLayout from "../components/dashboard/DashboardLayout";
import DashboardWelcomeHero from "../components/dashboard/DashboardWelcomeHero";
import DashboardStats from "../components/dashboard/DashboardStats";
import QuickActions from "../components/dashboard/QuickActions";
import RecentRecipes from "../components/dashboard/RecentRecipes";
import RecentScans from "../components/dashboard/RecentScans";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      {({ searchInputRef }) => (
        <>
          {/* ── 1. Main Welcome Hero with Robot Chef & Recipe Search ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <DashboardWelcomeHero searchInputRef={searchInputRef} />
          </motion.div>

          {/* ── 2. Compact Statistics Cards ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <DashboardStats />
          </motion.div>

          {/* ── 3. Quick Actions Feature Cards (5 Cards) ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <QuickActions />
          </motion.div>

          {/* ── 4. Recently Generated Recipes & Recent Scans ── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pb-6"
          >
            {/* Left Column: Recent Recipes (~68% width on desktop) */}
            <div className="lg:col-span-8 w-full">
              <RecentRecipes />
            </div>

            {/* Right Column: Recent Scans (~32% width on desktop) */}
            <div className="lg:col-span-4 w-full">
              <RecentScans />
            </div>
          </motion.div>
        </>
      )}
    </DashboardLayout>
  );
}
