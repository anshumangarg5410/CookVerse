/**
 * Resolves the CookVerse user avatar according to the applied theme mode.
 * When in light mode: returns /demoProfielPicLight.png
 * When in dark mode: returns /demoProfielPicDark.png
 * If the user provides a custom URL, that custom URL is preserved.
 */
export function getUserAvatar(avatarOrUrl, isDark) {
  const url = typeof avatarOrUrl === "object" && avatarOrUrl ? avatarOrUrl.url : avatarOrUrl;
  if (
    !url ||
    typeof url !== "string" ||
    url.includes("unsplash.com") ||
    url.includes("demoProfielPic") ||
    url === "/demoProfielPicLight.png" ||
    url === "/demoProfielPicDark.png"
  ) {
    return isDark ? "/demoProfielPicDark.png" : "/demoProfielPicLight.png";
  }
  return url;
}

export default getUserAvatar;
