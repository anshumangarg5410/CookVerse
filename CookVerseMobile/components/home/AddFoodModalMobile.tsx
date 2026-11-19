import React, { useState } from "react";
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
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  Sparkles,
  X,
  Plus,
  Utensils,
  Check,
  AlertCircle,
  Flame,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { foodLogService, FoodDiaryItem } from "../../services/foodLogService";

interface AddFoodModalMobileProps {
  visible: boolean;
  onClose: () => void;
  initialMealType?: "breakfast" | "lunch" | "snacks" | "dinner";
  onFoodAdded?: (item: FoodDiaryItem) => void;
}

const MEAL_SLOTS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "snacks", label: "Snacks" },
  { id: "dinner", label: "Dinner" },
] as const;

export default function AddFoodModalMobile({
  visible,
  onClose,
  initialMealType = "breakfast",
  onFoodAdded,
}: AddFoodModalMobileProps) {
  const { colors, isDark } = useTheme();

  const [mealSlot, setMealSlot] = useState<"breakfast" | "lunch" | "snacks" | "dinner">(initialMealType);
  const [foodName, setFoodName] = useState("");
  const [brand, setBrand] = useState("");
  const [servingSize, setServingSize] = useState("1 serving");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [isEstimating, setIsEstimating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiConfidenceNote, setAiConfidenceNote] = useState<string | null>(null);

  const resetForm = () => {
    setFoodName("");
    setBrand("");
    setServingSize("1 serving");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    setAiConfidenceNote(null);
  };

  const handleEstimateWithAi = async () => {
    const query = foodName.trim();
    if (!query) {
      Alert.alert("Enter Food Name", "Please type a dish or food name to estimate nutrition with AI.");
      return;
    }

    setIsEstimating(true);
    setAiConfidenceNote(null);

    try {
      const res = await foodLogService.estimateNutrition({
        foodName: query,
        servingSize: servingSize.trim() || "1 serving",
        brand: brand.trim() || undefined,
      });

      if (res?.success && res.data) {
        const d = res.data;
        if (d.calories !== undefined) setCalories(String(Math.round(d.calories)));
        if (d.protein !== undefined) setProtein(String(d.protein));
        if (d.carbs !== undefined) setCarbs(String(d.carbs));
        if (d.fat !== undefined) setFat(String(d.fat));
        if (d.servingSize && !servingSize) setServingSize(d.servingSize);

        if (d.confidence) {
          setAiConfidenceNote(`AI Estimated (${d.confidence} confidence): ${d.notes || "Based on typical portion sizes"}`);
        }
      } else {
        Alert.alert("AI Estimate Unavailable", res?.message || "Could not estimate nutrition. Please enter manually.");
      }
    } catch (err: any) {
      Alert.alert("AI Error", err.message || "Failed to reach AI service.");
    } finally {
      setIsEstimating(false);
    }
  };

  const handleSubmit = async () => {
    const name = foodName.trim();
    if (!name) {
      Alert.alert("Required Field", "Please enter a food or dish name.");
      return;
    }

    const calNum = parseFloat(calories);
    if (isNaN(calNum) || calNum < 0) {
      Alert.alert("Required Field", "Please enter valid calories for this food.");
      return;
    }

    setIsSubmitting(true);
    const today = new Date().toISOString().slice(0, 10);

    const newItem: FoodDiaryItem = {
      name,
      brand: brand.trim() || undefined,
      mealType: mealSlot,
      servingSize: servingSize.trim() || "1 serving",
      quantity: 1,
      calories: Math.round(calNum),
      protein: protein ? parseFloat(protein) : 0,
      carbs: carbs ? parseFloat(carbs) : 0,
      fat: fat ? parseFloat(fat) : 0,
      source: "manual",
    };

    try {
      const res = await foodLogService.addItem(today, newItem);
      if (res.success) {
        onFoodAdded?.(newItem);
        resetForm();
        onClose();
      } else {
        Alert.alert("Error", res.message || "Failed to log food item.");
      }
    } catch (err: any) {
      Alert.alert("Error", err.message || "Failed to log food item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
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
              <View style={[styles.headerIcon, { backgroundColor: colors.primary }]}>
                <Plus size={18} color="#FFFFFF" strokeWidth={2.5} />
              </View>
              <View>
                <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
                  Add Food to Diary
                </Text>
                <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
                  Log to {mealSlot.toUpperCase()}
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

          <ScrollView style={styles.scrollContent} keyboardShouldPersistTaps="handled">
            {/* Meal Slot Picker */}
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Target Meal Slot
            </Text>
            <View style={styles.slotRow}>
              {MEAL_SLOTS.map((s) => {
                const active = mealSlot === s.id;
                return (
                  <TouchableOpacity
                    key={s.id}
                    activeOpacity={0.8}
                    onPress={() => setMealSlot(s.id)}
                    style={[
                      styles.slotBtn,
                      {
                        backgroundColor: active
                          ? colors.primary
                          : isDark
                          ? "#231F1C"
                          : "#F2EBE0",
                        borderColor: active
                          ? colors.primary
                          : isDark
                          ? "rgba(255, 255, 255, 0.08)"
                          : "#E2D7C7",
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.slotBtnText,
                        {
                          color: active
                            ? "#FFFFFF"
                            : colors.textPrimary,
                          fontWeight: active ? "700" : "500",
                        },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Food or Dish Name + AI Estimate Button */}
            <View style={styles.inputHeaderRow}>
              <Text style={[styles.inputLabel, { color: colors.textSecondary, marginBottom: 0 }]}>
                Food or Dish Name *
              </Text>

              {/* AI Auto-Estimate Button */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleEstimateWithAi}
                disabled={isEstimating || !foodName.trim()}
                style={[
                  styles.aiEstimateBtn,
                  {
                    backgroundColor: foodName.trim()
                      ? isDark
                        ? "rgba(168, 85, 247, 0.15)"
                        : "#F3E8FF"
                      : isDark
                      ? "rgba(255, 255, 255, 0.05)"
                      : "#EFE6D9",
                    borderColor: foodName.trim() ? "#A855F7" : "transparent",
                  },
                ]}
              >
                {isEstimating ? (
                  <ActivityIndicator size="small" color="#A855F7" />
                ) : (
                  <>
                    <Sparkles size={13} color={foodName.trim() ? "#A855F7" : "#A69B90"} />
                    <Text
                      style={[
                        styles.aiEstimateText,
                        { color: foodName.trim() ? "#A855F7" : "#A69B90" },
                      ]}
                    >
                      AI Estimate
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                  color: colors.textPrimary,
                  borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7",
                },
              ]}
              placeholder="e.g. Scrambled Eggs with Spinach"
              placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
              value={foodName}
              onChangeText={setFoodName}
            />

            {/* AI Confidence Note */}
            {aiConfidenceNote && (
              <View
                style={[
                  styles.aiNoteBanner,
                  {
                    backgroundColor: isDark ? "rgba(168, 85, 247, 0.1)" : "#FAF5FF",
                    borderColor: isDark ? "rgba(168, 85, 247, 0.25)" : "#E9D5FF",
                  },
                ]}
              >
                <Sparkles size={13} color="#A855F7" />
                <Text style={styles.aiNoteText}>{aiConfidenceNote}</Text>
              </View>
            )}

            {/* Brand & Serving Size */}
            <View style={styles.rowInputs}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Brand (Optional)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                      color: colors.textPrimary,
                      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7",
                    },
                  ]}
                  placeholder="e.g. Amul, Homemade"
                  placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
                  value={brand}
                  onChangeText={setBrand}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                  Serving Size
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                      color: colors.textPrimary,
                      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7",
                    },
                  ]}
                  placeholder="1 serving, 100g"
                  placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
                  value={servingSize}
                  onChangeText={setServingSize}
                />
              </View>
            </View>

            {/* 4 Macros Row: Calories, Protein, Carbs, Fat */}
            <View style={styles.macrosSection}>
              <View style={styles.macroCol}>
                <Text style={[styles.macroLabel, { color: "#FF922E" }]}>Calories *</Text>
                <TextInput
                  style={[
                    styles.macroInput,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                      color: colors.textPrimary,
                      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7",
                    },
                  ]}
                  placeholder="kcal"
                  placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
                  keyboardType="numeric"
                  value={calories}
                  onChangeText={setCalories}
                />
              </View>

              <View style={styles.macroCol}>
                <Text style={[styles.macroLabel, { color: "#10B981" }]}>Protein (g)</Text>
                <TextInput
                  style={[
                    styles.macroInput,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                      color: colors.textPrimary,
                      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7",
                    },
                  ]}
                  placeholder="0g"
                  placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
                  keyboardType="numeric"
                  value={protein}
                  onChangeText={setProtein}
                />
              </View>

              <View style={styles.macroCol}>
                <Text style={[styles.macroLabel, { color: "#F59E0B" }]}>Carbs (g)</Text>
                <TextInput
                  style={[
                    styles.macroInput,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                      color: colors.textPrimary,
                      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7",
                    },
                  ]}
                  placeholder="0g"
                  placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
                  keyboardType="numeric"
                  value={carbs}
                  onChangeText={setCarbs}
                />
              </View>

              <View style={styles.macroCol}>
                <Text style={[styles.macroLabel, { color: "#EC4899" }]}>Fat (g)</Text>
                <TextInput
                  style={[
                    styles.macroInput,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                      color: colors.textPrimary,
                      borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7",
                    },
                  ]}
                  placeholder="0g"
                  placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
                  keyboardType="numeric"
                  value={fat}
                  onChangeText={setFat}
                />
              </View>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={[styles.submitBtn, { backgroundColor: colors.primary }]}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitBtnText}>
                  Log to {mealSlot.charAt(0).toUpperCase() + mealSlot.slice(1)}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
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
    height: "85%",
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
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  headerSub: {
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
  scrollContent: {
    flex: 1,
    padding: 16,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  slotRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 18,
  },
  slotBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  slotBtnText: {
    fontSize: 12,
  },
  inputHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  aiEstimateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  aiEstimateText: {
    fontSize: 11,
    fontWeight: "700",
  },
  input: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  aiNoteBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: -8,
    marginBottom: 16,
  },
  aiNoteText: {
    fontSize: 11.5,
    color: "#A855F7",
    fontWeight: "500",
    flex: 1,
  },
  rowInputs: {
    flexDirection: "row",
    gap: 12,
  },
  macrosSection: {
    flexDirection: "row",
    gap: 8,
    marginVertical: 12,
  },
  macroCol: {
    flex: 1,
  },
  macroLabel: {
    fontSize: 11.5,
    fontWeight: "700",
    marginBottom: 6,
  },
  macroInput: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 10,
    fontSize: 14,
    textAlign: "center",
    borderWidth: 1,
  },
  submitBtn: {
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 32,
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});
