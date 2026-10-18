import { jsPDF } from "jspdf";

/**
 * Format date string safely
 */
function formatDate(dateStr) {
  if (!dateStr) return new Date().toLocaleDateString();
  try {
    const d = new Date(dateStr);
    return isNaN(d.getTime())
      ? new Date().toLocaleDateString()
      : d.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
  } catch {
    return new Date().toLocaleDateString();
  }
}

/**
 * Clean text to standard ASCII/safe characters for default PDF fonts
 */
function sanitizeText(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/[^\x20-\x7E\n]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Generates and downloads a professional, multi-page PDF report of CookVerse user data.
 * @param {Object} data - Full user data payload (from backend export or client fallback)
 * @param {string} fallbackUserName - Fallback user display name
 */
export function generateUserDataPdf(data = {}, fallbackUserName = "Chef") {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  const maxY = pageHeight - 20;

  let y = 16;

  // Extract clean data references
  const profile = data.profile || data.user || {};
  const preferences = data.preferences || profile.preferences || {};
  const dietary = preferences.dietary || preferences;
  const nutrition = preferences.nutritionGoals || profile.nutritionGoals || {};
  const appPrefs = preferences.appPreferences || profile.appPreferences || {};
  const savedRecipes = Array.isArray(data.savedRecipes)
    ? data.savedRecipes
    : profile.savedRecipes || [];
  const customRecipes = Array.isArray(data.customRecipes)
    ? data.customRecipes
    : profile.customRecipes || [];
  const shoppingList = Array.isArray(data.shoppingList)
    ? data.shoppingList
    : profile.shoppingList || [];
  const mealPlan = data.mealPlan || profile.mealPlan || {};
  const scanHistory = Array.isArray(data.scanHistory)
    ? data.scanHistory
    : profile.scanHistory || [];

  const userName = sanitizeText(profile.name || fallbackUserName || "CookVerse Chef");
  const userEmail = sanitizeText(profile.email || "user@cookverse.app");
  const exportDate = formatDate(data.metadata?.exportDate || data.exportDate || new Date());

  // Helper: Check page break
  function ensureSpace(neededHeight) {
    if (y + neededHeight > maxY) {
      doc.addPage();
      y = 18;
      drawRunningHeader();
    }
  }

  // Running small top header on secondary pages
  function drawRunningHeader() {
    doc.setFillColor(255, 146, 46);
    doc.rect(margin, y - 4, 3, 7, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text("COOKVERSE USER DATA REPORT", margin + 6, y);

    doc.setFont("helvetica", "normal");
    doc.text(userName + " • " + exportDate, pageWidth - margin, y, { align: "right" });

    doc.setDrawColor(230, 230, 230);
    doc.setLineWidth(0.3);
    doc.line(margin, y + 3, pageWidth - margin, y + 3);

    y += 9;
  }

  // Section Heading Builder
  function drawSectionTitle(title, subtitle) {
    ensureSpace(16);
    doc.setFillColor(255, 146, 46);
    doc.rect(margin, y, 3.5, 8.5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(30, 30, 30);
    doc.text(title.toUpperCase(), margin + 6, y + 6);

    if (subtitle) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(130, 130, 130);
      doc.text(subtitle, pageWidth - margin, y + 6, { align: "right" });
    }

    doc.setDrawColor(240, 240, 240);
    doc.setLineWidth(0.4);
    doc.line(margin, y + 10, pageWidth - margin, y + 10);

    y += 15;
  }

  // ══════════════ 1. HEADER BANNER ══════════════
  // Dark header banner
  doc.setFillColor(24, 21, 18);
  doc.roundedRect(margin, y, contentWidth, 28, 3, 3, "F");

  // Orange accent left bar
  doc.setFillColor(255, 146, 46);
  doc.roundedRect(margin, y, 4, 28, 2, 2, "F");

  // Title text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text("CookVerse", margin + 10, y + 11);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(200, 190, 180);
  doc.text("Official Personal User Data Export & Activity Report", margin + 10, y + 18);

  // Right-side badge
  doc.setFillColor(45, 36, 28);
  doc.roundedRect(pageWidth - margin - 52, y + 6, 46, 16, 2, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(255, 160, 70);
  doc.text("GENERATED ON", pageWidth - margin - 29, y + 11.5, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(240, 240, 240);
  doc.text(exportDate, pageWidth - margin - 29, y + 17.5, { align: "center" });

  y += 33;

  // ══════════════ 2. PROFILE & METRICS SUMMARY ══════════════
  // Profile box
  doc.setFillColor(248, 249, 250);
  doc.setDrawColor(228, 230, 232);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 22, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(28, 28, 28);
  doc.text(userName, margin + 5, y + 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 100, 100);
  doc.text("Email: " + userEmail, margin + 5, y + 13);
  doc.text(
    "Phone: " + sanitizeText(profile.phone || "Not set"),
    margin + 5,
    y + 18.5
  );

  doc.text(
    "Account Role: " + sanitizeText(profile.role || "user").toUpperCase(),
    margin + 90,
    y + 7
  );
  doc.text(
    "Member Since: " + formatDate(profile.createdAt || profile.memberSince),
    margin + 90,
    y + 13
  );
  doc.text(
    "Platform: CookVerse Web Client",
    margin + 90,
    y + 18.5
  );

  y += 26;

  // KPI Metrics Tiles (4 columns)
  const metrics = [
    { label: "Saved Recipes", value: String(savedRecipes.length) },
    { label: "Custom Recipes", value: String(customRecipes.length) },
    { label: "Shopping Items", value: String(shoppingList.length) },
    { label: "Scanned Products", value: String(scanHistory.length) },
  ];

  const tileW = (contentWidth - 9) / 4;
  metrics.forEach((m, idx) => {
    const tileX = margin + idx * (tileW + 3);
    doc.setFillColor(253, 248, 242);
    doc.setDrawColor(245, 225, 205);
    doc.roundedRect(tileX, y, tileW, 14, 2, 2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(220, 95, 20);
    doc.text(m.value, tileX + tileW / 2, y + 6, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(110, 100, 90);
    doc.text(m.label, tileX + tileW / 2, y + 11, { align: "center" });
  });

  y += 19;

  // ══════════════ 3. DIETARY PREFERENCES & NUTRITION ══════════════
  drawSectionTitle("Dietary & Nutrition Preferences", "Personalized Settings");

  const prefRows = [
    ["Dietary Preference", sanitizeText(dietary.dietaryPreference || "Not specified")],
    [
      "Dietary Exclusions",
      Array.isArray(dietary.dietaryExclusions) && dietary.dietaryExclusions.length > 0
        ? sanitizeText(dietary.dietaryExclusions.join(", "))
        : "None",
    ],
    [
      "Allergies",
      Array.isArray(dietary.allergies) && dietary.allergies.length > 0
        ? sanitizeText(dietary.allergies.join(", "))
        : "None reported",
    ],
    [
      "Favorite Cuisines",
      Array.isArray(dietary.favoriteCuisines) && dietary.favoriteCuisines.length > 0
        ? sanitizeText(dietary.favoriteCuisines.join(", "))
        : "Various cuisines",
    ],
    ["Daily Calorie Goal", sanitizeText(nutrition.dailyCalories || "2000") + " kcal"],
    ["Daily Protein Goal", sanitizeText(nutrition.proteinGoal || "60") + " g"],
    ["Activity Level", sanitizeText(nutrition.activityLevel || "Moderately Active")],
    ["Measurement Units", sanitizeText(appPrefs.measurementUnits || "Metric (kg, g, kcal)")],
  ];

  // 2-column key-value grid
  const halfW = (contentWidth - 6) / 2;
  for (let i = 0; i < prefRows.length; i += 2) {
    ensureSpace(10);
    const item1 = prefRows[i];
    const item2 = prefRows[i + 1];

    // Left Column
    doc.setFillColor(250, 250, 250);
    doc.setDrawColor(235, 235, 235);
    doc.roundedRect(margin, y, halfW, 8.5, 1.5, 1.5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(90, 90, 90);
    doc.text(item1[0] + ":", margin + 3, y + 5.5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(30, 30, 30);
    const val1 = doc.splitTextToSize(item1[1], halfW - 40);
    doc.text(val1[0] || "", margin + 36, y + 5.5);

    // Right Column
    if (item2) {
      const rx = margin + halfW + 6;
      doc.setFillColor(250, 250, 250);
      doc.setDrawColor(235, 235, 235);
      doc.roundedRect(rx, y, halfW, 8.5, 1.5, 1.5, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(90, 90, 90);
      doc.text(item2[0] + ":", rx + 3, y + 5.5);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(30, 30, 30);
      const val2 = doc.splitTextToSize(item2[1], halfW - 40);
      doc.text(val2[0] || "", rx + 36, y + 5.5);
    }

    y += 10.5;
  }

  y += 3;

  // ══════════════ 4. SAVED RECIPES ══════════════
  drawSectionTitle("Saved Recipes (" + savedRecipes.length + ")", "Personal Cookbook");

  if (savedRecipes.length === 0) {
    ensureSpace(10);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(130, 130, 130);
    doc.text("No saved recipes found in your collection.", margin + 2, y + 4);
    y += 9;
  } else {
    // Show up to 12 top saved recipes
    const displayList = savedRecipes.slice(0, 12);
    displayList.forEach((r, idx) => {
      ensureSpace(10);
      doc.setFillColor(idx % 2 === 0 ? 252 : 255, idx % 2 === 0 ? 252 : 255, idx % 2 === 0 ? 253 : 255);
      doc.setDrawColor(240, 240, 240);
      doc.roundedRect(margin, y, contentWidth, 8, 1, 1, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(35, 35, 35);
      const title = sanitizeText(r.title || r.name || "Untitled Recipe");
      doc.text(idx + 1 + ". " + title, margin + 3, y + 5.5);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      const category = sanitizeText(r.category || r.cuisine || "General");
      const time = sanitizeText(r.time || r.cookingTime || "25m");
      const calories = r.calories ? r.calories + " kcal" : "";
      doc.text(
        [category, time, calories].filter(Boolean).join(" • "),
        pageWidth - margin - 3,
        y + 5.5,
        { align: "right" }
      );

      y += 9.5;
    });

    if (savedRecipes.length > 12) {
      ensureSpace(6);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      doc.text(
        "... and " + (savedRecipes.length - 12) + " more saved recipes in your CookVerse account.",
        margin + 4,
        y + 3
      );
      y += 7;
    }
  }

  y += 3;

  // ══════════════ 5. CUSTOM CREATED RECIPES ══════════════
  if (customRecipes.length > 0) {
    drawSectionTitle("Custom Created Recipes (" + customRecipes.length + ")", "Your Creations");

    const displayCustom = customRecipes.slice(0, 10);
    displayCustom.forEach((cr, idx) => {
      ensureSpace(10);
      doc.setFillColor(idx % 2 === 0 ? 253 : 255, idx % 2 === 0 ? 250 : 255, idx % 2 === 0 ? 245 : 255);
      doc.setDrawColor(245, 235, 220);
      doc.roundedRect(margin, y, contentWidth, 8, 1, 1, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(40, 35, 30);
      const title = sanitizeText(cr.title || cr.name || "Custom Recipe");
      doc.text(idx + 1 + ". " + title, margin + 3, y + 5.5);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(120, 110, 100);
      const servings = cr.servings ? cr.servings + " servings" : "";
      const time = sanitizeText(cr.cookTime || cr.time || "");
      doc.text([servings, time].filter(Boolean).join(" • ") || "Created Recipe", pageWidth - margin - 3, y + 5.5, {
        align: "right",
      });

      y += 9.5;
    });

    if (customRecipes.length > 10) {
      ensureSpace(6);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      doc.text(
        "... and " + (customRecipes.length - 10) + " additional custom recipes.",
        margin + 4,
        y + 3
      );
      y += 7;
    }

    y += 3;
  }

  // ══════════════ 6. WEEKLY MEAL PLANNER ══════════════
  const mealPlanDays = Object.keys(mealPlan).filter(
    (k) => mealPlan[k] && typeof mealPlan[k] === "object"
  );
  if (mealPlanDays.length > 0) {
    drawSectionTitle("Weekly Meal Planner", "Scheduled Meals");

    mealPlanDays.slice(0, 7).forEach((day) => {
      const dayData = mealPlan[day];
      const mealsSummary = Object.keys(dayData)
        .map((m) => {
          const item = dayData[m];
          const name = typeof item === "string" ? item : item?.title || item?.name;
          return name ? m + ": " + sanitizeText(name) : null;
        })
        .filter(Boolean)
        .join(" | ");

      if (mealsSummary) {
        ensureSpace(8.5);
        doc.setFillColor(250, 250, 252);
        doc.setDrawColor(235, 235, 240);
        doc.roundedRect(margin, y, contentWidth, 7.5, 1, 1, "FD");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(40, 40, 50);
        doc.text(day.toUpperCase(), margin + 3, y + 5);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);
        doc.setTextColor(100, 100, 110);
        const mealsText = doc.splitTextToSize(mealsSummary, contentWidth - 30);
        doc.text(mealsText[0] || "", margin + 28, y + 5);

        y += 9;
      }
    });

    y += 3;
  }

  // ══════════════ 7. SHOPPING LIST ══════════════
  drawSectionTitle("Shopping List (" + shoppingList.length + ")", "Active Groceries");

  if (shoppingList.length === 0) {
    ensureSpace(10);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(130, 130, 130);
    doc.text("No items currently in your shopping list.", margin + 2, y + 4);
    y += 9;
  } else {
    // Show shopping items in two columns
    const maxItems = Math.min(shoppingList.length, 14);
    for (let i = 0; i < maxItems; i += 2) {
      ensureSpace(8.5);
      const item1 = shoppingList[i];
      const item2 = shoppingList[i + 1];

      // Col 1
      doc.setFillColor(252, 252, 252);
      doc.setDrawColor(240, 240, 240);
      doc.roundedRect(margin, y, halfW, 7.5, 1, 1, "FD");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(40, 40, 40);
      const name1 = sanitizeText(item1.name || item1.title || "Grocery item");
      const cat1 = sanitizeText(item1.category || "");
      doc.text("• " + name1 + (cat1 ? " (" + cat1 + ")" : ""), margin + 3, y + 5);

      // Col 2
      if (item2) {
        const cx2 = margin + halfW + 6;
        doc.setFillColor(252, 252, 252);
        doc.setDrawColor(240, 240, 240);
        doc.roundedRect(cx2, y, halfW, 7.5, 1, 1, "FD");

        const name2 = sanitizeText(item2.name || item2.title || "Grocery item");
        const cat2 = sanitizeText(item2.category || "");
        doc.text("• " + name2 + (cat2 ? " (" + cat2 + ")" : ""), cx2 + 3, y + 5);
      }

      y += 9;
    }

    if (shoppingList.length > 14) {
      ensureSpace(6);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      doc.text(
        "... and " + (shoppingList.length - 14) + " additional grocery items.",
        margin + 4,
        y + 3
      );
      y += 7;
    }
  }

  y += 3;

  // ══════════════ 8. FOOD SCAN & PANTRY HISTORY ══════════════
  if (scanHistory.length > 0) {
    drawSectionTitle("Product Scan History (" + scanHistory.length + ")", "Barcodes & Nutrition");

    scanHistory.slice(0, 8).forEach((scan, idx) => {
      ensureSpace(8.5);
      doc.setFillColor(250, 252, 250);
      doc.setDrawColor(230, 240, 230);
      doc.roundedRect(margin, y, contentWidth, 7.5, 1, 1, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(30, 50, 30);
      const name = sanitizeText(scan.productName || scan.name || "Scanned Food Item");
      doc.text(idx + 1 + ". " + name, margin + 3, y + 5);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(100, 120, 100);
      const grade = scan.grade ? "Grade: " + scan.grade : "";
      const barcode = scan.barcode ? "Barcode: " + scan.barcode : "";
      doc.text([grade, barcode].filter(Boolean).join(" • ") || "Scanned", pageWidth - margin - 3, y + 5, {
        align: "right",
      });

      y += 9;
    });

    y += 3;
  }

  // ══════════════ FOOTERS ON ALL PAGES ══════════════
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // Bottom accent line
    doc.setDrawColor(255, 146, 46);
    doc.setLineWidth(0.6);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    // Left brand footer
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 120, 120);
    doc.text("CookVerse", margin, pageHeight - 7.5);

    doc.setFont("helvetica", "normal");
    doc.text(
      " • AI That Cooks Smarter • Confidential User Data Report",
      margin + 16,
      pageHeight - 7.5
    );

    // Right page number
    doc.text(
      "Page " + p + " of " + totalPages,
      pageWidth - margin,
      pageHeight - 7.5,
      { align: "right" }
    );
  }

  // ══════════════ SAVE AS PDF ══════════════
  const cleanFileName = `CookVerse_Data_Report_${userName.replace(/[^a-z0-9]/gi, "_")}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(cleanFileName);

  return cleanFileName;
}

export default generateUserDataPdf;
