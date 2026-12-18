import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  Dimensions,
  Animated,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Heart,
  Share2,
  CheckCircle2,
  Flame,
  Wheat,
  Droplet,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Info,
  Copy,
  Check,
  ArrowRight,
  Barcode as BarcodeIcon,
  Leaf,
  Tag,
  FileText,
  RotateCcw,
  Utensils,
  Bot,
} from "lucide-react-native";

import { useTheme } from "../../context/ThemeContext";
import { productService } from "../../services/productService";
import { foodLogService } from "../../services/foodLogService";
import { ScannedProduct } from "../../types";
import IngredientDecoderMobile from "../../components/scanner/IngredientDecoderMobile";
import NutritionAiModal from "../../components/scanner/NutritionAiModal";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type ProductTab = "overview" | "nutrition" | "ingredients" | "alerts";

export default function ProductDetailsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { barcode } = useLocalSearchParams<{ barcode: string }>();

  // State
  const [product, setProduct] = useState<ScannedProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ProductTab>("overview");
  const [isSaved, setIsSaved] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [servingMode, setServingMode] = useState<"serving" | "100g">("serving");
  const [activeServingGrams, setActiveServingGrams] = useState<number>(100);
  const [assessment, setAssessment] = useState<any>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isLoggingFood, setIsLoggingFood] = useState(false);

  // Animated transition
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (barcode) {
      loadProduct(barcode);
    }
  }, [barcode]);

  const loadProduct = async (code: string) => {
    setIsLoading(true);
    try {
      const data = await productService.getProductByBarcode(code);
      if (data) {
        setProduct(data);
        setIsSaved(!!data.isSaved);
        const sGrams = (() => {
          const raw = data.servingSize || data.quantity || "";
          const m = String(raw).match(/(\d+(?:\.\d+)?)\s*(?:g|ml|grams)/i);
          return m ? parseFloat(m[1]) : 100;
        })();
        setActiveServingGrams(sGrams);
        if (data.personalizedAssessment) {
          setAssessment(data.personalizedAssessment);
        } else {
          productService.assessProduct(data, sGrams).then((res) => {
            if (res?.success && res.assessment) {
              setAssessment(res.assessment);
            }
          });
        }
        // Automatically ensure it is in history
        productService.saveProductToHistory(data);
      }
    } finally {
      setIsLoading(false);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleServingChange = async (mode: "serving" | "100g") => {
    setServingMode(mode);
    const targetGrams = mode === "100g" ? 100 : (() => {
      const raw = product?.servingSize || product?.quantity || "";
      const m = String(raw).match(/(\d+(?:\.\d+)?)\s*(?:g|ml|grams)/i);
      return m ? parseFloat(m[1]) : 100;
    })();
    setActiveServingGrams(targetGrams);
    if (product) {
      const res = await productService.assessProduct(product, targetGrams);
      if (res?.success && res.assessment) {
        setAssessment(res.assessment);
      }
    }
  };

  const handleToggleFavorite = async () => {
    if (!product) return;
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    setProduct({ ...product, isSaved: nextSaved });

    try {
      await productService.toggleProductFavorite(product);
    } catch {
      // Revert if error
      setIsSaved(!nextSaved);
    }
  };

  const handleShare = async () => {
    if (!product) return;
    try {
      await Share.share({
        message: `Check out ${product.name} by ${product.brand} on CookVerse! Barcode: ${product.barcode}`,
      });
    } catch {}
  };

  const handleCopyBarcode = () => {
    if (!product) return;
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const handleLogFood = async (mealType: "breakfast" | "lunch" | "snacks" | "dinner" = "snacks") => {
    if (!product || isLoggingFood) return;

    setIsLoggingFood(true);
    const today = new Date().toISOString().slice(0, 10);
    const baseCal = displayCalories ?? 100;
    const basePro = displayProtein ?? 0;
    const baseCarb = displayCarbs ?? 0;
    const baseFat = displayFat ?? 0;

    const rawStatus = String(assessment?.healthVerdict?.status || "").toLowerCase();
    const mappedVerdict =
      rawStatus === "healthy" || rawStatus === "caution" || rawStatus === "alert" || rawStatus === "neutral"
        ? rawStatus
        : "neutral";

    const itemData = {
      name: product.name || product.productName || "Scanned Product",
      brand: product.brand || undefined,
      mealType,
      servingSize: product.servingSize || `${activeServingGrams}g`,
      quantity: 1,
      calories: Math.round(Number(baseCal)),
      protein: Math.round(Number(basePro) * 10) / 10,
      carbs: Math.round(Number(baseCarb) * 10) / 10,
      fat: Math.round(Number(baseFat) * 10) / 10,
      source: "barcode" as const,
      sourceId: product.barcode,
      imageUrl: product.imageUrl || undefined,
      healthVerdict: mappedVerdict as any,
      healthNotes: assessment?.healthVerdict?.verdictReason
        ? [String(assessment.healthVerdict.verdictReason)]
        : [],
    };

    try {
      const res = await foodLogService.addItem(today, itemData);
      if (res.success) {
        Alert.alert(
          "Logged to Diary!",
          `"${itemData.name}" has been logged to today's ${mealType.toUpperCase()} (${itemData.calories} kcal).`
        );
      } else {
        Alert.alert("Notice", res.message || "Failed to log food to diary.");
      }
    } catch {
      Alert.alert("Notice", "Could not log food to diary.");
    } finally {
      setIsLoggingFood(false);
    }
  };

  const promptMealSlotAndLog = () => {
    Alert.alert(
      "Log to Food Diary",
      `Add "${product?.name}" to which meal?`,
      [
        { text: "Breakfast", onPress: () => handleLogFood("breakfast") },
        { text: "Lunch", onPress: () => handleLogFood("lunch") },
        { text: "Snacks", onPress: () => handleLogFood("snacks") },
        { text: "Dinner", onPress: () => handleLogFood("dinner") },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  // ─────────────────────────────────────────────────────────────
  // LOADING STATE
  // ─────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: isDark ? "#12100E" : "#FFFDFC" }]}
        edges={["top", "bottom"]}
      >
        <View style={styles.topHeader}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.centerLoadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.centerLoadingText, { color: colors.textSecondary }]}>
            Loading product details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // NOT FOUND STATE
  // ─────────────────────────────────────────────────────────────
  if (!product) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: isDark ? "#12100E" : "#FFFDFC" }]}
        edges={["top", "bottom"]}
      >
        <View style={styles.topHeader}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.centerLoadingWrap}>
          <View
            style={[
              styles.notFoundIconCircle,
              { backgroundColor: isDark ? "rgba(239, 68, 68, 0.15)" : "#FEE2E2" },
            ]}
          >
            <AlertTriangle size={36} color="#EF4444" />
          </View>

          <Text style={[styles.notFoundTitle, { color: colors.textPrimary }]}>
            Product Not Found
          </Text>
          <Text style={[styles.notFoundDesc, { color: colors.textSecondary }]}>
            No product information found for barcode: {barcode}
          </Text>

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.back()}
            style={[styles.scanAnotherBtn, { backgroundColor: colors.primary, marginTop: 20 }]}
          >
            <RotateCcw size={16} color="#FFFFFF" />
            <Text style={styles.scanAnotherBtnText}>Scan Another Product</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Extract nutritional values per 100g safely (never forcing null to 0)
  const nut = product.nutritionPer100g;
  const calories = nut?.calories ?? product.nutriments?.energy ?? null;
  const protein = nut?.protein ?? product.nutriments?.protein ?? null;
  const carbs = nut?.carbohydrates ?? product.nutriments?.carbohydrates ?? null;
  const sugar = nut?.sugar ?? product.nutriments?.sugars ?? null;
  const totalFat = nut?.totalFat ?? product.nutriments?.fat ?? null;
  const satFat = nut?.saturatedFat ?? product.nutriments?.saturatedFat ?? null;
  const transFat = nut?.transFat ?? product.nutriments?.transFat ?? null;
  const fibre = nut?.fibre ?? product.nutriments?.fiber ?? null;
  const sodium = nut?.sodium ?? product.nutriments?.sodium ?? null;
  const salt = nut?.salt ?? product.nutriments?.salt ?? null;

  // Dynamic values depending on active servingMode
  const displayCalories =
    servingMode === "100g"
      ? calories
      : assessment?.servingInfo?.perServing?.calories ?? (calories ? Math.round((calories * activeServingGrams) / 100) : null);
  const displayProtein =
    servingMode === "100g"
      ? protein
      : assessment?.servingInfo?.perServing?.protein ?? (protein ? Math.round(((protein * activeServingGrams) / 100) * 10) / 10 : null);
  const displayCarbs =
    servingMode === "100g"
      ? carbs
      : assessment?.servingInfo?.perServing?.carbohydrates ?? (carbs ? Math.round(((carbs * activeServingGrams) / 100) * 10) / 10 : null);
  const displaySugar =
    servingMode === "100g"
      ? sugar
      : assessment?.servingInfo?.perServing?.sugar ?? (sugar ? Math.round(((sugar * activeServingGrams) / 100) * 10) / 10 : null);
  const displayFat =
    servingMode === "100g"
      ? totalFat
      : assessment?.servingInfo?.perServing?.totalFat ?? (totalFat ? Math.round(((totalFat * activeServingGrams) / 100) * 10) / 10 : null);

  // Sodium display: convert grams to mg if < 1g
  const formatSodium = (val: number | null) => {
    if (val === null || val === undefined) return "Unavailable";
    if (val < 1) {
      return `${Math.round(val * 1000)} mg`;
    }
    return `${val} g`;
  };

  const formatNutrient = (val: number | null, unit: string = "g") => {
    if (val === null || val === undefined) return "Unavailable";
    return `${val} ${unit}`;
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: isDark ? "#12100E" : "#FFFDFC" }]}
      edges={["top"]}
    >
      {/* ── TOP HEADER (Screens 4 & 5) ── */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsAiModalOpen(true)}
            style={[
              styles.headerAiBtn,
              {
                backgroundColor: isDark ? "rgba(168, 85, 247, 0.15)" : "#F3E8FF",
                borderColor: isDark ? "rgba(168, 85, 247, 0.3)" : "#E9D5FF",
              },
            ]}
          >
            <Sparkles size={14} color="#A855F7" />
            <Text style={styles.headerAiBtnText}>Ask AI</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={promptMealSlotAndLog}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <Utensils size={16} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleShare}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <Share2 size={18} color={colors.textPrimary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleToggleFavorite}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <Heart
              size={18}
              color={isSaved ? "#EF4444" : colors.textPrimary}
              fill={isSaved ? "#EF4444" : "transparent"}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.mainScrollView}
        contentContainerStyle={styles.mainScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* ── PRODUCT CARD HEADER (Screen 4) ── */}
          <View style={styles.productHeroHeader}>
            {/* Left: Thumbnail Image */}
            <View
              style={[
                styles.productImageCard,
                {
                  backgroundColor: isDark ? "#1C1815" : "#F8F4EE",
                  borderColor: isDark ? "#28231E" : "#EFE6D9",
                },
              ]}
            >
              {product.imageUrl && !imageError ? (
                <Image
                  source={{ uri: product.imageUrl }}
                  style={styles.productImage}
                  resizeMode="contain"
                  onError={() => setImageError(true)}
                />
              ) : (
                <Image
                  source={require("../../assets/images/scanner-mascot.png")}
                  style={styles.productImage}
                  resizeMode="contain"
                />
              )}
            </View>

            {/* Right: Product Name, Brand, and Found Badge */}
            <View style={styles.productHeroInfo}>
              {/* Product Found Badge (Screen 4) */}
              <View style={styles.productFoundBadge}>
                <CheckCircle2 size={12} color="#10B981" />
                <Text style={styles.productFoundText}>Product Found</Text>
              </View>

              <Text
                style={[styles.productHeroTitle, { color: colors.textPrimary }]}
                numberOfLines={2}
              >
                {product.name}
              </Text>

              <Text
                style={[styles.productHeroBrand, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {product.brand}
              </Text>
            </View>
          </View>

          {/* Category Tags Row (Screen 4) */}
          {product.categories && product.categories.length > 0 && (
            <View style={styles.categoryPillsRow}>
              {product.categories.slice(0, 4).map((cat, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.categoryPill,
                    {
                      backgroundColor: isDark ? "#1E1A17" : "#F3EBE0",
                      borderColor: isDark ? "#2D2620" : "#E5DACB",
                    },
                  ]}
                >
                  <Text style={[styles.categoryPillText, { color: colors.textSecondary }]}>
                    {cat}
                  </Text>
                </View>
              ))}
              {/* Optional Food Type tag */}
              <View
                style={[
                  styles.categoryPill,
                  {
                    backgroundColor: isDark ? "rgba(255, 114, 0, 0.12)" : "#FFF3E5",
                    borderColor: isDark ? "rgba(255, 114, 0, 0.25)" : "#FBD8B5",
                  },
                ]}
              >
                <Text style={[styles.categoryPillText, { color: colors.primary }]}>
                  {product.quantity || "Processed Food"}
                </Text>
              </View>
            </View>
          )}

          {/* Barcode Row with Copy Icon (Screen 4) */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleCopyBarcode}
            style={[
              styles.barcodeRowCard,
              {
                backgroundColor: isDark ? "#1A1613" : "#F7F2EB",
                borderColor: isDark ? "#28231E" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.barcodeIconWrap}>
              <View style={[styles.stripeMini, { width: 2, height: 16 }]} />
              <View style={[styles.stripeMini, { width: 3, height: 16 }]} />
              <View style={[styles.stripeMini, { width: 1.5, height: 16 }]} />
              <View style={[styles.stripeMini, { width: 3, height: 16 }]} />
              <View style={[styles.stripeMini, { width: 2, height: 16 }]} />
            </View>

            <Text style={[styles.barcodeNumberText, { color: colors.textPrimary }]}>
              {product.barcode}
            </Text>

            <View style={styles.barcodeCopyBtn}>
              {isCopied ? (
                <Check size={14} color="#10B981" />
              ) : (
                <Copy size={14} color={colors.textSecondary} />
              )}
            </View>
          </TouchableOpacity>

          {/* ── PERSONALIZED NUTRITION INTELLIGENCE SUMMARY BANNER ── */}
          <View
            style={[
              styles.personalizedBanner,
              {
                backgroundColor: isDark ? "rgba(255, 114, 0, 0.08)" : "#FFF8F2",
                borderColor: isDark ? "rgba(255, 114, 0, 0.22)" : "#FED7AA",
              },
            ]}
          >
            <View style={styles.personalizedBannerTop}>
              <View style={styles.personalizedBannerTitleRow}>
                <View style={styles.personalizedIconBox}>
                  <Sparkles size={13} color="#FFFFFF" />
                </View>
                <Text style={[styles.personalizedBannerTitle, { color: colors.textPrimary }]}>
                  Personalized Nutrition Intelligence
                </Text>
              </View>

              <View
                style={[
                  styles.verificationBadge,
                  {
                    backgroundColor: product.source?.includes("Verified")
                      ? isDark
                        ? "rgba(16, 185, 129, 0.15)"
                        : "#DCFCE7"
                      : isDark
                      ? "rgba(59, 130, 246, 0.15)"
                      : "#DBEAFE",
                    borderColor: product.source?.includes("Verified")
                      ? "rgba(16, 185, 129, 0.3)"
                      : "rgba(59, 130, 246, 0.3)",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.verificationBadgeText,
                    {
                      color: product.source?.includes("Verified") ? "#10B981" : "#3B82F6",
                    },
                  ]}
                >
                  {assessment?.verificationStatus || product.source || "Product Catalog"}
                </Text>
              </View>
            </View>

            {/* ── PROMINENT HEALTHY / UNHEALTHY CLASSIFICATION CARD ── */}
            {assessment?.healthVerdict && (
              <View
                style={[
                  styles.verdictCard,
                  {
                    backgroundColor:
                      assessment.healthVerdict.status === "unhealthy"
                        ? isDark
                          ? "rgba(239, 68, 68, 0.16)"
                          : "#FEE2E2"
                        : assessment.healthVerdict.status === "caution"
                        ? isDark
                          ? "rgba(245, 158, 11, 0.16)"
                          : "#FEF3C7"
                        : isDark
                        ? "rgba(16, 185, 129, 0.16)"
                        : "#DCFCE7",
                    borderColor:
                      assessment.healthVerdict.status === "unhealthy"
                        ? "rgba(239, 68, 68, 0.45)"
                        : assessment.healthVerdict.status === "caution"
                        ? "rgba(245, 158, 11, 0.45)"
                        : "rgba(16, 185, 129, 0.45)",
                  },
                ]}
              >
                <View
                  style={[
                    styles.verdictIconWrap,
                    {
                      backgroundColor:
                        assessment.healthVerdict.status === "unhealthy"
                          ? "#EF4444"
                          : assessment.healthVerdict.status === "caution"
                          ? "#F59E0B"
                          : "#10B981",
                    },
                  ]}
                >
                  {assessment.healthVerdict.status === "unhealthy" || assessment.healthVerdict.status === "caution" ? (
                    <AlertTriangle size={18} color="#FFFFFF" strokeWidth={2.5} />
                  ) : (
                    <Check size={18} color="#FFFFFF" strokeWidth={3} />
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <View style={styles.verdictTitleRow}>
                    <Text
                      style={[
                        styles.verdictBadgeText,
                        {
                          color:
                            assessment.healthVerdict.status === "unhealthy"
                              ? isDark
                                ? "#FCA5A5"
                                : "#B91C1C"
                              : assessment.healthVerdict.status === "caution"
                              ? isDark
                                ? "#FCD34D"
                                : "#B45309"
                              : isDark
                              ? "#86EFAC"
                              : "#15803D",
                        },
                      ]}
                    >
                      {assessment.healthVerdict.badgeText ||
                        (assessment.healthVerdict.status === "unhealthy" ? "Unhealthy Item" : "Healthy Item")}
                    </Text>

                    {assessment.healthVerdict.score !== undefined && (
                      <View style={styles.healthScorePill}>
                        <Text style={styles.healthScoreText}>
                          Score: {assessment.healthVerdict.score}/100
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.verdictReasonText,
                      { color: isDark ? "rgba(255, 255, 255, 0.88)" : "#374151" },
                    ]}
                  >
                    {assessment.healthVerdict.verdictReason || assessment.healthVerdict.summary}
                  </Text>
                </View>
              </View>
            )}

            <Text style={[styles.personalizedBannerSummary, { color: colors.textPrimary }]}>
              {assessment?.summary || "Evaluated against WHO & public health standards and your health profile."}
            </Text>

            {assessment?.userGoals && assessment.userGoals.length > 0 && (
              <View style={styles.personalizedGoalsRow}>
                <Text style={[styles.goalsLabel, { color: colors.textSecondary }]}>Goals:</Text>
                {assessment.userGoals.map((g: string, i: number) => (
                  <View
                    key={i}
                    style={[
                      styles.goalChip,
                      {
                        backgroundColor: isDark ? "rgba(255, 255, 255, 0.06)" : "#FFFFFF",
                        borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#E5DACB",
                      },
                    ]}
                  >
                    <Text style={[styles.goalChipText, { color: colors.textSecondary }]}>{g}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* ── SERVING SIZE SELECTOR BAR ── */}
          <View
            style={[
              styles.servingSwitchBar,
              {
                backgroundColor: isDark ? "#1A1714" : "#F7F2EB",
                borderColor: isDark ? "#28231E" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.servingSwitchLabelRow}>
              <Flame size={14} color={colors.primary} />
              <Text style={[styles.servingSwitchLabel, { color: colors.textSecondary }]}>
                Basis:
              </Text>
            </View>

            <View style={styles.servingButtonsRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleServingChange("100g")}
                style={[
                  styles.servingBtn,
                  servingMode === "100g" && [styles.servingBtnActive, { backgroundColor: colors.primary }],
                ]}
              >
                <Text
                  style={[
                    styles.servingBtnText,
                    servingMode === "100g" ? styles.servingBtnTextActive : { color: colors.textSecondary },
                  ]}
                >
                  per 100 g / ml
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleServingChange("serving")}
                style={[
                  styles.servingBtn,
                  servingMode === "serving" && [styles.servingBtnActive, { backgroundColor: colors.primary }],
                ]}
              >
                <Text
                  style={[
                    styles.servingBtnText,
                    servingMode === "serving" ? styles.servingBtnTextActive : { color: colors.textSecondary },
                  ]}
                >
                  Serving: {product.servingSize || `${activeServingGrams} g`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── 4 SEGMENTED TABS (Screens 5-8) ── */}
          <View
            style={[
              styles.tabSelectorWrap,
              {
                backgroundColor: isDark ? "#1A1714" : "#F3EBE0",
                borderColor: isDark ? "#28231E" : "#E5DACB",
              },
            ]}
          >
            {(["overview", "nutrition", "ingredients", "alerts"] as ProductTab[]).map((tab) => {
              const isActive = activeTab === tab;
              const labels: Record<ProductTab, string> = {
                overview: "Overview",
                nutrition: "Nutrition",
                ingredients: "Ingredients",
                alerts: "Alerts",
              };

              return (
                <TouchableOpacity
                  key={tab}
                  activeOpacity={0.85}
                  onPress={() => setActiveTab(tab)}
                  style={[
                    styles.tabItemBtn,
                    isActive && [styles.tabItemBtnActive, { backgroundColor: colors.primary }],
                  ]}
                >
                  <Text
                    style={[
                      styles.tabItemText,
                      isActive ? styles.tabItemTextActive : { color: colors.textSecondary },
                    ]}
                  >
                    {labels[tab]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── TAB 1: OVERVIEW (Screen 4 & 5) ── */}
          {activeTab === "overview" && (
            <View style={styles.tabContentContainer}>
              {/* Nutrition Overview Header (Screen 4) */}
              <View style={styles.sectionTitleRow}>
                <Flame size={18} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Nutrition Overview
                </Text>
                <Text style={[styles.sectionSubtitleBasis, { color: colors.textSecondary }]}>
                  ({servingMode === "100g" ? "per 100 g/ml" : `per ${activeServingGrams} g serving`})
                </Text>
              </View>

              {/* 5 Distinct Colored Cards (Screen 4) */}
              <View style={styles.nutritionGridContainer}>
                {/* Top Row: 3 cards */}
                <View style={styles.nutritionRow3}>
                  {/* Card 1: Calories (Red) */}
                  <View
                    style={[
                      styles.nutritionMetricCard,
                      {
                        backgroundColor: isDark ? "#211616" : "#FEF2F2",
                        borderColor: isDark ? "#3B2121" : "#FEE2E2",
                      },
                    ]}
                  >
                    <Flame size={18} color="#EF4444" />
                    <Text style={[styles.metricCardValue, { color: colors.textPrimary }]}>
                      {displayCalories !== null ? `${displayCalories}` : "—"}
                    </Text>
                    <Text style={[styles.metricCardUnit, { color: colors.textSecondary }]}>
                      kcal
                    </Text>
                    <Text style={[styles.metricCardLabel, { color: colors.textSecondary }]}>
                      Calories
                    </Text>
                    {assessment?.classifications?.calories && (
                      <View
                        style={[
                          styles.miniStatusBadge,
                          assessment.classifications.calories.status === "High"
                            ? styles.badgeHigh
                            : assessment.classifications.calories.status === "Low"
                            ? styles.badgeLow
                            : styles.badgeMod,
                        ]}
                      >
                        <Text style={styles.miniStatusText}>
                          {assessment.classifications.calories.status}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Card 2: Protein (Green) */}
                  <View
                    style={[
                      styles.nutritionMetricCard,
                      {
                        backgroundColor: isDark ? "#142119" : "#F0FDF4",
                        borderColor: isDark ? "#1B3826" : "#DCFCE7",
                      },
                    ]}
                  >
                    <Leaf size={18} color="#10B981" />
                    <Text style={[styles.metricCardValue, { color: colors.textPrimary }]}>
                      {displayProtein !== null ? `${displayProtein} g` : "—"}
                    </Text>
                    <Text style={[styles.metricCardLabel, { color: colors.textSecondary }]}>
                      Protein
                    </Text>
                    {assessment?.classifications?.protein && (
                      <View
                        style={[
                          styles.miniStatusBadge,
                          assessment.classifications.protein.status === "High"
                            ? styles.badgeLow
                            : assessment.classifications.protein.status === "Moderate"
                            ? styles.badgeMod
                            : styles.badgeDefault,
                        ]}
                      >
                        <Text style={styles.miniStatusText}>
                          {assessment.classifications.protein.status}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Card 3: Carbs (Amber) */}
                  <View
                    style={[
                      styles.nutritionMetricCard,
                      {
                        backgroundColor: isDark ? "#241D12" : "#FFFBEB",
                        borderColor: isDark ? "#3D2E17" : "#FEF3C7",
                      },
                    ]}
                  >
                    <Wheat size={18} color="#F59E0B" />
                    <Text style={[styles.metricCardValue, { color: colors.textPrimary }]}>
                      {displayCarbs !== null ? `${displayCarbs} g` : "—"}
                    </Text>
                    <Text style={[styles.metricCardLabel, { color: colors.textSecondary }]}>
                      Carbs
                    </Text>
                  </View>
                </View>

                {/* Bottom Row: 2 cards */}
                <View style={styles.nutritionRow2}>
                  {/* Card 4: Sugar (Pink) */}
                  <View
                    style={[
                      styles.nutritionMetricCardWide,
                      {
                        backgroundColor: isDark ? "#24141E" : "#FDF2F8",
                        borderColor: isDark ? "#3D1C30" : "#FCE7F3",
                      },
                    ]}
                  >
                    <Sparkles size={18} color="#EC4899" />
                    <View style={styles.metricTextWrap}>
                      <Text style={[styles.metricCardValueWide, { color: colors.textPrimary }]}>
                        {displaySugar !== null ? `${displaySugar} g` : "—"}
                      </Text>
                      <Text style={[styles.metricCardLabel, { color: colors.textSecondary }]}>
                        Sugar
                      </Text>
                      {assessment?.classifications?.sugar && (
                        <View
                          style={[
                            styles.miniStatusBadge,
                            assessment.classifications.sugar.status === "High"
                              ? styles.badgeHigh
                              : assessment.classifications.sugar.status === "Low"
                              ? styles.badgeLow
                              : styles.badgeMod,
                          ]}
                        >
                          <Text style={styles.miniStatusText}>
                            {assessment.classifications.sugar.status}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {/* Card 5: Total Fat (Blue) */}
                  <View
                    style={[
                      styles.nutritionMetricCardWide,
                      {
                        backgroundColor: isDark ? "#131E2A" : "#EFF6FF",
                        borderColor: isDark ? "#1B2F44" : "#DBEAFE",
                      },
                    ]}
                  >
                    <Droplet size={18} color="#3B82F6" />
                    <View style={styles.metricTextWrap}>
                      <Text style={[styles.metricCardValueWide, { color: colors.textPrimary }]}>
                        {displayFat !== null ? `${displayFat} g` : "—"}
                      </Text>
                      <Text style={[styles.metricCardLabel, { color: colors.textSecondary }]}>
                        Total Fat
                      </Text>
                      {assessment?.classifications?.saturatedFat && (
                        <View
                          style={[
                            styles.miniStatusBadge,
                            assessment.classifications.saturatedFat.status === "High"
                              ? styles.badgeHigh
                              : assessment.classifications.saturatedFat.status === "Low"
                              ? styles.badgeLow
                              : styles.badgeMod,
                          ]}
                        >
                          <Text style={styles.miniStatusText}>
                            Sat: {assessment.classifications.saturatedFat.status}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </View>

              {/* View Full Details CTA Button (Screen 4) */}
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={() => setActiveTab("nutrition")}
                style={[styles.viewDetailsCTA, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.viewDetailsCTAText}>View Full Details</Text>
                <ArrowRight size={17} color="#FFFFFF" strokeWidth={2.5} />
              </TouchableOpacity>

              {/* Product Information Card (Screen 5) */}
              <View style={styles.sectionTitleRow}>
                <ShieldCheck size={18} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Product Information
                </Text>
              </View>

              <View
                style={[
                  styles.infoCardWrapper,
                  {
                    backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                {/* Brand Row */}
                <View style={styles.infoFieldRow}>
                  <Text style={[styles.infoFieldLabel, { color: colors.textSecondary }]}>
                    Brand
                  </Text>
                  <Text style={[styles.infoFieldValue, { color: colors.textPrimary }]}>
                    {product.brand}
                  </Text>
                </View>

                {/* Barcode Row */}
                <View style={[styles.infoFieldRow, styles.infoFieldBorder]}>
                  <Text style={[styles.infoFieldLabel, { color: colors.textSecondary }]}>
                    Barcode
                  </Text>
                  <Text style={[styles.infoFieldValue, { color: colors.textPrimary }]}>
                    {product.barcode}
                  </Text>
                </View>

                {/* Category Row */}
                <View style={[styles.infoFieldRow, styles.infoFieldBorder]}>
                  <Text style={[styles.infoFieldLabel, { color: colors.textSecondary }]}>
                    Category
                  </Text>
                  <Text style={[styles.infoFieldValue, { color: colors.textPrimary }]}>
                    {product.categories && product.categories.length > 0
                      ? product.categories.slice(0, 3).join(", ")
                      : "General Food Product"}
                  </Text>
                </View>

                {/* Labels Chips Row */}
                {product.labels && product.labels.length > 0 && (
                  <View style={[styles.infoFieldRow, styles.infoFieldBorder]}>
                    <Text style={[styles.infoFieldLabel, { color: colors.textSecondary }]}>
                      Labels
                    </Text>
                    <View style={styles.infoChipsWrap}>
                      {product.labels.slice(0, 3).map((lbl, i) => (
                        <View
                          key={i}
                          style={[
                            styles.labelMiniChip,
                            { backgroundColor: isDark ? "rgba(16, 185, 129, 0.15)" : "#DCFCE7" },
                          ]}
                        >
                          <Text style={styles.labelMiniChipText}>{lbl}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Food Type Row */}
                <View style={[styles.infoFieldRow, styles.infoFieldBorder]}>
                  <Text style={[styles.infoFieldLabel, { color: colors.textSecondary }]}>
                    Food Type
                  </Text>
                  <View
                    style={[
                      styles.foodTypeChip,
                      { backgroundColor: isDark ? "rgba(255, 114, 0, 0.15)" : "#FFF3E5" },
                    ]}
                  >
                    <Text style={[styles.foodTypeChipText, { color: colors.primary }]}>
                      {product.quantity ? `Packaged Food (${product.quantity})` : "Packaged Product"}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Overall Assessment Banner */}
              {product.overallAssessment && (
                <View
                  style={[
                    styles.assessmentCard,
                    {
                      backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                      borderColor: isDark ? "#28231E" : "#EFE6D9",
                    },
                  ]}
                >
                  <View style={styles.assessmentHeaderRow}>
                    <Sparkles size={16} color={colors.primary} />
                    <Text style={[styles.assessmentTitle, { color: colors.textPrimary }]}>
                      {product.overallAssessment.title || "Product Assessment"}
                    </Text>
                  </View>
                  <Text style={[styles.assessmentDesc, { color: colors.textSecondary }]}>
                    {product.overallAssessment.description}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* ── TAB 2: NUTRITION TABLE (Screen 6) ── */}
          {activeTab === "nutrition" && (
            <View style={styles.tabContentContainer}>
              <View style={styles.sectionTitleRow}>
                <Flame size={18} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Nutrition & Personal Thresholds
                </Text>
                <Text style={[styles.sectionSubtitleBasis, { color: colors.textSecondary }]}>
                  ({servingMode === "100g" ? "per 100 g/ml" : `per ${activeServingGrams} g serving`})
                </Text>
              </View>

              <View
                style={[
                  styles.nutritionTableCard,
                  {
                    backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                {[
                  {
                    label: "Calories / Energy",
                    val100: calories !== null ? `${calories} kcal` : "Unavailable",
                    valServing: displayCalories !== null ? `${displayCalories} kcal` : "Unavailable",
                    classItem: assessment?.classifications?.calories,
                    basis: "WHO 2,000 kcal benchmark",
                  },
                  {
                    label: "Total Sugars",
                    val100: formatNutrient(sugar),
                    valServing: formatNutrient(displaySugar),
                    classItem: assessment?.classifications?.sugar,
                    basis: "WHO 2015: <10% (ideally <5%) daily energy",
                  },
                  {
                    label: "Saturated Fat",
                    val100: formatNutrient(satFat),
                    valServing: assessment?.servingInfo?.perServing?.saturatedFat ? `${assessment.servingInfo.perServing.saturatedFat} g` : formatNutrient(satFat),
                    classItem: assessment?.classifications?.saturatedFat,
                    basis: "WHO Guidance: <10% total calories",
                  },
                  {
                    label: "Total Fat",
                    val100: formatNutrient(totalFat),
                    valServing: formatNutrient(displayFat),
                    classItem: null,
                    basis: "General dietary reference",
                  },
                  {
                    label: "Sodium",
                    val100: formatSodium(sodium),
                    valServing: assessment?.servingInfo?.perServing?.sodium ? `${assessment.servingInfo.perServing.sodium} mg` : formatSodium(sodium),
                    classItem: assessment?.classifications?.sodium,
                    basis: "WHO 2012: <2,000 mg/day (5g salt)",
                  },
                  {
                    label: "Salt",
                    val100: formatNutrient(salt),
                    valServing: salt !== null ? `${Math.round(((salt * activeServingGrams) / 100) * 100) / 100} g` : "Unavailable",
                    classItem: null,
                    basis: "1 g Salt ≈ 400 mg Sodium",
                  },
                  {
                    label: "Protein",
                    val100: formatNutrient(protein),
                    valServing: formatNutrient(displayProtein),
                    classItem: assessment?.classifications?.protein,
                    basis: "WHO/EFSA standard benchmark",
                  },
                  {
                    label: "Carbohydrates",
                    val100: formatNutrient(carbs),
                    valServing: formatNutrient(displayCarbs),
                    classItem: null,
                    basis: "General dietary reference",
                  },
                  {
                    label: "Dietary Fibre",
                    val100: formatNutrient(fibre),
                    valServing: assessment?.servingInfo?.perServing?.fiber ? `${assessment.servingInfo.perServing.fiber} g` : formatNutrient(fibre),
                    classItem: assessment?.classifications?.fiber,
                    basis: "WHO Daily benchmark: ≥25 g/day",
                  },
                ].map((row, idx, arr) => (
                  <View
                    key={row.label}
                    style={[
                      styles.tableRow,
                      idx !== arr.length - 1 && [
                        styles.tableRowDivider,
                        { borderBottomColor: isDark ? "#26211C" : "#EFE6D9" },
                      ],
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.tableRowLabel, { color: colors.textPrimary, fontWeight: "700" }]}>
                        {row.label}
                      </Text>
                      <Text style={{ fontSize: 9.5, color: colors.textSecondary, marginTop: 1 }}>
                        {row.basis}
                      </Text>
                    </View>

                    <View style={{ alignItems: "flex-end" }}>
                      <Text
                        style={[
                          styles.tableRowValue,
                          { color: colors.textPrimary, fontWeight: "800" },
                        ]}
                      >
                        {servingMode === "100g" ? row.val100 : row.valServing}
                      </Text>
                      {row.classItem && (
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 }}>
                          <Text style={{ fontSize: 9, color: colors.textSecondary }}>
                            Limit: {row.classItem.configuredThreshold}{row.classItem.unit}
                          </Text>
                          <View
                            style={[
                              styles.miniStatusBadge,
                              { marginTop: 0 },
                              row.classItem.status === "High"
                                ? styles.badgeHigh
                                : row.classItem.status === "Low"
                                ? styles.badgeLow
                                : styles.badgeMod,
                            ]}
                          >
                            <Text style={styles.miniStatusText}>{row.classItem.status}</Text>
                          </View>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>

              {/* WHO Sugar & Sodium Educational Box */}
              <View
                style={[
                  styles.sugarGuidanceBox,
                  {
                    backgroundColor: isDark ? "#231B15" : "#FFF7EB",
                    borderColor: isDark ? "#38291F" : "#FED7AA",
                  },
                ]}
              >
                <View style={styles.sugarGuidanceTitleRow}>
                  <Info size={14} color={colors.primary} />
                  <Text style={[styles.sugarGuidanceTitle, { color: colors.textPrimary }]}>
                    Sugar & Public Health Guidance
                  </Text>
                </View>
                <Text style={[styles.sugarGuidanceText, { color: colors.textSecondary }]}>
                  Packaged food labels report Total Sugars without distinguishing free or added sugars. CookVerse never claims that total sugar is identical to free sugar. Public-health guidance (WHO 2015) recommends reducing free sugars to &lt;10% (&lt;50g for 2,000 kcal diet) and ideally &lt;5% of daily energy.
                </Text>
                <Text style={[styles.sugarGuidanceDisclaimer, { color: colors.textSecondary }]}>
                  * CookVerse thresholds are personalized screening aids and do not constitute clinical or medical prescriptions.
                </Text>
              </View>
            </View>
          )}

          {/* ── TAB 3: INGREDIENTS & ALLERGENS (Screen 7) ── */}
          {activeTab === "ingredients" && (
            <View style={styles.tabContentContainer}>
              {/* Goal-Aligned Ingredient Observations */}
              {assessment?.ingredientsAnalysis?.highlights && assessment.ingredientsAnalysis.highlights.length > 0 && (
                <View
                  style={[
                    styles.goalHighlightsWrap,
                    {
                      backgroundColor: isDark ? "rgba(255, 114, 0, 0.08)" : "#FFF8F2",
                      borderColor: isDark ? "rgba(255, 114, 0, 0.22)" : "#FED7AA",
                    },
                  ]}
                >
                  <View style={styles.goalHighlightsHeader}>
                    <Sparkles size={14} color={colors.primary} />
                    <Text style={[styles.goalHighlightsTitle, { color: colors.textPrimary }]}>
                      Goal-Aligned Ingredient Observations
                    </Text>
                  </View>
                  {assessment.ingredientsAnalysis.highlights.map((h: any, idx: number) => (
                    <View
                      key={idx}
                      style={[
                        styles.goalHighlightItem,
                        {
                          backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                          borderColor: isDark ? "#28231E" : "#EFE6D9",
                        },
                      ]}
                    >
                      <View style={styles.goalHighlightTop}>
                        <Text style={[styles.goalHighlightName, { color: colors.textPrimary }]}>
                          {h.type.replace("_", " ").toUpperCase()}
                        </Text>
                        <Text style={[styles.goalHighlightGoal, { color: colors.primary }]}>
                          Goal: {h.relatedGoal}
                        </Text>
                      </View>
                      <Text style={[styles.goalHighlightDesc, { color: colors.textSecondary }]}>
                        {h.explanation}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Ingredient Decoder Mobile */}
              <IngredientDecoderMobile
                ingredientsText={product.ingredients || product.ingredientsText || ""}
              />


              {/* Emulsifiers & Additives Note */}
              <View
                style={[
                  styles.additivesNoteCard,
                  {
                    backgroundColor: isDark ? "#231B15" : "#FFF7EB",
                    borderColor: isDark ? "#38291F" : "#F4DEC7",
                  },
                ]}
              >
                <Sparkles size={16} color={colors.primary} />
                <Text style={[styles.additivesNoteText, { color: colors.primary }]}>
                  Contains food additives, flavouring substances, or emulsifiers.
                </Text>
              </View>

              {/* Allergens Section */}
              <View style={[styles.sectionTitleRow, { marginTop: 22 }]}>
                <AlertTriangle size={18} color="#F59E0B" />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Allergens
                </Text>
              </View>

              <View
                style={[
                  styles.allergensCard,
                  {
                    backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                {product.allergens && product.allergens.length > 0 ? (
                  <View style={styles.allergensChipsContainer}>
                    {product.allergens.map((item, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.allergenBadgePill,
                          {
                            backgroundColor: isDark ? "rgba(245, 158, 11, 0.15)" : "#FEF3C7",
                            borderColor: isDark ? "rgba(245, 158, 11, 0.3)" : "#FDE68A",
                          },
                        ]}
                      >
                        <Wheat size={13} color="#F59E0B" />
                        <Text style={styles.allergenBadgeText}>{item}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={[styles.noAllergensText, { color: colors.textSecondary }]}>
                    No declared allergens reported for this item.
                  </Text>
                )}

                <View style={styles.disclaimerWarningRow}>
                  <Info size={13} color={colors.textSecondary} />
                  <Text style={[styles.disclaimerWarningText, { color: colors.textSecondary }]}>
                    Always check the physical product packaging for the latest allergen information and facility traces.
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* ── TAB 4: LABELS & CATEGORIES (Screen 8) ── */}
          {activeTab === "alerts" && (
            <View style={styles.tabContentContainer}>
              <View style={styles.sectionTitleRow}>
                <Tag size={18} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                  Labels & Categories
                </Text>
              </View>

              {/* Product Labels */}
              <View
                style={[
                  styles.labelsGroupCard,
                  {
                    backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                <Text style={[styles.groupSectionHeading, { color: colors.textSecondary }]}>
                  Product Labels
                </Text>

                <View style={styles.labelsChipsRow}>
                  {product.labels && product.labels.length > 0 ? (
                    product.labels.map((lbl, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.labelBadge,
                          {
                            backgroundColor: isDark ? "rgba(16, 185, 129, 0.15)" : "#DCFCE7",
                            borderColor: isDark ? "rgba(16, 185, 129, 0.3)" : "#BBF7D0",
                          },
                        ]}
                      >
                        <Leaf size={13} color="#10B981" />
                        <Text style={styles.labelBadgeText}>{lbl}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
                      No specific packaging labels registered.
                    </Text>
                  )}

                  {/* Dietary chips if applicable */}
                  {product.dietary?.vegetarian?.status === "likely_suitable" && (
                    <View
                      style={[
                        styles.labelBadge,
                        {
                          backgroundColor: isDark ? "rgba(16, 185, 129, 0.15)" : "#DCFCE7",
                          borderColor: isDark ? "rgba(16, 185, 129, 0.3)" : "#BBF7D0",
                        },
                      ]}
                    >
                      <Leaf size={13} color="#10B981" />
                      <Text style={styles.labelBadgeText}>Vegetarian</Text>
                    </View>
                  )}
                </View>

                {/* Product Categories */}
                <Text
                  style={[
                    styles.groupSectionHeading,
                    { color: colors.textSecondary, marginTop: 18 },
                  ]}
                >
                  Product Categories
                </Text>

                <View style={styles.labelsChipsRow}>
                  {product.categories && product.categories.length > 0 ? (
                    product.categories.map((cat, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.categoryBadge,
                          {
                            backgroundColor: isDark ? "#241E1A" : "#F3EBE0",
                            borderColor: isDark ? "#38302A" : "#E5DACB",
                          },
                        ]}
                      >
                        <Text style={[styles.categoryBadgeText, { color: colors.textPrimary }]}>
                          {cat}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
                      No category tags recorded.
                    </Text>
                  )}
                </View>
              </View>

              {/* Open Food Facts Disclaimer Card (Screen 8) */}
              <View
                style={[
                  styles.disclaimerCard,
                  {
                    backgroundColor: isDark ? "#171412" : "#F7F3EC",
                    borderColor: isDark ? "#28231E" : "#E8DED1",
                  },
                ]}
              >
                <Info size={18} color={colors.textSecondary} style={{ marginTop: 2 }} />
                <Text style={[styles.disclaimerCardText, { color: colors.textSecondary }]}>
                  This information is provided by Open Food Facts and may be incomplete. Always check the product packaging for the most accurate and up-to-date information.
                </Text>
              </View>
            </View>
          )}

          {/* ── BOTTOM ACTIONS: LOG TO DIARY & SCAN ANOTHER ── */}
          <View style={styles.bottomButtonsRow}>
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={promptMealSlotAndLog}
              disabled={isLoggingFood}
              style={[
                styles.bottomLogDiaryBtn,
                {
                  backgroundColor: isDark ? "rgba(255, 146, 46, 0.15)" : "#FFF7ED",
                  borderColor: isDark ? "rgba(255, 146, 46, 0.35)" : "#FFEDD5",
                },
              ]}
            >
              {isLoggingFood ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <>
                  <Utensils size={16} color={colors.primary} strokeWidth={2.4} />
                  <Text style={[styles.bottomLogDiaryText, { color: colors.primary }]}>
                    Log to Food Diary
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => router.back()}
              style={[styles.bottomScanAnotherBtn, { backgroundColor: colors.primary }]}
            >
              <RotateCcw size={16} color="#FFFFFF" strokeWidth={2.4} />
              <Text style={styles.bottomScanAnotherText}>Scan Another</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>

      {/* ── AI NUTRITIONIST ASSISTANT MODAL ── */}
      <NutritionAiModal
        visible={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        product={product}
        healthGoals={assessment?.userGoals || []}
      />
    </SafeAreaView>
  );
}

// ─────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  headerAiBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 19,
    borderWidth: 1,
  },
  headerAiBtnText: {
    color: "#A855F7",
    fontSize: 12.5,
    fontWeight: "700",
  },
  headerRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  mainScrollView: {
    flex: 1,
  },
  mainScrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  // Product Hero Header (Screen 4)
  productHeroHeader: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 14,
  },
  productImageCard: {
    width: 86,
    height: 86,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  productImage: {
    width: "88%",
    height: "88%",
  },
  productHeroInfo: {
    flex: 1,
    justifyContent: "center",
  },
  productFoundBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginBottom: 6,
  },
  productFoundText: {
    color: "#10B981",
    fontSize: 11,
    fontWeight: "700",
  },
  productHeroTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
    lineHeight: 22,
    marginBottom: 4,
  },
  productHeroBrand: {
    fontSize: 12.5,
    fontWeight: "500",
  },

  // Category Pills
  categoryPillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  categoryPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: "600",
  },

  // Barcode Row Card
  barcodeRowCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 18,
    gap: 8,
  },
  barcodeIconWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  stripeMini: {
    backgroundColor: "#FF7200",
    borderRadius: 1,
  },
  barcodeNumberText: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.2,
    flex: 1,
  },
  barcodeCopyBtn: {
    padding: 4,
  },

  // 4 Tabs (Screens 5-8)
  tabSelectorWrap: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    marginBottom: 20,
  },
  tabItemBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  tabItemBtnActive: {
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  tabItemText: {
    fontSize: 12,
    fontWeight: "700",
  },
  tabItemTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  // Tab Content Container
  tabContentContainer: {
    width: "100%",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  sectionSubtitleBasis: {
    fontSize: 12,
    fontWeight: "500",
  },

  // 5 Nutrition Metric Cards (Screen 4)
  nutritionGridContainer: {
    gap: 10,
    marginBottom: 18,
  },
  nutritionRow3: {
    flexDirection: "row",
    gap: 10,
  },
  nutritionRow2: {
    flexDirection: "row",
    gap: 10,
  },
  nutritionMetricCard: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  metricCardValue: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 6,
  },
  metricCardUnit: {
    fontSize: 10,
    fontWeight: "600",
  },
  metricCardLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  nutritionMetricCardWide: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
  },
  metricTextWrap: {
    flex: 1,
  },
  metricCardValueWide: {
    fontSize: 16,
    fontWeight: "800",
  },

  // CTA Button (Screen 4)
  viewDetailsCTA: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 24,
    gap: 8,
    marginBottom: 24,
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  viewDetailsCTAText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "800",
  },

  // Product Info Card (Screen 5)
  infoCardWrapper: {
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  infoFieldRow: {
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  infoFieldBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(150, 150, 150, 0.15)",
  },
  infoFieldLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  infoFieldValue: {
    fontSize: 13,
    fontWeight: "700",
    maxWidth: "60%",
    textAlign: "right",
  },
  infoChipsWrap: {
    flexDirection: "row",
    gap: 6,
  },
  labelMiniChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  labelMiniChipText: {
    color: "#10B981",
    fontSize: 11,
    fontWeight: "700",
  },
  foodTypeChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  foodTypeChipText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // Assessment Banner
  assessmentCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  assessmentHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  assessmentTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  assessmentDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },

  // Nutrition Table (Screen 6)
  nutritionTableCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
    marginBottom: 12,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  tableRowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tableRowLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  tableRowValue: {
    fontSize: 13,
    fontWeight: "700",
  },
  nutritionNote: {
    fontSize: 11,
    lineHeight: 16,
    paddingHorizontal: 4,
    marginBottom: 20,
  },

  // Ingredients Tab (Screen 7)
  ingredientsCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  ingredientsFullText: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "500",
  },
  additivesNoteCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 8,
    marginBottom: 10,
  },
  additivesNoteText: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  allergensCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  allergensChipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  allergenBadgePill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  allergenBadgeText: {
    color: "#F59E0B",
    fontSize: 12,
    fontWeight: "700",
  },
  noAllergensText: {
    fontSize: 12.5,
    fontStyle: "italic",
    marginBottom: 12,
  },
  disclaimerWarningRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(150, 150, 150, 0.15)",
    paddingTop: 10,
  },
  disclaimerWarningText: {
    fontSize: 11,
    lineHeight: 15,
    flex: 1,
  },

  // Labels & Categories Tab (Screen 8)
  labelsGroupCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  groupSectionHeading: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  labelsChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  labelBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
    gap: 6,
  },
  labelBadgeText: {
    color: "#10B981",
    fontSize: 12,
    fontWeight: "700",
  },
  categoryBadge: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  noDataText: {
    fontSize: 12,
    fontStyle: "italic",
  },
  disclaimerCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    marginBottom: 20,
  },
  disclaimerCardText: {
    fontSize: 11.5,
    lineHeight: 16,
    flex: 1,
  },

  // Healthy / Unhealthy Verdict Card
  verdictCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 12,
    marginBottom: 6,
  },
  verdictIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  verdictTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  verdictBadgeText: {
    fontSize: 13.5,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  healthScorePill: {
    backgroundColor: "rgba(0, 0, 0, 0.25)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  healthScoreText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  verdictReasonText: {
    fontSize: 12,
    lineHeight: 17,
  },

  // Bottom Buttons
  bottomButtonsRow: {
    gap: 10,
    marginTop: 14,
  },
  bottomLogDiaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 24,
    gap: 8,
    borderWidth: 1.5,
  },
  bottomLogDiaryText: {
    fontSize: 14.5,
    fontWeight: "800",
  },

  // Scan Another CTA
  bottomScanAnotherBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 24,
    gap: 8,
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  bottomScanAnotherText: {
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "800",
  },

  // Not Found State
  centerLoadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  centerLoadingText: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 12,
  },
  notFoundIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },
  notFoundDesc: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  scanAnotherBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 24,
    gap: 8,
  },
  scanAnotherBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  // Personalized Nutrition Intelligence Styles
  personalizedBanner: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  personalizedBannerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  personalizedBannerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  personalizedIconBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: "#FF7200",
    alignItems: "center",
    justifyContent: "center",
  },
  personalizedBannerTitle: {
    fontSize: 12.5,
    fontWeight: "800",
  },
  verificationBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    borderWidth: 1,
  },
  verificationBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  personalizedBannerSummary: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "500",
    marginBottom: 8,
  },
  personalizedGoalsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 5,
  },
  goalsLabel: {
    fontSize: 11,
    fontWeight: "700",
  },
  goalChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  goalChipText: {
    fontSize: 10.5,
    fontWeight: "600",
  },
  servingSwitchBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  servingSwitchLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  servingSwitchLabel: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  servingButtonsRow: {
    flexDirection: "row",
    gap: 6,
  },
  servingBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  servingBtnActive: {
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  servingBtnText: {
    fontSize: 11,
    fontWeight: "600",
  },
  servingBtnTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  miniStatusBadge: {
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    alignSelf: "center",
  },
  badgeLow: {
    backgroundColor: "rgba(16, 185, 129, 0.15)",
  },
  badgeMod: {
    backgroundColor: "rgba(245, 158, 11, 0.15)",
  },
  badgeHigh: {
    backgroundColor: "rgba(239, 68, 68, 0.15)",
  },
  badgeDefault: {
    backgroundColor: "rgba(150, 150, 150, 0.15)",
  },
  miniStatusText: {
    fontSize: 9.5,
    fontWeight: "800",
  },
  sugarGuidanceBox: {
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    marginTop: 12,
  },
  sugarGuidanceTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  sugarGuidanceTitle: {
    fontSize: 12,
    fontWeight: "800",
  },
  sugarGuidanceText: {
    fontSize: 11,
    lineHeight: 15,
  },
  sugarGuidanceDisclaimer: {
    fontSize: 9.5,
    fontStyle: "italic",
    marginTop: 4,
    opacity: 0.75,
  },
  goalHighlightsWrap: {
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  goalHighlightsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  goalHighlightsTitle: {
    fontSize: 12,
    fontWeight: "800",
  },
  goalHighlightItem: {
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    marginBottom: 6,
  },
  goalHighlightTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  goalHighlightName: {
    fontSize: 11,
    fontWeight: "800",
  },
  goalHighlightGoal: {
    fontSize: 10,
    fontWeight: "700",
  },
  goalHighlightDesc: {
    fontSize: 10.5,
    marginTop: 3,
    lineHeight: 14,
  },
});
