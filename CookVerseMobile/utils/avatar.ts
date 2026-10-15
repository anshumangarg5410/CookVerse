/**
 * Resolves the CookVerse user avatar source for React Native.
 * Matches the website's exact avatar logic:
 * When in light mode: returns demoProfielPicLight.png
 * When in dark mode: returns demoProfielPicDark.png
 * If the user provides a custom URL (other than the default Unsplash lady), it uses that custom URL.
 */

const DEMO_AVATAR_DARK = require("../assets/demoProfielPicDark.png");
const DEMO_AVATAR_LIGHT = require("../assets/demoProfielPicLight.png");

export function getUserAvatarSource(
  avatarUrl?: string | { uri?: string } | null,
  isDark: boolean = false
) {
  const url = typeof avatarUrl === "string" ? avatarUrl : avatarUrl?.uri;

  if (
    !url ||
    url.trim() === "" ||
    url.includes("unsplash.com") ||
    url.includes("demoProfielPic") ||
    url.includes("demoProfilePic") ||
    url === "/demoProfielPicLight.png" ||
    url === "/demoProfielPicDark.png" ||
    url.startsWith("/")
  ) {
    return isDark ? DEMO_AVATAR_DARK : DEMO_AVATAR_LIGHT;
  }

  return { uri: url };
}

export default getUserAvatarSource;
