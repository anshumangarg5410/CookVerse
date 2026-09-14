import HeroSection from "./components/hero/HeroSection";
import HowItWorks from "./components/howItWorks/HowItWorks";
import Footer from "./components/layout/Footer";
import { useTheme } from "./context/ThemeContext";

export default function App() {
  const { isDark } = useTheme();

  return (
    <main
      className={`w-full min-h-screen transition-colors duration-500 ${
        isDark ? "bg-[#0B0F17] text-white" : "bg-[#F7F4EE] text-[#111827]"
      }`}
    >
      <HeroSection />
      <HowItWorks />
      <Footer />
    </main>
  );
}

