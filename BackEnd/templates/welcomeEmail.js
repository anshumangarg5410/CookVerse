import { COMPLETION_PROGRESS } from "../constants.js";

const EMAIL_CONTENT = {
  brand: {
    name: "Cook",
    accent: "Verse",
    logoUrl: "https://cookverse5410.vercel.app/logo1.png",
  },

  preheader: "⚡ [NEURAL PROTOCOL INITIALIZED] You're officially on the CookVerse Early Access Gateway.",

  hero: {
    badge: "✦ UNDER ACTIVE DEVELOPMENT",
    heading: "Something",
    headingAccent: "PROTEIN-RICH",
    headingEnd: "is Brewing 🍳",
    intro:
      "A smart culinary platform designed to store your favorite recipes and simplify your meal choices. Your neural kitchen profile has been assigned early access access.",
  },

  status: {
    badgeLeft: "SYSTEM_STATUS",
    textLeft: "AI Kitchen Compiler Active",
    badgeRight: "NEURAL_MATCH",
    textRight: "99.4% Accuracy Expected",
  },

  progress: {
    label: "⚡ KITCHEN PREPARATION STATUS",
    percent: COMPLETION_PROGRESS,
    note: "Preview live telemetry build:",
    linkText: "cookverse5410.vercel.app",
    linkUrl: "https://cookverse5410.vercel.app/home",
  },

  cta: {
    text: "Enter Early Access Gateway ➔",
    url: "https://cookverse5410.vercel.app/home",
  },

  signOff: "We will notify you the moment the neural cooking compiler opens its doors.<br><span style='color:#F06418;'>Until then, stay hungry.</span> 🍽️",

  footer: {
    copyright: "© 2026 CookVerse Neural Protocol. All rights reserved.",
    siteText: "cookverse5410.vercel.app",
    siteUrl: "https://cookverse5410.vercel.app",
    unsubscribeText: "Unsubscribe",
    unsubscribeUrl: "https://cookverse5410.vercel.app/unsubscribe",
  },
};

const COLORS = {
  bg: "#090807",
  card: "#12100E",
  cardBorder: "#2A241F",
  accent: "#F06418",
  accentGlow: "#FF6B35",
  cyan: "#06B6D4",
  amber: "#F59E0B",
  textPrimary: "#FFFFFF",
  textSecondary: "#D4D4D8",
  textMuted: "#A1A1AA",
  panel: "#181512",
  panelBorder: "#2E2721",
  track: "#221D18",
};

const FONT = "'Space Mono', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

const welcomeEmail = () => {
  const { brand, preheader, hero, status, progress, cta, signOff, footer } = EMAIL_CONTENT;

  return `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<title>Welcome to CookVerse Gateway</title>
<!--[if mso]>
<noscript>
<xml>
<o:OfficeDocumentSettings>
<o:PixelsPerInch>96</o:PixelsPerInch>
</o:OfficeDocumentSettings>
</xml>
</noscript>
<![endif]-->
<style type="text/css">
  body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
  table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
  img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
  body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; background-color: ${COLORS.bg}; color: ${COLORS.textPrimary}; }
  a[x-apple-data-detectors] {
    color: inherit !important;
    text-decoration: none !important;
    font-size: inherit !important;
    font-family: inherit !important;
    font-weight: inherit !important;
    line-height: inherit !important;
  }
  @media only screen and (max-width: 600px) {
    .email-container { width: 100% !important; max-width: 100% !important; }
    .fluid { max-width: 100% !important; height: auto !important; }
    .stack-column { display: block !important; width: 100% !important; }
    .mobile-padding { padding-left: 20px !important; padding-right: 20px !important; }
    .mobile-center { text-align: center !important; }
    .heading-text { font-size: 24px !important; line-height: 32px !important; }
    .cta-btn-td { display: block !important; width: 100% !important; }
    .cta-btn-a { display: block !important; width: auto !important; text-align: center !important; }
  }
</style>
</head>
<body style="margin:0; padding:0; background-color:${COLORS.bg}; width:100%; height:100%;">

<!-- Preheader -->
<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:${COLORS.bg}; opacity:0;">
  ${preheader} &nbsp;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLORS.bg}; width:100%; background-image: radial-gradient(circle at 50% 0%, #20130A 0%, #090807 70%);">
  <tr>
    <td align="center" style="padding:40px 16px;">

      <!-- Outer container -->
      <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px;">

        <!-- Brand Header Logo -->
        <tr>
          <td align="center" style="padding:0 0 28px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="vertical-align:middle;">
                  <div style="padding:8px; background-color:#181512; border:1px solid ${COLORS.panelBorder}; border-radius:14px; box-shadow:0 0 20px rgba(240,100,24,0.2);">
                    <img src="${brand.logoUrl}" alt="CookVerse" width="44" height="44" style="display:block; border:0; width:44px; height:44px; object-fit:contain;" />
                  </div>
                </td>
                <td style="width:14px; font-size:1px;">&nbsp;</td>
                <td align="left" style="font-family:${FONT}; font-size:26px; font-weight:800; color:#FFFFFF; letter-spacing:-0.5px; vertical-align:middle;">
                  ${brand.name}<span style="color:${COLORS.accent};">${brand.accent}</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Central Matrix Glass Card -->
        <tr>
          <td style="background-color:${COLORS.card}; border:1px solid ${COLORS.cardBorder}; border-radius:24px; padding:0; box-shadow:0 20px 60px rgba(0,0,0,0.9), 0 0 40px rgba(240,100,24,0.12);">

            <!-- Top Neon Scanline Accent -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="height:3px; line-height:3px; font-size:0; background:linear-gradient(90deg, ${COLORS.accent}, ${COLORS.cyan}, ${COLORS.accentGlow}); border-radius:24px 24px 0 0;">&nbsp;</td>
              </tr>
            </table>

            <!-- Hero Section -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" align="center" style="padding:40px 40px 24px 40px;">

                  <!-- Status Badge -->
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td align="center" style="background-color:rgba(240,100,24,0.12); border:1px solid rgba(240,100,24,0.35); border-radius:30px; padding:8px 18px; font-family:${FONT}; font-size:11px; font-weight:700; color:${COLORS.amber}; letter-spacing:1.5px; text-transform:uppercase;">
                        <span style="display:inline-block; width:7px; height:7px; background-color:${COLORS.accent}; border-radius:50%; margin-right:8px; box-shadow:0 0 8px ${COLORS.accent};"></span>
                        ${hero.badge}
                      </td>
                    </tr>
                  </table>

                  <div style="height:24px; line-height:24px; font-size:0;">&nbsp;</div>

                  <h1 class="heading-text" style="margin:0; padding:0; font-family:${FONT}; font-size:30px; line-height:38px; font-weight:800; color:${COLORS.textPrimary}; text-align:center; letter-spacing:-0.5px;">
                    ${hero.heading} <span style="color:${COLORS.accentGlow}; text-shadow:0 0 15px rgba(255,107,53,0.4);">${hero.headingAccent}</span> ${hero.headingEnd}
                  </h1>

                  <div style="height:16px; line-height:16px; font-size:0;">&nbsp;</div>

                  <p style="margin:0; padding:0; font-family:${FONT}; font-size:14px; line-height:24px; color:${COLORS.textSecondary}; text-align:center;">
                    ${hero.intro}
                  </p>

                </td>
              </tr>
            </table>

            <!-- Dual HUD Telemetry Cards -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" style="padding:0 40px 24px 40px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <!-- Left HUD Card -->
                      <td width="48%" style="background-color:#181512; border:1px solid rgba(6,182,212,0.3); border-radius:14px; padding:12px 14px; vertical-align:top;" class="feature-cell">
                        <div style="font-family:${FONT}; font-size:9px; font-weight:700; color:${COLORS.cyan}; letter-spacing:1.2px; text-transform:uppercase; margin-bottom:4px;">
                          ⚡ ${status.badgeLeft}
                        </div>
                        <div style="font-family:${FONT}; font-size:12px; font-weight:700; color:#FFFFFF;">
                          ${status.textLeft}
                        </div>
                      </td>
                      <td width="4%" style="font-size:1px;">&nbsp;</td>
                      <!-- Right HUD Card -->
                      <td width="48%" style="background-color:#181512; border:1px solid rgba(245,158,11,0.3); border-radius:14px; padding:12px 14px; vertical-align:top;" class="feature-cell">
                        <div style="font-family:${FONT}; font-size:9px; font-weight:700; color:${COLORS.amber}; letter-spacing:1.2px; text-transform:uppercase; margin-bottom:4px;">
                          ✦ ${status.badgeRight}
                        </div>
                        <div style="font-family:${FONT}; font-size:12px; font-weight:700; color:#FFFFFF;">
                          ${status.textRight}
                        </div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>

            <!-- Kitchen Progress Meter -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" style="padding:0 40px 28px 40px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLORS.panel}; border:1px solid ${COLORS.panelBorder}; border-radius:16px;">
                    <tr>
                      <td style="padding:20px 22px;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td align="left" style="font-family:${FONT}; font-size:11px; font-weight:800; color:${COLORS.textPrimary}; letter-spacing:1.5px; text-transform:uppercase;">
                              ${progress.label}
                            </td>
                            <td align="right" style="font-family:${FONT}; font-size:13px; font-weight:800; color:${COLORS.amber};">
                              ${progress.percent}% COMPLETE
                            </td>
                          </tr>
                        </table>

                        <div style="height:12px; line-height:12px; font-size:0;">&nbsp;</div>

                        <!-- Neon Progress Bar -->
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLORS.track}; border-radius:10px;">
                          <tr>
                            <td style="padding:0;">
                              <table role="presentation" width="${progress.percent}%" cellpadding="0" cellspacing="0" border="0" style="background:linear-gradient(90deg, ${COLORS.accent}, ${COLORS.accentGlow}); border-radius:10px; box-shadow:0 0 12px rgba(240,100,24,0.5);">
                                <tr>
                                  <td style="height:8px; line-height:8px; font-size:0;">&nbsp;</td>
                                </tr>
                              </table>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>

            <!-- Futuristic CTA Action Button -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" align="center" style="padding:0 40px 28px 40px;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td class="cta-btn-td" align="center" style="border-radius:14px; background:linear-gradient(90deg, ${COLORS.accent}, ${COLORS.accentGlow}); box-shadow:0 10px 30px rgba(240,100,24,0.4);">
                        <a href="${cta.url}" class="cta-btn-a" style="display:inline-block; width:100%; box-sizing:border-box; padding:16px 28px; font-family:${FONT}; font-size:14px; font-weight:800; color:#FFFFFF; text-decoration:none; border-radius:14px; text-transform:uppercase; letter-spacing:1px; text-align:center;">
                          ${cta.text}
                        </a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>

            <!-- Sign Off -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" align="center" style="padding:0 40px 36px 40px;">
                  <p style="margin:0; padding:0; font-family:${FONT}; font-size:13px; line-height:22px; color:${COLORS.textMuted}; text-align:center;">
                    ${signOff}
                  </p>
                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- Bottom Spacer -->
        <tr>
          <td style="height:28px; line-height:28px; font-size:0;">&nbsp;</td>
        </tr>

        <!-- Cyber Footer -->
        <tr>
          <td align="center" style="padding:0 24px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="font-family:${FONT}; font-size:11px; line-height:18px; color:#71717A; letter-spacing:0.5px;">
                  ${footer.copyright}
                </td>
              </tr>
              <tr>
                <td align="center" style="padding-top:8px; font-family:${FONT}; font-size:11px; line-height:18px; color:#71717A;">
                  <a href="${footer.siteUrl}" style="color:${COLORS.accent}; text-decoration:none; font-weight:700;">${footer.siteText}</a>
                  &nbsp;&middot;&nbsp;
                  <a href="${footer.unsubscribeUrl}" style="color:#A1A1AA; text-decoration:underline;">${footer.unsubscribeText}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>
`;
};

export default welcomeEmail;