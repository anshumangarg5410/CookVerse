/**
 * CookVerse Brand Color System
 * Matches the website's exact light and dark theme design tokens.
 */

export interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  cardElevated: string;
  cardBorder: string;
  cardBorderActive: string;

  primary: string;
  primaryHover: string;
  primaryDark: string;
  primaryGlow: string;

  secondary: string;
  accentGreen: string;
  accentBlue: string;
  accentPurple: string;
  accentAmber: string;
  accentRed: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;

  tabBarBackground: string;
  tabBarBorder: string;
  tabActive: string;
  tabInactive: string;

  badgeBg: string;
  badgeText: string;
}

export type AccentColorId = "orange" | "green" | "blue" | "amber" | "red";

export interface AccentColorPreset {
  id: AccentColorId;
  name: string;
  hex: string;
  light: {
    primary: string;
    primaryHover: string;
    primaryDark: string;
    primaryGlow: string;
    cardBorderActive: string;
    badgeBg: string;
    badgeText: string;
    tabActive: string;
  };
  dark: {
    primary: string;
    primaryHover: string;
    primaryDark: string;
    primaryGlow: string;
    cardBorderActive: string;
    badgeBg: string;
    badgeText: string;
    tabActive: string;
  };
}

export const ACCENT_COLOR_PRESETS: Record<AccentColorId, AccentColorPreset> = {
  orange: {
    id: "orange",
    name: "Default Orange",
    hex: "#FF7A00",
    light: {
      primary: "#FF9828",
      primaryHover: "#FFAA45",
      primaryDark: "#E67E10",
      primaryGlow: "rgba(255, 152, 40, 0.2)",
      cardBorderActive: "rgba(255, 152, 40, 0.5)",
      badgeBg: "rgba(255, 152, 40, 0.12)",
      badgeText: "#E67E10",
      tabActive: "#FF9828",
    },
    dark: {
      primary: "#FF9828",
      primaryHover: "#FFAA45",
      primaryDark: "#FF7A00",
      primaryGlow: "rgba(255, 152, 40, 0.25)",
      cardBorderActive: "rgba(255, 152, 40, 0.45)",
      badgeBg: "rgba(255, 152, 40, 0.18)",
      badgeText: "#FFB060",
      tabActive: "#FF9828",
    },
  },
  green: {
    id: "green",
    name: "Emerald Green",
    hex: "#16A34A",
    light: {
      primary: "#16A34A",
      primaryHover: "#22C55E",
      primaryDark: "#15803D",
      primaryGlow: "rgba(22, 163, 74, 0.2)",
      cardBorderActive: "rgba(22, 163, 74, 0.5)",
      badgeBg: "rgba(22, 163, 74, 0.12)",
      badgeText: "#15803D",
      tabActive: "#16A34A",
    },
    dark: {
      primary: "#22C55E",
      primaryHover: "#4ADE80",
      primaryDark: "#16A34A",
      primaryGlow: "rgba(34, 197, 94, 0.25)",
      cardBorderActive: "rgba(34, 197, 94, 0.45)",
      badgeBg: "rgba(34, 197, 94, 0.18)",
      badgeText: "#4ADE80",
      tabActive: "#22C55E",
    },
  },
  blue: {
    id: "blue",
    name: "Royal Blue",
    hex: "#2563EB",
    light: {
      primary: "#2563EB",
      primaryHover: "#3B82F6",
      primaryDark: "#1D4ED8",
      primaryGlow: "rgba(37, 99, 235, 0.2)",
      cardBorderActive: "rgba(37, 99, 235, 0.5)",
      badgeBg: "rgba(37, 99, 235, 0.12)",
      badgeText: "#1D4ED8",
      tabActive: "#2563EB",
    },
    dark: {
      primary: "#3B82F6",
      primaryHover: "#60A5FA",
      primaryDark: "#2563EB",
      primaryGlow: "rgba(59, 130, 246, 0.25)",
      cardBorderActive: "rgba(59, 130, 246, 0.45)",
      badgeBg: "rgba(59, 130, 246, 0.18)",
      badgeText: "#60A5FA",
      tabActive: "#3B82F6",
    },
  },
  amber: {
    id: "amber",
    name: "Amber Gold",
    hex: "#D97706",
    light: {
      primary: "#D97706",
      primaryHover: "#F59E0B",
      primaryDark: "#B45309",
      primaryGlow: "rgba(217, 119, 6, 0.2)",
      cardBorderActive: "rgba(217, 119, 6, 0.5)",
      badgeBg: "rgba(217, 119, 6, 0.12)",
      badgeText: "#B45309",
      tabActive: "#D97706",
    },
    dark: {
      primary: "#F59E0B",
      primaryHover: "#FBBF24",
      primaryDark: "#D97706",
      primaryGlow: "rgba(245, 158, 11, 0.25)",
      cardBorderActive: "rgba(245, 158, 11, 0.45)",
      badgeBg: "rgba(245, 158, 11, 0.18)",
      badgeText: "#FBBF24",
      tabActive: "#F59E0B",
    },
  },
  red: {
    id: "red",
    name: "Crimson Red",
    hex: "#DC2626",
    light: {
      primary: "#DC2626",
      primaryHover: "#EF4444",
      primaryDark: "#B91C1C",
      primaryGlow: "rgba(220, 38, 38, 0.2)",
      cardBorderActive: "rgba(220, 38, 38, 0.5)",
      badgeBg: "rgba(220, 38, 38, 0.12)",
      badgeText: "#B91C1C",
      tabActive: "#DC2626",
    },
    dark: {
      primary: "#EF4444",
      primaryHover: "#F87171",
      primaryDark: "#DC2626",
      primaryGlow: "rgba(239, 68, 68, 0.25)",
      cardBorderActive: "rgba(239, 68, 68, 0.45)",
      badgeBg: "rgba(239, 68, 68, 0.18)",
      badgeText: "#F87171",
      tabActive: "#EF4444",
    },
  },
};

export const LightColors: ThemeColors = {
  background: "#FAF7F2",
  surface: "#FFFFFF",
  card: "#FFFCF6",
  cardElevated: "#FFFFFF",
  cardBorder: "#EFE9DF",
  cardBorderActive: "rgba(255, 152, 40, 0.5)",

  primary: "#FF9828",
  primaryHover: "#FFAA45",
  primaryDark: "#E67E10",
  primaryGlow: "rgba(255, 152, 40, 0.2)",

  secondary: "#7C6E65",
  accentGreen: "#2F8A43",
  accentBlue: "#3B82F6",
  accentPurple: "#A855F7",
  accentAmber: "#F59E0B",
  accentRed: "#EF4444",

  textPrimary: "#2D2119",
  textSecondary: "#7C6E65",
  textMuted: "#A89E94",
  textInverse: "#FFFFFF",

  tabBarBackground: "#FFFCF6",
  tabBarBorder: "#EFE6D9",
  tabActive: "#FF9828",
  tabInactive: "#A89E94",

  badgeBg: "rgba(255, 152, 40, 0.12)",
  badgeText: "#E67E10",
};

export const DarkColors: ThemeColors = {
  background: "#100E0C",
  surface: "#181512",
  card: "#1B1917",
  cardElevated: "#24201D",
  cardBorder: "#282522",
  cardBorderActive: "rgba(255, 152, 40, 0.45)",

  primary: "#FF9828",
  primaryHover: "#FFAA45",
  primaryDark: "#FF7A00",
  primaryGlow: "rgba(255, 152, 40, 0.25)",

  secondary: "#A89E94",
  accentGreen: "#43C85A",
  accentBlue: "#60A5FA",
  accentPurple: "#C084FC",
  accentAmber: "#FBBF24",
  accentRed: "#F87171",

  textPrimary: "#F8EFE3",
  textSecondary: "#A89E94",
  textMuted: "#6B7280",
  textInverse: "#100E0C",

  tabBarBackground: "#161311",
  tabBarBorder: "#24201D",
  tabActive: "#FF9828",
  tabInactive: "#6B7280",

  badgeBg: "rgba(255, 152, 40, 0.18)",
  badgeText: "#FFB060",
};

/**
 * Returns complete theme colors computed with active accent color overrides
 */
export function getThemeColors(isDark: boolean, accentId: AccentColorId = "orange"): ThemeColors {
  const base = isDark ? DarkColors : LightColors;
  const preset = ACCENT_COLOR_PRESETS[accentId] || ACCENT_COLOR_PRESETS.orange;
  const accentOverrides = isDark ? preset.dark : preset.light;

  return {
    ...base,
    ...accentOverrides,
  };
}

export const Colors = DarkColors;

export default Colors;
