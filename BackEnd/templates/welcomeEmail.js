import { COMPLETION_PROGRESS } from "../constants.js";

const EMAIL_CONTENT = {
  brand: {
    name: "Cook",
    accent: "Verse",
    logoUrl: "https://cookverse5410.vercel.app/logo1.png",
  },

  preheader: "You're officially on the CookVerse early access list. Here's what's cooking.",

  hero: {
    badge: "✨ Early Access",
    heading: "Welcome to",
    headingAccent: "CookVerse!",
    intro:
      "Thanks for joining our early access list. You're officially in — welcome to the future of cooking, powered by AI.",
  },

  status: {
    message: "🚧 CookVerse is currently under active development. Our team is cooking up something great for you.",
  },

  progress: {
    label: "🔥 Kitchen Preparation",
    percent: COMPLETION_PROGRESS,
    note: "You can preview the early access site here:",
    linkText: "CookVerse",
    linkUrl: "https://cookverse5410.vercel.app/home",
  },

  cta: {
    text: "Explore Early Access",
    url: "https://cookverse5410.vercel.app/home",
  },

  signOff: "We'll notify you the moment CookVerse opens its doors.<br>Until then, stay hungry. 🍽️",

  footer: {
    copyright: "© 2026 CookVerse. All rights reserved.",
    siteText: "cookverse5410.vercel.app",
    siteUrl: "https://cookverse5410.vercel.app",
    unsubscribeText: "Unsubscribe",
    unsubscribeUrl: "https://cookverse5410.vercel.app/unsubscribe",
  },
};

// ---------------------------------------------------------------------------
// Shared style tokens (kept minimal on purpose — inline styles are still
// required for email-client compatibility, but centralizing the repeated
// ones here avoids copy/paste drift).
// ---------------------------------------------------------------------------

const COLORS = {
  bg: "#F8FAFC",
  card: "#151515",
  cardBorder: "#262626",
  accent: "#F59E0B",
  accentLight: "#FBBF24",
  textPrimary: "#FFFFFF",
  textSecondary: "#B3B3B3",
  textMuted: "#8C8C8C",
  textFaint: "#6E6E6E",
  panel: "#1C1C1C",
  panelBorder: "#2A2A2A",
  track: "#2A2A2A",
};


const FONT = "'Segoe UI', Helvetica, Arial, sans-serif";

// ---------------------------------------------------------------------------
// Template
// ---------------------------------------------------------------------------

const welcomeEmail = () => {
  const { brand, preheader, hero, status, progress, cta, signOff, footer } = EMAIL_CONTENT;

  return `
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<title>Welcome to CookVerse</title>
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
  body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; background-color: ${COLORS.bg}; }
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
    .feature-cell { display: block !important; width: 100% !important; padding-left: 0 !important; padding-right: 0 !important; }
    .heading-text { font-size: 26px !important; line-height: 34px !important; }
    .cta-btn-td { display: block !important; width: 100% !important; }
    .cta-btn-a { display: block !important; width: auto !important; }
  }
</style>
</head>
<body style="margin:0; padding:0; background-color:${COLORS.bg}; width:100%; height:100%;">

<!-- Preheader (hidden preview text) -->
<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:${COLORS.bg}; opacity:0;">
  ${preheader} &nbsp;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;&zwnj;
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLORS.bg}; width:100%;">
  <tr>
    <td align="center" style="padding:40px 16px;">

      <!-- Outer container -->
      <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px;">

        <!-- Logo / Brand -->
        <tr>
          <td align="center" style="padding:0 0 28px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="vertical-align:middle;">
                  <img src="${brand.logoUrl}" alt="CookVerse Logo" width="48" height="48" style="display:block; border:0; width:48px; height:48px; object-fit:contain;" />
                </td>
                <td style="width:12px; font-size:1px;">&nbsp;</td>
                <td align="left" style="font-family:${FONT}; font-size:24px; font-weight:700; color:#0F172A; letter-spacing:0.3px; vertical-align:middle;">
                  ${brand.name}<span style="color:${COLORS.accent};">${brand.accent}</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Main Card -->
        <tr>
          <td style="background-color:${COLORS.card}; border:1px solid ${COLORS.cardBorder}; border-radius:20px; padding:0; box-shadow:0 20px 60px rgba(0,0,0,0.5);">

            <!-- Top accent bar -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="height:4px; line-height:4px; font-size:0; background-color:${COLORS.accent}; background:linear-gradient(90deg,${COLORS.accent},${COLORS.accentLight},${COLORS.accent}); border-radius:20px 20px 0 0;">&nbsp;</td>
              </tr>
            </table>

            <!-- Hero Section -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" align="center" style="padding:48px 48px 24px 48px;">

                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td align="center" style="background-color:#241A0F; border:1px solid #3A2A16; border-radius:30px; padding:6px 16px; font-family:${FONT}; font-size:12px; font-weight:600; color:${COLORS.accent}; letter-spacing:0.5px; text-transform:uppercase;">
                        ${hero.badge}
                      </td>
                    </tr>
                  </table>

                  <div style="height:24px; line-height:24px; font-size:0;">&nbsp;</div>

                  <h1 class="heading-text" style="margin:0; padding:0; font-family:${FONT}; font-size:32px; line-height:40px; font-weight:800; color:${COLORS.textPrimary}; text-align:center;">
                    ${hero.heading} <span style="color:${COLORS.accent};">${hero.headingAccent}</span>
                  </h1>

                  <div style="height:18px; line-height:18px; font-size:0;">&nbsp;</div>

                  <p style="margin:0; padding:0; font-family:${FONT}; font-size:15px; line-height:24px; color:${COLORS.textSecondary}; text-align:center;">
                    ${hero.intro}
                  </p>

                </td>
              </tr>
            </table>

            <!-- Divider -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" style="padding:0 48px;">
                  <div style="border-top:1px solid ${COLORS.cardBorder}; font-size:0; line-height:0;">&nbsp;</div>
                </td>
              </tr>
            </table>

            <!-- Status message -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" style="padding:28px 48px 8px 48px;">
                  <p style="margin:0; padding:0; font-family:${FONT}; font-size:14px; line-height:22px; color:${COLORS.textMuted}; text-align:center;">
                    ${status.message}
                  </p>
                </td>
              </tr>
            </table>

            <!-- Kitchen Preparation Progress -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" style="padding:28px 48px 8px 48px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLORS.panel}; border:1px solid ${COLORS.panelBorder}; border-radius:14px;">
                    <tr>
                      <td style="padding:22px 24px;">
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td align="left" style="font-family:${FONT}; font-size:13px; font-weight:700; color:${COLORS.textPrimary}; letter-spacing:0.3px;">
                              ${progress.label}
                            </td>
                            <td align="right" style="font-family:${FONT}; font-size:13px; font-weight:700; color:${COLORS.accent};">
                              ${progress.percent}% Complete
                            </td>
                          </tr>
                        </table>

                        <div style="height:14px; line-height:14px; font-size:0;">&nbsp;</div>

                        <!-- Progress bar -->
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLORS.track}; border-radius:8px;">
                          <tr>
                            <td style="padding:0;">
                              <table role="presentation" width="${progress.percent}%" cellpadding="0" cellspacing="0" border="0" style="background-color:${COLORS.accent}; background:linear-gradient(90deg,${COLORS.accent},${COLORS.accentLight}); border-radius:8px;">
                                <tr>
                                  <td style="height:10px; line-height:10px; font-size:0;">&nbsp;</td>
                                </tr>
                              </table>
                            </td>
                          </tr>
                        </table>

                        <div style="height:12px; line-height:12px; font-size:0;">&nbsp;</div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>

            <!-- CTA Button -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" align="center" style="padding:32px 48px 12px 48px;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td class="cta-btn-td" align="center" style="border-radius:10px; background-color:${COLORS.accent}; background:linear-gradient(90deg,${COLORS.accent},${COLORS.accentLight});">
                        <a href="${cta.url}" class="cta-btn-a" style="display:inline-block; padding:14px 32px; font-family:${FONT}; font-size:14px; font-weight:700; color:#0F172A; text-decoration:none; border-radius:10px;">
                          ${cta.text}
                        </a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>

            <!-- Sign off -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="mobile-padding" align="center" style="padding:20px 48px 44px 48px;">
                  <p style="margin:0; padding:0; font-family:${FONT}; font-size:13px; line-height:20px; color:${COLORS.textFaint}; text-align:center;">
                    ${signOff}
                  </p>
                </td>
              </tr>
            </table>

          </td>
        </tr>

        <!-- Spacer -->
        <tr>
          <td style="height:32px; line-height:32px; font-size:0;">&nbsp;</td>
        </tr>

        <!-- Footer -->
        <tr>
          <td align="center" style="padding:0 24px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="font-family:${FONT}; font-size:12px; line-height:20px; color:#5A5A5A;">
                  ${footer.copyright}
                </td>
              </tr>
              <tr>
                <td align="center" style="padding-top:6px; font-family:${FONT}; font-size:12px; line-height:20px; color:#5A5A5A;">
                  <a href="${footer.siteUrl}" style="color:#64748B; text-decoration:underline;">${footer.siteText}</a>
                  &nbsp;&middot;&nbsp;
                  <a href="${footer.unsubscribeUrl}" style="color:#64748B; text-decoration:underline;">${footer.unsubscribeText}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

      </table>
      <!-- End outer container -->

    </td>
  </tr>
</table>

</body>
</html>
`;
};

export default welcomeEmail;