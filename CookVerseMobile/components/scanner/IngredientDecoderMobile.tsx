import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import {
  Sparkles,
  Info,
  ChevronDown,
  ChevronUp,
  BookOpen,
  FileText,
  ShieldCheck,
  HelpCircle,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { decodeAllIngredients, DecodedIngredientItem } from "../../utils/ingredientDecoder";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface IngredientDecoderMobileProps {
  ingredientsText: string;
}

export default function IngredientDecoderMobile({
  ingredientsText,
}: IngredientDecoderMobileProps) {
  const { colors, isDark } = useTheme();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"decoded" | "raw">("decoded");

  const decodedIngredients = useMemo(() => {
    return decodeAllIngredients(ingredientsText);
  }, [ingredientsText]);

  const matchedCount = useMemo(() => {
    return decodedIngredients.filter((i) => i.matched).length;
  }, [decodedIngredients]);

  const toggleExpand = (idx: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex((prev) => (prev === idx ? null : idx));
  };

  if (!ingredientsText || decodedIngredients.length === 0) {
    return (
      <View
        style={[
          styles.emptyCard,
          {
            backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
            borderColor: isDark ? "#28231E" : "#EFE6D9",
          },
        ]}
      >
        <BookOpen size={24} color={colors.primary} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
          No ingredients reported
        </Text>
        <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
          Ingredient list not available in the database. Please check physical packaging.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header & View Mode Switcher */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={[styles.iconPill, { backgroundColor: `${colors.primary}20` }]}>
            <Sparkles size={14} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
              INGREDIENTS DECODED
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.primary }]}>
              {matchedCount} of {decodedIngredients.length} ingredients explained
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.toggleContainer,
            { backgroundColor: isDark ? "#181411" : "#F4EFE6" },
          ]}
        >
          <TouchableOpacity
            onPress={() => setViewMode("decoded")}
            style={[
              styles.toggleBtn,
              viewMode === "decoded" && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              style={[
                styles.toggleText,
                { color: viewMode === "decoded" ? "#000000" : colors.textSecondary },
              ]}
            >
              Decoded
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setViewMode("raw")}
            style={[
              styles.toggleBtn,
              viewMode === "raw" && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              style={[
                styles.toggleText,
                { color: viewMode === "raw" ? "#000000" : colors.textSecondary },
              ]}
            >
              Raw
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Raw View */}
      {viewMode === "raw" ? (
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
              borderColor: isDark ? "#28231E" : "#EFE6D9",
            },
          ]}
        >
          <Text style={[styles.rawText, { color: colors.textPrimary }]}>
            {ingredientsText}
          </Text>
        </View>
      ) : (
        /* Decoded List */
        <View style={styles.list}>
          {decodedIngredients.map((item, idx) => {
            const isExpanded = expandedIndex === idx;

            return (
              <View
                key={`${item.rawName}-${idx}`}
                style={[
                  styles.itemCard,
                  {
                    backgroundColor: isDark
                      ? isExpanded
                        ? "#231B15"
                        : "#1A1512"
                      : isExpanded
                      ? "#FFF8ED"
                      : "#FFFFFF",
                    borderColor: isExpanded
                      ? colors.primary
                      : isDark
                      ? "#28231E"
                      : "#EFE6D9",
                  },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => toggleExpand(idx)}
                  style={styles.itemHeader}
                >
                  <View style={styles.itemTextContainer}>
                    <View style={styles.nameRow}>
                      <Text
                        style={[
                          styles.ingredientName,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {item.rawName}
                      </Text>
                      {item.matched && item.category ? (
                        <View
                          style={[
                            styles.categoryBadge,
                            { backgroundColor: `${colors.primary}18` },
                          ]}
                        >
                          <Text
                            style={[
                              styles.categoryBadgeText,
                              { color: colors.primary },
                            ]}
                          >
                            {item.category}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    <Text
                      style={[
                        styles.shortExplanation,
                        {
                          color: item.matched
                            ? colors.primary
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {item.shortExplanation}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.infoCircle,
                      {
                        backgroundColor: isExpanded
                          ? colors.primary
                          : isDark
                          ? "#2A221B"
                          : "#EFEAE1",
                      },
                    ]}
                  >
                    {isExpanded ? (
                      <ChevronUp size={14} color="#000000" />
                    ) : (
                      <Info
                        size={14}
                        color={item.matched ? colors.primary : colors.textSecondary}
                      />
                    )}
                  </View>
                </TouchableOpacity>

                {/* Expanded Details Panel */}
                {isExpanded && (
                  <View
                    style={[
                      styles.expandedContent,
                      {
                        borderTopColor: isDark ? "#28231E" : "#EFE6D9",
                        backgroundColor: isDark ? "#17120E" : "#FCF9F3",
                      },
                    ]}
                  >
                    {/* What is it? */}
                    <View style={styles.detailBlock}>
                      <View style={styles.detailHeaderRow}>
                        <HelpCircle size={14} color={colors.primary} />
                        <Text style={[styles.detailHeading, { color: colors.primary }]}>
                          What is it?
                        </Text>
                      </View>
                      <Text style={[styles.detailBody, { color: colors.textPrimary }]}>
                        {item.whatItIs}
                      </Text>
                    </View>

                    {/* Why is it used? */}
                    <View style={styles.detailBlock}>
                      <View style={styles.detailHeaderRow}>
                        <BookOpen size={14} color={colors.primary} />
                        <Text style={[styles.detailHeading, { color: colors.primary }]}>
                          Why is it used?
                        </Text>
                      </View>
                      <Text style={[styles.detailBody, { color: colors.textPrimary }]}>
                        {item.whyItIsUsed}
                      </Text>
                    </View>

                    {/* What to know? */}
                    <View style={styles.detailBlock}>
                      <View style={styles.detailHeaderRow}>
                        <ShieldCheck size={14} color={colors.primary} />
                        <Text style={[styles.detailHeading, { color: colors.primary }]}>
                          What should you know?
                        </Text>
                      </View>
                      <Text style={[styles.detailBody, { color: colors.textPrimary }]}>
                        {item.whatToKnow}
                      </Text>
                    </View>

                    {/* References */}
                    {item.sources && item.sources.length > 0 && (
                      <View style={styles.sourcesRow}>
                        <Text style={[styles.sourcesLabel, { color: colors.textSecondary }]}>
                          References:{" "}
                        </Text>
                        <Text style={[styles.sourcesText, { color: colors.textPrimary }]}>
                          {item.sources.join(" • ")}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  iconPill: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 1,
  },
  toggleContainer: {
    flexDirection: "row",
    borderRadius: 8,
    padding: 2,
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  toggleText: {
    fontSize: 11,
    fontWeight: "700",
  },
  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  rawText: {
    fontSize: 12,
    lineHeight: 18,
  },
  list: {
    gap: 8,
  },
  itemCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  itemHeader: {
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  itemTextContainer: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  ingredientName: {
    fontSize: 13,
    fontWeight: "700",
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  categoryBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  shortExplanation: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 3,
  },
  infoCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  expandedContent: {
    borderTopWidth: 1,
    padding: 12,
    gap: 10,
  },
  detailBlock: {
    gap: 2,
  },
  detailHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailHeading: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  detailBody: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  sourcesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  sourcesLabel: {
    fontSize: 9.5,
    fontWeight: "600",
  },
  sourcesText: {
    fontSize: 9.5,
    fontWeight: "500",
  },
  emptyCard: {
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  emptyTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  emptySub: {
    fontSize: 11,
    textAlign: "center",
  },
});
