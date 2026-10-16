import { useAuth } from "../../context/AuthContext";
import DashboardHeader from "../dashboard/DashboardHeader";
import PublicNavbar from "./PublicNavbar";

/**
 * Dual Navbar Component for CookVerse
 * - When Authenticated: renders existing authenticated DashboardHeader with all feature links,
 *   profile dropdown, notifications, search, theme switcher.
 * - When Unauthenticated: renders the creative, food-themed PublicNavbar with Home, Pricing,
 *   Search, Login, Sign Up, and custom sliced clipart decorations.
 */
export default function Navbar() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <DashboardHeader />;
  }

  return <PublicNavbar />;
}
