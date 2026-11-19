import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import {
  Sparkles,
  Plus,
  Trash2,
  X,
  ShieldAlert,
  Info,
  CheckCircle2,
  Tag,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { productService } from "../../services/productService";

interface ExcludedRule {
  name: string;
  expandedAliases?: string[];
  createdAt?: string;
}

interface IngredientExclusionsModalProps {
  visible: boolean;
  onClose: () => void;
  onUpdated?: (exclusions: ExcludedRule[]) => void;
}

export default function IngredientExclusionsModal({
  visible,
  onClose,
  onUpdated,
}: IngredientExclusionsModalProps) {
  const { colors, isDark } = useTheme();
  const [exclusions, setExclusions] = useState<ExcludedRule[]>([]);
  const [newIngredient, setNewIngredient] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      loadProfileExclusions();
    }
  }, [visible]);

  const loadProfileExclusions = async () => {
    setLoading(true);
    try {
      const res = await productService.getNutritionProfile();
      if (res?.data?.nutritionProfile?.excludedIngredients) {
        setExclusions(res.data.nutritionProfile.excludedIngredients);
      }
    } catch (err) {
      console.warn("Failed to load exclusions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExclusion = async () => {
    const raw = newIngredient.trim();
    if (!raw) return;

    if (exclusions.some((e) => e.name.toLowerCase() === raw.toLowerCase())) {
      Alert.alert("Already Excluded", `"${raw}" is already in your exclusion list.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await productService.addExcludedIngredient(raw);
      if (res?.success && res.excludedIngredients) {
        setExclusions(res.excludedIngredients);
        setNewIngredient("");
        onUpdated?.(res.excludedIngredients);
      } else {
        Alert.alert("Error", res?.message || "Failed to add ingredient exclusion.");
      }
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to add ingredient exclusion.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveExclusion = async (name: string) => {
    try {
      const res = await productService.removeExcludedIngredient(name);
      if (res?.success && res.excludedIngredients) {
        setExclusions(res.excludedIngredients);
        onUpdated?.(res.excludedIngredients);
      }
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to remove exclusion.");
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: isDark ? "#171412" : "#FFFDFC",
              borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#EBE3D7",
            },
          ]}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              { borderBottomColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#EFE6D9" },
            ]}
          >
            <View style={styles.headerLeft}>
              <View
                style={[
                  styles.iconWrap,
                  { backgroundColor: isDark ? "rgba(239, 68, 68, 0.15)" : "#FEE2E2" },
                ]}
              >
                <ShieldAlert size={20} color="#EF4444" />
              </View>
              <View>
                <Text style={[styles.title, { color: colors.textPrimary }]}>
                  AI Ingredient Exclusions
                </Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                  Exclude unwanted ingredients & auto-detect aliases
                </Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClose}
              style={[
                styles.closeBtn,
                { backgroundColor: isDark ? "rgba(255, 255, 255, 0.06)" : "#F0E8DC" },
              ]}
            >
              <X size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Classification Banner Explanation */}
          <View
            style={[
              styles.infoBanner,
              {
                backgroundColor: isDark ? "rgba(255, 146, 46, 0.08)" : "#FFF7ED",
                borderColor: isDark ? "rgba(255, 146, 46, 0.2)" : "#FFEDD5",
              },
            ]}
          >
            <Sparkles size={16} color={colors.primary} style={{ marginTop: 2 }} />
            <Text
              style={[
                styles.infoBannerText,
                { color: isDark ? "rgba(255, 255, 255, 0.8)" : "#9A3412" },
              ]}
            >
              When you exclude an ingredient (e.g. <Text style={{ fontWeight: "700" }}>"Sugar"</Text>), CookVerse AI automatically identifies all hidden food packaging aliases (like <Text style={{ fontWeight: "700" }}>maltodextrin, dextrose, syrups</Text>) and immediately flags any item containing them as <Text style={{ fontWeight: "700", color: "#EF4444" }}>Unhealthy</Text>.
            </Text>
          </View>

          <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
            {/* Input Row */}
            <View style={styles.inputSection}>
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                Add Ingredient to Exclude
              </Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                      color: colors.textPrimary,
                      borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#E2D7C7",
                    },
                  ]}
                  placeholder="e.g. Sugar, Palm Oil, Maltodextrin..."
                  placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
                  value={newIngredient}
                  onChangeText={setNewIngredient}
                  onSubmitEditing={handleAddExclusion}
                  returnKeyType="done"
                  editable={!submitting}
                />
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleAddExclusion}
                  disabled={!newIngredient.trim() || submitting}
                  style={[
                    styles.addBtn,
                    {
                      backgroundColor: newIngredient.trim() && !submitting ? colors.primary : isDark ? "#282420" : "#E2D7C7",
                    },
                  ]}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Plus size={16} color="#FFFFFF" strokeWidth={2.5} />
                      <Text style={styles.addBtnText}>Add</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Exclusions List */}
            <View style={styles.listSection}>
              <View style={styles.listHeaderRow}>
                <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
                  Active Exclusions ({exclusions.length})
                </Text>
                {loading && <ActivityIndicator size="small" color={colors.primary} />}
              </View>

              {exclusions.length === 0 && !loading && (
                <View
                  style={[
                    styles.emptyBox,
                    { borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7" },
                  ]}
                >
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    No ingredient exclusions yet. Try adding "Sugar", "Palm Oil", or "Gluten" above.
                  </Text>
                </View>
              )}

              {exclusions.map((item, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.card,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F5EFE6",
                      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E5DACB",
                    },
                  ]}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cardTitleWrap}>
                      <ShieldAlert size={16} color="#EF4444" />
                      <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                        {item.name}
                      </Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => handleRemoveExclusion(item.name)}
                      style={[
                        styles.deleteBtn,
                        { backgroundColor: isDark ? "rgba(239, 68, 68, 0.15)" : "#FEE2E2" },
                      ]}
                    >
                      <Trash2 size={14} color="#EF4444" />
                    </TouchableOpacity>
                  </View>

                  {/* AI Aliases */}
                  {Array.isArray(item.expandedAliases) && item.expandedAliases.length > 0 && (
                    <View style={styles.aliasesWrap}>
                      <View style={styles.aliasesHeader}>
                        <Sparkles size={11} color="#A855F7" />
                        <Text style={[styles.aliasesTitle, { color: isDark ? "#D8B4FE" : "#7E22CE" }]}>
                          AI-Expanded Aliases Flagged:
                        </Text>
                      </View>
                      <View style={styles.aliasBadges}>
                        {item.expandedAliases.slice(0, 10).map((alias, aIdx) => (
                          <View
                            key={aIdx}
                            style={[
                              styles.aliasBadge,
                              {
                                backgroundColor: isDark ? "rgba(168, 85, 247, 0.15)" : "#F3E8FF",
                                borderColor: isDark ? "rgba(168, 85, 247, 0.3)" : "#E9D5FF",
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.aliasBadgeText,
                                { color: isDark ? "#E9D5FF" : "#6B21A8" },
                              ]}
                            >
                              {alias}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
  },
  container: {
    height: "82%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  infoBannerText: {
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  inputSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  textInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    borderWidth: 1,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    justifyContent: "center",
  },
  addBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  listSection: {
    marginBottom: 24,
  },
  listHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  emptyBox: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  card: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  deleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  aliasesWrap: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.06)",
  },
  aliasesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 6,
  },
  aliasesTitle: {
    fontSize: 11,
    fontWeight: "700",
  },
  aliasBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  aliasBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  aliasBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
