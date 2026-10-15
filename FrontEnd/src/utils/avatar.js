/**
 * Resolves the CookVerse user avatar according to the applied theme mode.
 * When in light mode: returns /demoProfielPicLight.png
 * When in dark mode: returns /demoProfielPicDark.png
 * If the user provides a custom URL, that custom URL is preserved.
 */
export function getUserAvatar(avatarUrl, isDark) {
  if (
    !avatarUrl ||
    avatarUrl.includes("unsplash.com") ||
    avatarUrl.includes("demoProfielPic") ||
    avatarUrl === "/demoProfielPicLight.png" ||
    avatarUrl === "/demoProfielPicDark.png"
  ) {
    return isDark ? "/demoProfielPicDark.png" : "/demoProfielPicLight.png";
  }
  return avatarUrl;
}

export default getUserAvatar;
