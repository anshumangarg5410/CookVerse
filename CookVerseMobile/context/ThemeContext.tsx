import React, { createContext, useContext, useState, useEffect } from "react";
import { useColorScheme } from "react-native";
import { storage } from "../utils/storage";
import {
  ThemeColors,
  AccentColorId,
  AccentColorPreset,
  ACCENT_COLOR_PRESETS,
  getThemeColors,
} from "../constants/Colors";

export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  theme: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  accentColorId: AccentColorId;
  accentColor: AccentColorPreset;
  setTheme: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
  setAccentColor: (accentId: AccentColorId) => Promise<void>;
}

const THEME_STORAGE_KEY = "cookverse_theme_mode";
const ACCENT_STORAGE_KEY = "cookverse_accent_color";

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [accentColorId, setAccentColorIdState] = useState<AccentColorId>("orange");

  useEffect(() => {
    // Load saved theme & accent color preferences on startup
    (async () => {
      try {
        const savedTheme = await storage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
          setThemeState(savedTheme);
        }

        const savedAccent = await storage.getItem(ACCENT_STORAGE_KEY);
        if (savedAccent && savedAccent in ACCENT_COLOR_PRESETS) {
          setAccentColorIdState(savedAccent as AccentColorId);
        }
      } catch (err) {
        console.warn("Error reading stored theme preferences:", err);
      }
    })();
  }, []);

  const isDark =
    theme === "dark" ||
    (theme === "system" && systemColorScheme === "dark");

  const accentColor = ACCENT_COLOR_PRESETS[accentColorId] || ACCENT_COLOR_PRESETS.orange;
  const colors = getThemeColors(isDark, accentColorId);

  const setTheme = async (mode: ThemeMode) => {
    setThemeState(mode);
    try {
      await storage.setItem(THEME_STORAGE_KEY, mode);
    } catch (err) {
      console.warn("Error saving theme mode:", err);
    }
  };

  const setAccentColor = async (accentId: AccentColorId) => {
    if (accentId in ACCENT_COLOR_PRESETS) {
      setAccentColorIdState(accentId);
      try {
        await storage.setItem(ACCENT_STORAGE_KEY, accentId);
      } catch (err) {
        console.warn("Error saving accent color:", err);
      }
    }
  };

  const toggleTheme = async () => {
    const nextMode = isDark ? "light" : "dark";
    await setTheme(nextMode);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark,
        colors,
        accentColorId,
        accentColor,
        setTheme,
        toggleTheme,
        setAccentColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

export default ThemeContext;

