import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Share,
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
  Leaf,
  Info,
  Check,
  X,
  ShieldCheck,
  AlertTriangle,
  BookmarkCheck,
  Sparkles,
} from "lucide-react-native";

import { useTheme } from "../../context/ThemeContext";
import { productService } from "../../services/productService";
import { ScannedProduct } from "../../types";
import { Layout } from "../../constants/Layout";

type ProductTab = "overview" | "nutrition" | "ingredients" | "analysis";

export default function ProductDetailsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { barcode } = useLocalSearchParams<{ barcode: string }>();

  const [activeTab, setActiveTab] = useState<ProductTab>("overview");
  const [product, setProduct] = useState<ScannedProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isHistorySaved, setIsHistorySaved] = useState(false);
  const [imageError, setImageError] = useState(false);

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
        // Record in scan history automatically
        productService.saveProductToHistory(data);
      }
    } finally {
      setIsLoading(false);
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
      setIsSaved(!nextSaved);
    }
  };

  const handleSaveToHistory = async () => {
    if (!product) return;
    setIsHistorySaved(true);
    await productService.saveProductToHistory(product);
    Alert.alert("Saved", `"${product.name}" has been recorded to your scan history.`);
  };

  const handleShare = async () => {
    if (!product) return;
    try {
      await Share.share({
        message: `Check out ${product.name} by ${product.brand} on CookVerse! Barcode: ${product.barcode}`,
      });
    } catch {}
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.topHeader}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#241E1A" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.centerLoadingText, { color: colors.textSecondary }]}>
            Loading product details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.topHeader}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#241E1A" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerLoading}>
          <AlertTriangle size={48} color="#EF4444" />
          <Text style={[styles.notFoundTitle, { color: colors.textPrimary }]}>
            Product Not Found
          </Text>
          <Text style={[styles.notFoundDesc, { color: colors.textSecondary }]}>
            No product details found for barcode: {barcode}
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.returnBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.returnBtnText}>Scan Another Product</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const { nutriments, analysis, dietary, overallAssessment } = product;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      {/* ── Top Bar: Back, Favorite, Share ── */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          style={[styles.headerIconBtn, { backgroundColor: isDark ? "#241E1A" : "#F4ECE1" }]}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleToggleFavorite}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#241E1A" : "#F4ECE1" }]}
          >
            <Heart
              size={18}
              color={isSaved ? "#EF4444" : colors.textPrimary}
              fill={isSaved ? "#EF4444" : "transparent"}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleShare}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#241E1A" : "#F4ECE1" }]}
          >
            <Share2 size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Segmented Tab Control (Screens 5, 6, 7, 8) ── */}
      <View
        style={[
          styles.tabBarWrapper,
          {
            backgroundColor: isDark ? "#1C1815" : "#FFF7EB",
            borderBottomColor: isDark ? "#2B241E" : "#F2E3D0",
          },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabBarScroll}
        >
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab("overview")}
            style={[styles.tabItem, activeTab === "overview" && styles.tabItemActive]}
          >
            <Text
              style={[
                styles.tabItemText,
                { color: activeTab === "overview" ? colors.primary : colors.textSecondary },
                activeTab === "overview" && styles.tabItemTextActive,
              ]}
            >
              Overview
            </Text>
            {activeTab === "overview" && (
              <View style={[styles.tabActiveIndicator, { backgroundColor: colors.primary }]} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab("nutrition")}
            style={[styles.tabItem, activeTab === "nutrition" && styles.tabItemActive]}
          >
            <Text
              style={[
                styles.tabItemText,
                { color: activeTab === "nutrition" ? colors.primary : colors.textSecondary },
                activeTab === "nutrition" && styles.tabItemTextActive,
              ]}
            >
              Nutrition
            </Text>
            {activeTab === "nutrition" && (
              <View style={[styles.tabActiveIndicator, { backgroundColor: colors.primary }]} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab("ingredients")}
            style={[styles.tabItem, activeTab === "ingredients" && styles.tabItemActive]}
          >
            <Text
              style={[
                styles.tabItemText,
                { color: activeTab === "ingredients" ? colors.primary : colors.textSecondary },
                activeTab === "ingredients" && styles.tabItemTextActive,
              ]}
            >
              Ingredients
            </Text>
            {activeTab === "ingredients" && (
              <View style={[styles.tabActiveIndicator, { backgroundColor: colors.primary }]} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setActiveTab("analysis")}
            style={[styles.tabItem, activeTab === "analysis" && styles.tabItemActive]}
          >
            <Text
              style={[
                styles.tabItemText,
                { color: activeTab === "analysis" ? colors.primary : colors.textSecondary },
                activeTab === "analysis" && styles.tabItemTextActive,
              ]}
            >
              Analysis
            </Text>
            {activeTab === "analysis" && (
              <View style={[styles.tabActiveIndicator, { backgroundColor: colors.primary }]} />
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ══════════════════════════════════════════════════════════════
            TAB 1: PRODUCT OVERVIEW (Screen 5 Design)
           ══════════════════════════════════════════════════════════════ */}
        {activeTab === "overview" && (
          <View style={styles.tabContent}>
            {/* Product Image Card */}
            <View
              style={[
                styles.productImageCard,
                {
                  backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                  borderColor: isDark ? "#28231E" : "#EFE6D9",
                },
              ]}
            >
              <Image
                source={
                  !imageError && product.imageUrl
                    ? { uri: product.imageUrl }
                    : require("../../assets/images/recipes/recipe-pasta-card.png")
                }
                style={styles.productImage}
                resizeMode="contain"
                onError={() => setImageError(true)}
              />
            </View>

            {/* Product Meta: Title, Brand, Quantity */}
            <View style={styles.productMetaWrap}>
              <Text style={[styles.productName, { color: colors.textPrimary }]}>
                {product.name}
              </Text>

              <Text style={[styles.productBrand, { color: colors.textSecondary }]}>
                {product.brand}
                {product.quantity ? ` • ${product.quantity}` : ""}
              </Text>

              {/* Source Badge */}
              <View
                style={[
                  styles.sourceBadge,
                  {
                    backgroundColor: isDark ? "rgba(16, 185, 129, 0.15)" : "#ECFDF5",
                    borderColor: isDark ? "rgba(16, 185, 129, 0.3)" : "#A7F3D0",
                  },
                ]}
              >
                <CheckCircle2 size={13} color="#10B981" />
                <Text style={styles.sourceBadgeText}>Found in Open Food Facts</Text>
              </View>
            </View>

            {/* "Why people scan this product?" Card (Matching Screen 5) */}
            <View
              style={[
                styles.whyScanCard,
                {
                  backgroundColor: isDark ? "#211D19" : "#FFF9F0",
                  borderColor: isDark ? "#2D2822" : "#F4E8D7",
                },
              ]}
            >
              <Text style={[styles.whyScanTitle, { color: colors.textPrimary }]}>
                Why people scan this product?
              </Text>

              <View style={styles.whyScanList}>
                <View style={styles.whyScanItem}>
                  <Check size={16} color="#10B981" strokeWidth={2.4} />
                  <Text style={[styles.whyScanItemText, { color: colors.textSecondary }]}>
                    Check ingredients
                  </Text>
                </View>

                <View style={styles.whyScanItem}>
                  <Check size={16} color="#10B981" strokeWidth={2.4} />
                  <Text style={[styles.whyScanItemText, { color: colors.textSecondary }]}>
                    See nutritional information
                  </Text>
                </View>

                <View style={styles.whyScanItem}>
                  <Check size={16} color="#10B981" strokeWidth={2.4} />
                  <Text style={[styles.whyScanItemText, { color: colors.textSecondary }]}>
                    Find if it matches your diet
                  </Text>
                </View>

                <View style={styles.whyScanItem}>
                  <Check size={16} color="#10B981" strokeWidth={2.4} />
                  <Text style={[styles.whyScanItemText, { color: colors.textSecondary }]}>
                    Make informed food choices
                  </Text>
                </View>
              </View>
            </View>

            {/* Quick Tab Jump Tiles */}
            <View style={styles.quickNavRow}>
              <TouchableOpacity
                onPress={() => setActiveTab("nutrition")}
                style={[
                  styles.quickNavTile,
                  {
                    backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                <Flame size={18} color="#FF7200" />
                <Text style={[styles.quickNavTileText, { color: colors.textPrimary }]}>
                  Nutrition
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setActiveTab("ingredients")}
                style={[
                  styles.quickNavTile,
                  {
                    backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                <Wheat size={18} color="#D97706" />
                <Text style={[styles.quickNavTileText, { color: colors.textPrimary }]}>
                  Ingredients
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setActiveTab("analysis")}
                style={[
                  styles.quickNavTile,
                  {
                    backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                <ShieldCheck size={18} color="#10B981" />
                <Text style={[styles.quickNavTileText, { color: colors.textPrimary }]}>
                  Analysis
                </Text>
              </TouchableOpacity>
            </View>

            {/* Bottom Actions: Add to Favorites & Save to History (Matching Screen 5) */}
            <View style={styles.overviewActions}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleToggleFavorite}
                style={[
                  styles.outlineActionBtn,
                  {
                    backgroundColor: isDark ? "#241E1A" : "#FFF7EB",
                    borderColor: isDark ? "#38302A" : "#F4DEC7",
                  },
                ]}
              >
                <Heart
                  size={16}
                  color={isSaved ? "#EF4444" : colors.primary}
                  fill={isSaved ? "#EF4444" : "transparent"}
                />
                <Text style={[styles.outlineActionBtnText, { color: colors.primary }]}>
                  {isSaved ? "Saved to Favorites" : "Add to Favorites"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleSaveToHistory}
                style={[
                  styles.primaryActionBtn,
                  { backgroundColor: isHistorySaved ? "#10B981" : colors.primary },
                ]}
              >
                {isHistorySaved ? (
                  <Check size={16} color="#FFFFFF" strokeWidth={2.4} />
                ) : (
                  <BookmarkCheck size={16} color="#FFFFFF" />
                )}
                <Text style={styles.primaryActionBtnText}>
                  {isHistorySaved ? "Recorded in History" : "Save to History"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ══════════════════════════════════════════════════════════════
            TAB 2: NUTRITIONAL INFORMATION (Screen 6 Design)
           ══════════════════════════════════════════════════════════════ */}
        {activeTab === "nutrition" && (
          <View style={styles.tabContent}>
            <View style={styles.sectionHeaderWrap}>
              <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                Nutritional Information
              </Text>
              <Text style={[styles.sectionSubBasis, { color: colors.textSecondary }]}>
                (per 100 g)
              </Text>
            </View>

            <View
              style={[
                styles.nutrientsListCard,
                {
                  backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                  borderColor: isDark ? "#28231E" : "#EFE6D9",
                },
              ]}
            >
              {/* Row 1: Energy */}
              <View style={[styles.nutrientRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.nutrientLeft}>
                  <Flame size={18} color="#EF4444" />
                  <Text style={[styles.nutrientLabel, { color: colors.textPrimary }]}>Energy</Text>
                </View>
                <Text style={[styles.nutrientValue, { color: colors.textPrimary }]}>
                  {nutriments.energy !== null ? `${nutriments.energy} kcal` : "Not available"}
                </Text>
              </View>

              {/* Row 2: Protein */}
              <View style={[styles.nutrientRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.nutrientLeft}>
                  <Wheat size={18} color="#10B981" />
                  <Text style={[styles.nutrientLabel, { color: colors.textPrimary }]}>Protein</Text>
                </View>
                <Text style={[styles.nutrientValue, { color: colors.textPrimary }]}>
                  {nutriments.protein !== null ? `${nutriments.protein} g` : "Not available"}
                </Text>
              </View>

              {/* Row 3: Carbohydrates */}
              <View style={[styles.nutrientRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.nutrientLeft}>
                  <Sparkles size={18} color="#F59E0B" />
                  <Text style={[styles.nutrientLabel, { color: colors.textPrimary }]}>Carbohydrates</Text>
                </View>
                <Text style={[styles.nutrientValue, { color: colors.textPrimary }]}>
                  {nutriments.carbohydrates !== null ? `${nutriments.carbohydrates} g` : "Not available"}
                </Text>
              </View>

              {/* Row 4: Total Sugars */}
              <View style={[styles.nutrientRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.nutrientLeft}>
                  <Droplet size={18} color="#EC4899" />
                  <Text style={[styles.nutrientLabel, { color: colors.textPrimary }]}>Total Sugars</Text>
                </View>
                <Text style={[styles.nutrientValue, { color: colors.textPrimary }]}>
                  {nutriments.sugars !== null ? `${nutriments.sugars} g` : "Not available"}
                </Text>
              </View>

              {/* Row 5: Total Fat */}
              <View style={[styles.nutrientRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.nutrientLeft}>
                  <Droplet size={18} color="#EAB308" />
                  <Text style={[styles.nutrientLabel, { color: colors.textPrimary }]}>Total Fat</Text>
                </View>
                <Text style={[styles.nutrientValue, { color: colors.textPrimary }]}>
                  {nutriments.fat !== null ? `${nutriments.fat} g` : "Not available"}
                </Text>
              </View>

              {/* Row 6: Saturated Fat */}
              <View style={[styles.nutrientRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.nutrientLeft}>
                  <Droplet size={18} color="#EF4444" />
                  <Text style={[styles.nutrientLabel, { color: colors.textPrimary }]}>Saturated Fat</Text>
                </View>
                <Text style={[styles.nutrientValue, { color: colors.textPrimary }]}>
                  {nutriments.saturatedFat !== null ? `${nutriments.saturatedFat} g` : "Not available"}
                </Text>
              </View>

              {/* Row 7: Fiber */}
              <View style={[styles.nutrientRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.nutrientLeft}>
                  <Leaf size={18} color="#10B981" />
                  <Text style={[styles.nutrientLabel, { color: colors.textPrimary }]}>Fiber</Text>
                </View>
                <Text style={[styles.nutrientValue, { color: colors.textPrimary }]}>
                  {nutriments.fiber !== null ? `${nutriments.fiber} g` : "Not available"}
                </Text>
              </View>

              {/* Row 8: Salt */}
              <View style={[styles.nutrientRow, { borderBottomWidth: 0 }]}>
                <View style={styles.nutrientLeft}>
                  <Info size={18} color="#3B82F6" />
                  <Text style={[styles.nutrientLabel, { color: colors.textPrimary }]}>Salt</Text>
                </View>
                <Text style={[styles.nutrientValue, { color: colors.textPrimary }]}>
                  {nutriments.salt !== null ? `${nutriments.salt} g` : "Not available"}
                </Text>
              </View>
            </View>

            {/* Disclaimer Footer Note (Screen 6) */}
            <View style={styles.disclaimerRow}>
              <Info size={14} color={colors.textSecondary} />
              <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
                Values are per 100 g and may vary by region or product variant.
              </Text>
            </View>
          </View>
        )}

        {/* ══════════════════════════════════════════════════════════════
            TAB 3: INGREDIENTS & ANALYSIS (Screen 7 Design)
           ══════════════════════════════════════════════════════════════ */}
        {activeTab === "ingredients" && (
          <View style={styles.tabContent}>
            {/* Section A: Ingredients */}
            <View style={styles.sectionHeaderWrap}>
              <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                Ingredients
              </Text>
            </View>

            <View
              style={[
                styles.ingredientsCard,
                {
                  backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                  borderColor: isDark ? "#28231E" : "#EFE6D9",
                },
              ]}
            >
              <Text style={[styles.ingredientsText, { color: colors.textSecondary }]}>
                {product.ingredientsText ||
                  "Detailed ingredient list is not available on Open Food Facts for this product. Please refer to packaging."}
              </Text>

              {/* Allergen Pills */}
              {product.allergens && product.allergens.length > 0 && (
                <View style={styles.allergenPillsRow}>
                  {product.allergens.map((alg) => (
                    <View
                      key={alg}
                      style={[
                        styles.allergenPill,
                        {
                          backgroundColor: isDark ? "rgba(234, 88, 12, 0.15)" : "#FFF2EB",
                          borderColor: isDark ? "rgba(234, 88, 12, 0.3)" : "#FED7AA",
                        },
                      ]}
                    >
                      <AlertTriangle size={12} color="#EA580C" />
                      <Text style={[styles.allergenPillText, { color: "#EA580C" }]}>
                        Contains {alg}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Section B: Ingredient Analysis (Screen 7) */}
            <View style={[styles.sectionHeaderWrap, { marginTop: 18 }]}>
              <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                Ingredient Analysis
              </Text>
              <Info size={14} color={colors.textSecondary} />
            </View>

            <View style={styles.analysisCardsStack}>
              {analysis.warnings.map((warn) => {
                const isSuccess = warn.level === "success";
                const isWarning = warn.level === "warning";
                return (
                  <View
                    key={warn.id}
                    style={[
                      styles.analysisCardItem,
                      {
                        backgroundColor: isSuccess
                          ? isDark
                            ? "rgba(16, 185, 129, 0.1)"
                            : "#ECFDF5"
                          : isDark
                          ? "#211A15"
                          : "#FFF8F0",
                        borderColor: isSuccess
                          ? isDark
                            ? "rgba(16, 185, 129, 0.25)"
                            : "#A7F3D0"
                          : isDark
                          ? "#3D2B1F"
                          : "#FCE4CC",
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.analysisCardIconWrap,
                        {
                          backgroundColor: isSuccess
                            ? isDark
                              ? "rgba(16, 185, 129, 0.2)"
                              : "#D1FAE5"
                            : isDark
                            ? "rgba(255, 122, 0, 0.2)"
                            : "#FFEDD5",
                        },
                      ]}
                    >
                      {isSuccess ? (
                        <CheckCircle2 size={16} color="#10B981" />
                      ) : (
                        <AlertTriangle size={16} color="#F97316" />
                      )}
                    </View>
                    <View style={styles.analysisCardTextWrap}>
                      <Text
                        style={[
                          styles.analysisCardTitle,
                          { color: isSuccess ? "#10B981" : colors.textPrimary },
                        ]}
                      >
                        {warn.title}
                      </Text>
                      <Text
                        style={[styles.analysisCardDesc, { color: colors.textSecondary }]}
                      >
                        {warn.description}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ══════════════════════════════════════════════════════════════
            TAB 4: DIETARY SUITABILITY & ANALYSIS (Screen 8 Design)
           ══════════════════════════════════════════════════════════════ */}
        {activeTab === "analysis" && (
          <View style={styles.tabContent}>
            {/* Section A: Overall Assessment Hero Card (Screen 8) */}
            <View style={styles.sectionHeaderWrap}>
              <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                Overall Assessment
              </Text>
            </View>

            <View
              style={[
                styles.overallAssessmentCard,
                {
                  backgroundColor: isDark ? "#281D14" : "#FFF7EB",
                  borderColor: isDark ? "#4A3320" : "#FEE6CD",
                },
              ]}
            >
              <View style={styles.overallAssessmentTopRow}>
                <View
                  style={[
                    styles.overallAssessmentIconWrap,
                    { backgroundColor: isDark ? "rgba(234, 88, 12, 0.2)" : "#FED7AA" },
                  ]}
                >
                  <Leaf size={20} color="#EA580C" />
                </View>
                <View style={styles.overallAssessmentTitleWrap}>
                  <Text style={[styles.overallAssessmentTitle, { color: "#EA580C" }]}>
                    {overallAssessment.title}
                  </Text>
                  <Text
                    style={[styles.overallAssessmentDesc, { color: colors.textSecondary }]}
                  >
                    {overallAssessment.description}
                  </Text>
                </View>
              </View>
            </View>

            {/* Section B: Dietary Compatibility (Screen 8) */}
            <View style={[styles.sectionHeaderWrap, { marginTop: 18 }]}>
              <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                Dietary Compatibility
              </Text>
            </View>

            <View
              style={[
                styles.dietaryListCard,
                {
                  backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                  borderColor: isDark ? "#28231E" : "#EFE6D9",
                },
              ]}
            >
              {/* Vegetarian */}
              <View style={[styles.dietaryRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.dietaryRowLeft}>
                  {dietary.vegetarian.status === "likely_suitable" ? (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#10B981" }]}>
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#EF4444" }]}>
                      <X size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                  <Text style={[styles.dietaryItemName, { color: colors.textPrimary }]}>
                    Vegetarian
                  </Text>
                </View>
                <Text
                  style={[
                    styles.dietaryItemStatusText,
                    {
                      color:
                        dietary.vegetarian.status === "likely_suitable"
                          ? "#10B981"
                          : "#EF4444",
                    },
                  ]}
                >
                  {dietary.vegetarian.label}
                </Text>
              </View>

              {/* Vegan */}
              <View style={[styles.dietaryRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.dietaryRowLeft}>
                  {dietary.vegan.status === "likely_suitable" ? (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#10B981" }]}>
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#EF4444" }]}>
                      <X size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                  <Text style={[styles.dietaryItemName, { color: colors.textPrimary }]}>
                    Vegan
                  </Text>
                </View>
                <View style={styles.dietaryReasonWrap}>
                  <Text
                    style={[
                      styles.dietaryItemStatusText,
                      {
                        color:
                          dietary.vegan.status === "likely_suitable"
                            ? "#10B981"
                            : "#EF4444",
                      },
                    ]}
                  >
                    {dietary.vegan.label}
                  </Text>
                  {dietary.vegan.reason ? (
                    <Text style={[styles.dietaryReasonText, { color: colors.textSecondary }]}>
                      {dietary.vegan.reason}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* Gluten-Free */}
              <View style={[styles.dietaryRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.dietaryRowLeft}>
                  {dietary.glutenFree.status === "likely_suitable" ? (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#10B981" }]}>
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#EF4444" }]}>
                      <X size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                  <Text style={[styles.dietaryItemName, { color: colors.textPrimary }]}>
                    Gluten-Free
                  </Text>
                </View>
                <View style={styles.dietaryReasonWrap}>
                  <Text
                    style={[
                      styles.dietaryItemStatusText,
                      {
                        color:
                          dietary.glutenFree.status === "likely_suitable"
                            ? "#10B981"
                            : "#EF4444",
                      },
                    ]}
                  >
                    {dietary.glutenFree.label}
                  </Text>
                  {dietary.glutenFree.reason ? (
                    <Text style={[styles.dietaryReasonText, { color: colors.textSecondary }]}>
                      {dietary.glutenFree.reason}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* Dairy-Free */}
              <View style={[styles.dietaryRow, { borderBottomColor: isDark ? "#28231E" : "#F5EFE6" }]}>
                <View style={styles.dietaryRowLeft}>
                  {dietary.dairyFree.status === "likely_suitable" ? (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#10B981" }]}>
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#EF4444" }]}>
                      <X size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                  <Text style={[styles.dietaryItemName, { color: colors.textPrimary }]}>
                    Dairy-Free
                  </Text>
                </View>
                <View style={styles.dietaryReasonWrap}>
                  <Text
                    style={[
                      styles.dietaryItemStatusText,
                      {
                        color:
                          dietary.dairyFree.status === "likely_suitable"
                            ? "#10B981"
                            : "#EF4444",
                      },
                    ]}
                  >
                    {dietary.dairyFree.label}
                  </Text>
                  {dietary.dairyFree.reason ? (
                    <Text style={[styles.dietaryReasonText, { color: colors.textSecondary }]}>
                      {dietary.dairyFree.reason}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* Low-Sugar */}
              <View style={[styles.dietaryRow, { borderBottomWidth: 0 }]}>
                <View style={styles.dietaryRowLeft}>
                  {dietary.lowSugar.status === "likely_suitable" ? (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#10B981" }]}>
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  ) : (
                    <View style={[styles.dietaryStatusCircle, { backgroundColor: "#EF4444" }]}>
                      <X size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                  <Text style={[styles.dietaryItemName, { color: colors.textPrimary }]}>
                    Low-Sugar
                  </Text>
                </View>
                <View style={styles.dietaryReasonWrap}>
                  <Text
                    style={[
                      styles.dietaryItemStatusText,
                      {
                        color:
                          dietary.lowSugar.status === "likely_suitable"
                            ? "#10B981"
                            : "#EF4444",
                      },
                    ]}
                  >
                    {dietary.lowSugar.label}
                  </Text>
                  {dietary.lowSugar.reason ? (
                    <Text style={[styles.dietaryReasonText, { color: colors.textSecondary }]}>
                      {dietary.lowSugar.reason}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>

            {/* Transparency Note */}
            <View style={styles.disclaimerRow}>
              <Info size={14} color={colors.textSecondary} />
              <Text style={[styles.disclaimerText, { color: colors.textSecondary }]}>
                Assessments are based on available product information. Always check packaging
                for the latest declarations.
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.sm,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  headerRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tabBarWrapper: {
    borderBottomWidth: 1,
  },
  tabBarScroll: {
    paddingHorizontal: Layout.spacing.base,
    gap: 20,
  },
  tabItem: {
    paddingVertical: 12,
    position: "relative",
  },
  tabItemActive: {},
  tabItemText: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  tabItemTextActive: {
    fontWeight: "800",
  },
  tabActiveIndicator: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2.5,
    borderRadius: 2,
  },
  scrollContent: {
    paddingHorizontal: Layout.spacing.base,
    paddingTop: Layout.spacing.base,
    paddingBottom: Layout.spacing.xxl,
  },
  tabContent: {
    gap: 14,
  },
  productImageCard: {
    width: "100%",
    height: 220,
    borderRadius: Layout.radius.xxl,
    borderWidth: 1,
    padding: Layout.spacing.base,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  productImage: {
    width: "100%",
    height: "100%",
  },
  productMetaWrap: {
    gap: 4,
  },
  productName: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
    lineHeight: 28,
  },
  productBrand: {
    fontSize: 13,
    fontWeight: "600",
  },
  sourceBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    marginTop: 6,
  },
  sourceBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#10B981",
  },
  whyScanCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  whyScanTitle: {
    fontSize: 14,
    fontWeight: "800",
  },
  whyScanList: {
    gap: 8,
  },
  whyScanItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  whyScanItemText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  quickNavRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickNavTile: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
  },
  quickNavTileText: {
    fontSize: 12,
    fontWeight: "700",
  },
  overviewActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  outlineActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
  },
  outlineActionBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  primaryActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 13,
    borderRadius: Layout.radius.xl,
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryActionBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
  sectionHeaderWrap: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  sectionSubBasis: {
    fontSize: 12,
    fontWeight: "600",
  },
  nutrientsListCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    overflow: "hidden",
  },
  nutrientRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  nutrientLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  nutrientLabel: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  nutrientValue: {
    fontSize: 13.5,
    fontWeight: "800",
  },
  disclaimerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingHorizontal: 4,
    marginTop: 4,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
  },
  ingredientsCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  ingredientsText: {
    fontSize: 12.5,
    lineHeight: 19,
    fontWeight: "500",
  },
  allergenPillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 4,
  },
  allergenPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  allergenPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  analysisCardsStack: {
    gap: 10,
  },
  analysisCardItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
  },
  analysisCardIconWrap: {
    width: 32,
    height: 32,
    borderRadius: Layout.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  analysisCardTextWrap: {
    flex: 1,
  },
  analysisCardTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 2,
  },
  analysisCardDesc: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  overallAssessmentCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: 16,
  },
  overallAssessmentTopRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  overallAssessmentIconWrap: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  overallAssessmentTitleWrap: {
    flex: 1,
  },
  overallAssessmentTitle: {
    fontSize: 14.5,
    fontWeight: "800",
    marginBottom: 3,
  },
  overallAssessmentDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  dietaryListCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    overflow: "hidden",
  },
  dietaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  dietaryRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dietaryStatusCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dietaryItemName: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  dietaryReasonWrap: {
    alignItems: "flex-end",
  },
  dietaryItemStatusText: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  dietaryReasonText: {
    fontSize: 10.5,
    marginTop: 1,
  },
  centerLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  centerLoadingText: {
    fontSize: 13,
    fontWeight: "600",
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginTop: 8,
  },
  notFoundDesc: {
    fontSize: 13,
    textAlign: "center",
  },
  returnBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Layout.radius.lg,
    marginTop: 8,
  },
  returnBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
