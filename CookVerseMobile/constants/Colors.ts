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

export const LightColors: ThemeColors = {
  background: "#FFF7EC",
  surface: "#FFFFFF",
  card: "#FFFCF6",
  cardElevated: "#FFFFFF",
  cardBorder: "#EFE6D9",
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

export const Colors = DarkColors;

export default Colors;
