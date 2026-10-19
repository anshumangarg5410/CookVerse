import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Sparkles,
  ChefHat,
  Plus,
  X,
  Clock,
  Users,
  Flame,
  Utensils,
  Bookmark,
  RefreshCw,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { recipeService } from "../../services/recipeService";
import { Recipe } from "../../types";

const QUICK_STAPLES = [
  "Tomato",
  "Onion",
  "Garlic",
  "Paneer",
  "Capsicum",
  "Oats",
  "Ginger",
  "Potato",
  "Spinach",
  "Eggs",
  "Rice",
  "Pasta",
];

const DIETARY_OPTIONS = [
  "None",
  "Vegetarian",
  "Vegan",
  "High-Protein",
  "Gluten-Free",
  "Indian",
];

const MEAL_TYPES = ["Any", "Breakfast", "Lunch", "Dinner", "Snacks"];
const COOKING_TIMES = [15, 25, 35, 45];
const SERVING_OPTIONS = [1, 2, 4, 6];

export default function CreateRecipeScreen() {
  const { colors, isDark } = useTheme();
  const { currentUser } = useAuth();

  // Ingredients state
  const [ingredientText, setIngredientText] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([]);

  // Preferences state
  const [dietaryPreference, setDietaryPreference] = useState(
    currentUser?.preferences?.dietaryPreference || "Vegetarian"
  );
  const [mealType, setMealType] = useState("Dinner");
  const [cookingTime, setCookingTime] = useState(25);
  const [servings, setServings] = useState(2);
  const [customInstructions, setCustomInstructions] = useState("");
  const [showPreferences, setShowPreferences] = useState(true);

  // Generation & Save state
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState<Recipe | null>(null);
  const [isRecipeSaved, setIsRecipeSaved] = useState(false);

  const handleAddIngredient = (name: string) => {
    const clean = name.trim();
    if (!clean) return;
    if (ingredients.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      return;
    }
    setIngredients((prev) => [...prev, clean]);
    setIngredientText("");
  };

  const handleRemoveIngredient = (name: string) => {
    setIngredients((prev) => prev.filter((i) => i !== name));
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0 && !customInstructions.trim()) {
      Alert.alert(
        "Ingredients Required",
        "Please add at least one ingredient or specify instructions to generate a recipe."
      );
      return;
    }

    setIsGenerating(true);
    setIsRecipeSaved(false);

    try {
      const recipe = await recipeService.generateAiRecipe({
        ingredients,
        dietaryPreference: dietaryPreference === "None" ? "" : dietaryPreference,
        mealType: mealType === "Any" ? "" : mealType,
        cookingTime,
        servings,
        customInstructions,
      });

      setGeneratedRecipe(recipe);
    } catch (err: any) {
      Alert.alert(
        "Generation Error",
        err.message || "Failed to generate recipe with AI. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveRecipe = async () => {
    if (!generatedRecipe) return;
    setIsSaving(true);

    try {
      const saved = await recipeService.saveGeneratedRecipe(generatedRecipe);
      setGeneratedRecipe(saved);
      setIsRecipeSaved(true);
      Alert.alert(
        "Recipe Saved!",
        `"${generatedRecipe.title}" has been saved to your CookVerse collection.`
      );
    } catch (err: any) {
      Alert.alert(
        "Save Failed",
        err.message || "Could not save recipe to the server. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? "#120F0D" : "#FAF7F2" },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <View style={[styles.iconWrap, { backgroundColor: `${colors.primary}20` }]}>
              <ChefHat size={22} color={colors.primary} strokeWidth={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.aiBadgeRow}>
                <Text
                  style={[
                    styles.headerTitle,
                    { color: isDark ? "#FFF4E6" : "#2D2119" },
                  ]}
                >
                  AI Recipe Generator
                </Text>
                <View style={[styles.sparkleBadge, { backgroundColor: `${colors.primary}20` }]}>
                  <Sparkles size={11} color={colors.primary} />
                  <Text style={[styles.sparkleBadgeText, { color: colors.primary }]}>
                    Gemini
                  </Text>
                </View>
              </View>
              <Text style={[styles.headerSubtitle, { color: isDark ? "#8E8277" : "#7A6E64" }]}>
                Formulate gourmet recipes with ingredients you have on hand.
              </Text>
            </View>
          </View>
        </View>

        {/* Ingredients Input Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#1C1814" : "#FFFFFF",
              borderColor: isDark ? "#2C2621" : "#EFE6D9",
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
            Available Ingredients
          </Text>

          <View
            style={[
              styles.inputRow,
              {
                backgroundColor: isDark ? "#120F0D" : "#F7F4EF",
                borderColor: isDark ? "#2C2621" : "#E5DDD2",
              },
            ]}
          >
            <TextInput
              value={ingredientText}
              onChangeText={setIngredientText}
              placeholder="Type ingredient (e.g. Paneer, Tomato)..."
              placeholderTextColor={isDark ? "#73685E" : "#9C8F84"}
              style={[styles.input, { color: isDark ? "#FFF4E6" : "#2D2119" }]}
              onSubmitEditing={() => handleAddIngredient(ingredientText)}
              returnKeyType="done"
            />
            {ingredientText.trim().length > 0 && (
              <TouchableOpacity
                onPress={() => handleAddIngredient(ingredientText)}
                style={[styles.addBtn, { backgroundColor: colors.primary }]}
              >
                <Plus size={16} color="#FFFFFF" strokeWidth={2.5} />
              </TouchableOpacity>
            )}
          </View>

          {/* Active Chips */}
          <View style={styles.chipsRow}>
            {ingredients.length === 0 && (
              <Text style={[styles.emptyHint, { color: isDark ? "#73685E" : "#9C8F84" }]}>
                No ingredients added yet. Tap quick staples below:
              </Text>
            )}
            {ingredients.map((ing) => (
              <View
                key={ing}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isDark ? "#292119" : "#FFF4E8",
                    borderColor: isDark ? "#3D3126" : "#FCD5B4",
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: isDark ? "#FFE9D6" : "#4A3222" }]}>
                  {ing}
                </Text>
                <TouchableOpacity
                  onPress={() => handleRemoveIngredient(ing)}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <X size={13} color={isDark ? "#A3978C" : "#8A796C"} />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* Quick Staples */}
          <Text style={[styles.staplesTitle, { color: isDark ? "#8E8277" : "#7A6E64" }]}>
            Quick Add Staples:
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.staplesScroll}>
            {QUICK_STAPLES.map((staple) => {
              const isAdded = ingredients.some(
                (i) => i.toLowerCase() === staple.toLowerCase()
              );
              return (
                <TouchableOpacity
                  key={staple}
                  onPress={() => (isAdded ? handleRemoveIngredient(staple) : handleAddIngredient(staple))}
                  style={[
                    styles.staplePill,
                    {
                      backgroundColor: isAdded
                        ? colors.primary
                        : isDark
                        ? "#24201C"
                        : "#F0EAE1",
                      borderColor: isAdded ? colors.primary : isDark ? "#332C25" : "#E2D9CC",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.stapleText,
                      { color: isAdded ? "#FFFFFF" : isDark ? "#D1C7BD" : "#594B40" },
                    ]}
                  >
                    {staple}
                  </Text>
                  {isAdded && <Check size={11} color="#FFFFFF" strokeWidth={2.8} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Preferences Accordion */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#1C1814" : "#FFFFFF",
              borderColor: isDark ? "#2C2621" : "#EFE6D9",
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setShowPreferences(!showPreferences)}
            style={styles.cardHeaderToggle}
          >
            <Text style={[styles.cardTitle, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
              Diet & Cooking Preferences
            </Text>
            {showPreferences ? (
              <ChevronUp size={18} color={isDark ? "#8E8277" : "#7A6E64"} />
            ) : (
              <ChevronDown size={18} color={isDark ? "#8E8277" : "#7A6E64"} />
            )}
          </TouchableOpacity>

          {showPreferences && (
            <View style={styles.preferencesContent}>
              {/* Dietary preference */}
              <Text style={[styles.prefLabel, { color: isDark ? "#8E8277" : "#7A6E64" }]}>
                Dietary Restriction
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsScroll}>
                {DIETARY_OPTIONS.map((diet) => {
                  const isSelected = dietaryPreference === diet;
                  return (
                    <TouchableOpacity
                      key={diet}
                      onPress={() => setDietaryPreference(diet)}
                      style={[
                        styles.prefPill,
                        {
                          backgroundColor: isSelected ? colors.primary : isDark ? "#24201C" : "#F0EAE1",
                          borderColor: isSelected ? colors.primary : isDark ? "#332C25" : "#E2D9CC",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.prefPillText,
                          { color: isSelected ? "#FFFFFF" : isDark ? "#D1C7BD" : "#594B40" },
                        ]}
                      >
                        {diet}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Meal Type */}
              <Text style={[styles.prefLabel, { color: isDark ? "#8E8277" : "#7A6E64", marginTop: 12 }]}>
                Meal Category
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsScroll}>
                {MEAL_TYPES.map((m) => {
                  const isSelected = mealType === m;
                  return (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setMealType(m)}
                      style={[
                        styles.prefPill,
                        {
                          backgroundColor: isSelected ? colors.primary : isDark ? "#24201C" : "#F0EAE1",
                          borderColor: isSelected ? colors.primary : isDark ? "#332C25" : "#E2D9CC",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.prefPillText,
                          { color: isSelected ? "#FFFFFF" : isDark ? "#D1C7BD" : "#594B40" },
                        ]}
                      >
                        {m}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Max Cooking Time */}
              <Text style={[styles.prefLabel, { color: isDark ? "#8E8277" : "#7A6E64", marginTop: 12 }]}>
                Max Cooking Time
              </Text>
              <View style={styles.pillsRow}>
                {COOKING_TIMES.map((mins) => {
                  const isSelected = cookingTime === mins;
                  return (
                    <TouchableOpacity
                      key={mins}
                      onPress={() => setCookingTime(mins)}
                      style={[
                        styles.prefPill,
                        {
                          backgroundColor: isSelected ? colors.primary : isDark ? "#24201C" : "#F0EAE1",
                          borderColor: isSelected ? colors.primary : isDark ? "#332C25" : "#E2D9CC",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.prefPillText,
                          { color: isSelected ? "#FFFFFF" : isDark ? "#D1C7BD" : "#594B40" },
                        ]}
                      >
                        Under {mins}m
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Servings */}
              <Text style={[styles.prefLabel, { color: isDark ? "#8E8277" : "#7A6E64", marginTop: 12 }]}>
                Servings
              </Text>
              <View style={styles.pillsRow}>
                {SERVING_OPTIONS.map((s) => {
                  const isSelected = servings === s;
                  return (
                    <TouchableOpacity
                      key={s}
                      onPress={() => setServings(s)}
                      style={[
                        styles.prefPill,
                        {
                          backgroundColor: isSelected ? colors.primary : isDark ? "#24201C" : "#F0EAE1",
                          borderColor: isSelected ? colors.primary : isDark ? "#332C25" : "#E2D9CC",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.prefPillText,
                          { color: isSelected ? "#FFFFFF" : isDark ? "#D1C7BD" : "#594B40" },
                        ]}
                      >
                        {s} {s === 1 ? "Person" : "People"}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Custom Instructions */}
              <Text style={[styles.prefLabel, { color: isDark ? "#8E8277" : "#7A6E64", marginTop: 12 }]}>
                Special Notes (Optional)
              </Text>
              <TextInput
                value={customInstructions}
                onChangeText={setCustomInstructions}
                placeholder="e.g. Indian-style, high-protein, use minimal oil..."
                placeholderTextColor={isDark ? "#73685E" : "#9C8F84"}
                style={[
                  styles.textArea,
                  {
                    backgroundColor: isDark ? "#120F0D" : "#F7F4EF",
                    borderColor: isDark ? "#2C2621" : "#E5DDD2",
                    color: isDark ? "#FFF4E6" : "#2D2119",
                  },
                ]}
                multiline
              />
            </View>
          )}
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handleGenerate}
          disabled={isGenerating || (ingredients.length === 0 && !customInstructions.trim())}
          style={[
            styles.generateBtn,
            {
              backgroundColor: colors.primary,
              opacity: isGenerating || (ingredients.length === 0 && !customInstructions.trim()) ? 0.6 : 1,
            },
          ]}
        >
          {isGenerating ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.generateBtnText}>Chef AI is Crafting Your Recipe...</Text>
            </>
          ) : (
            <>
              <Sparkles size={18} color="#FFFFFF" strokeWidth={2.4} />
              <Text style={styles.generateBtnText}>Generate Recipe with AI</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Recipe Preview Card (Appears after user explicitly clicks Generate) */}
        {generatedRecipe && (
          <View
            style={[
              styles.previewCard,
              {
                backgroundColor: isDark ? "#1E1813" : "#FFF8F0",
                borderColor: isDark ? "rgba(255, 146, 46, 0.35)" : "#FED7AA",
              },
            ]}
          >
            {/* Header info */}
            <View style={styles.previewHeader}>
              <View style={styles.badgeRow}>
                <View style={[styles.previewBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.previewBadgeText}>Generated Recipe</Text>
                </View>
                {generatedRecipe.dietaryTags?.slice(0, 2).map((tag, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.dietBadge,
                      {
                        backgroundColor: `${colors.primary}20`,
                        borderColor: `${colors.primary}40`,
                      },
                    ]}
                  >
                    <Text style={[styles.dietBadgeText, { color: colors.primary }]}>{tag}</Text>
                  </View>
                ))}
              </View>

              <Text
                style={[
                  styles.previewTitle,
                  { color: isDark ? "#FFF4E6" : "#2D2119" },
                ]}
              >
                {generatedRecipe.title}
              </Text>
              <Text style={[styles.previewDesc, { color: isDark ? "#C7BCB1" : "#594B40" }]}>
                {generatedRecipe.description}
              </Text>

              {/* Action Buttons */}
              <View style={styles.previewActionsRow}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleGenerate}
                  disabled={isGenerating}
                  style={[
                    styles.secondaryBtn,
                    {
                      backgroundColor: isDark ? "#29221C" : "#FFFFFF",
                      borderColor: isDark ? "#3D342C" : "#E2D9CC",
                    },
                  ]}
                >
                  <RefreshCw size={14} color={isDark ? "#D1C7BD" : "#594B40"} />
                  <Text style={[styles.secondaryBtnText, { color: isDark ? "#D1C7BD" : "#594B40" }]}>
                    Regenerate
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleSaveRecipe}
                  disabled={isSaving || isRecipeSaved}
                  style={[
                    styles.primarySaveBtn,
                    {
                      backgroundColor: isRecipeSaved ? "#10B981" : colors.primary,
                    },
                  ]}
                >
                  {isSaving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : isRecipeSaved ? (
                    <>
                      <Check size={15} color="#FFFFFF" strokeWidth={2.8} />
                      <Text style={styles.primarySaveBtnText}>Saved to Collection</Text>
                    </>
                  ) : (
                    <>
                      <Bookmark size={15} color="#FFFFFF" />
                      <Text style={styles.primarySaveBtnText}>Save Recipe</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Quick Metrics */}
            <View style={styles.metricsGrid}>
              <View style={[styles.metricBox, { backgroundColor: isDark ? "#140F0A" : "#FFFFFF" }]}>
                <Clock size={16} color={colors.primary} />
                <Text style={styles.metricLabel}>Cook Time</Text>
                <Text style={[styles.metricValue, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
                  {generatedRecipe.cookingTimeMinutes || 20}m
                </Text>
              </View>

              <View style={[styles.metricBox, { backgroundColor: isDark ? "#140F0A" : "#FFFFFF" }]}>
                <Users size={16} color={colors.primary} />
                <Text style={styles.metricLabel}>Servings</Text>
                <Text style={[styles.metricValue, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
                  {generatedRecipe.servings || 2}
                </Text>
              </View>

              <View style={[styles.metricBox, { backgroundColor: isDark ? "#140F0A" : "#FFFFFF" }]}>
                <Flame size={16} color={colors.primary} />
                <Text style={styles.metricLabel}>Calories</Text>
                <Text style={[styles.metricValue, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
                  {generatedRecipe.nutritionPerServing?.calories || generatedRecipe.calories || "~320"}
                </Text>
              </View>

              <View style={[styles.metricBox, { backgroundColor: isDark ? "#140F0A" : "#FFFFFF" }]}>
                <Utensils size={16} color={colors.primary} />
                <Text style={styles.metricLabel}>Protein</Text>
                <Text style={[styles.metricValue, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
                  {generatedRecipe.nutritionPerServing?.proteinGrams || generatedRecipe.protein || "—"}g
                </Text>
              </View>
            </View>

            {/* Ingredients */}
            <View style={styles.sectionBlock}>
              <Text style={[styles.sectionTitle, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
                Ingredients & Quantities
              </Text>
              {generatedRecipe.ingredients?.map((ing, i) => (
                <View key={i} style={styles.ingredientItem}>
                  <Text style={[styles.ingredientBullet, { color: colors.primary }]}>•</Text>
                  <Text style={[styles.ingredientName, { color: isDark ? "#E0D7CC" : "#3D2E24" }]}>
                    {ing.name}
                  </Text>
                  <Text style={[styles.ingredientAmount, { color: isDark ? "#8E8277" : "#7A6E64" }]}>
                    {ing.quantity !== null && ing.quantity !== undefined
                      ? `${ing.quantity} ${ing.unit || ""}`.trim()
                      : ing.unit || ing.amount || "to taste"}
                  </Text>
                </View>
              ))}
            </View>

            {/* Step-by-Step Instructions */}
            <View style={styles.sectionBlock}>
              <Text style={[styles.sectionTitle, { color: isDark ? "#FFF4E6" : "#2D2119" }]}>
                Step-by-Step Instructions
              </Text>
              {generatedRecipe.instructions?.map((step, i) => (
                <View key={i} style={styles.instructionStep}>
                  <View style={[styles.stepNumberBadge, { backgroundColor: `${colors.primary}25` }]}>
                    <Text style={[styles.stepNumberText, { color: colors.primary }]}>{i + 1}</Text>
                  </View>
                  <Text style={[styles.stepText, { color: isDark ? "#D1C7BD" : "#4A3B30" }]}>
                    {typeof step === "string" ? step : step.instruction}
                  </Text>
                </View>
              ))}
            </View>

            {/* Nutrition disclaimer */}
            <Text style={[styles.nutritionNote, { color: isDark ? "#73685E" : "#8A796C" }]}>
              Estimated nutrition computed via culinary food science models; not laboratory tested.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 14,
  },
  header: {
    paddingVertical: 10,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  aiBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  sparkleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  sparkleBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  cardHeaderToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    padding: 0,
  },
  addBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  emptyHint: {
    fontSize: 12,
    fontStyle: "italic",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  staplesTitle: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
  },
  staplesScroll: {
    flexDirection: "row",
    gap: 6,
    paddingTop: 2,
  },
  staplePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  stapleText: {
    fontSize: 11,
    fontWeight: "600",
  },
  preferencesContent: {
    gap: 6,
  },
  prefLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  pillsScroll: {
    flexDirection: "row",
    gap: 6,
    paddingVertical: 4,
  },
  pillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingVertical: 4,
  },
  prefPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  prefPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  textArea: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    fontSize: 12,
    minHeight: 50,
    textAlignVertical: "top",
  },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 50,
    borderRadius: 18,
    gap: 8,
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 3,
  },
  generateBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  previewCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  previewHeader: {
    gap: 6,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  previewBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  previewBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  dietBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  dietBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  previewDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  previewActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    height: 38,
    borderRadius: 14,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  primarySaveBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 38,
    borderRadius: 14,
  },
  primarySaveBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  metricsGrid: {
    flexDirection: "row",
    gap: 8,
  },
  metricBox: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: "center",
    gap: 2,
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#8E8277",
    textTransform: "uppercase",
  },
  metricValue: {
    fontSize: 12,
    fontWeight: "800",
  },
  sectionBlock: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  ingredientItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  ingredientBullet: {
    fontSize: 14,
    marginRight: 6,
  },
  ingredientName: {
    flex: 1,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  ingredientAmount: {
    fontSize: 11,
    fontWeight: "500",
  },
  instructionStep: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingVertical: 4,
  },
  stepNumberBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  stepNumberText: {
    fontSize: 10,
    fontWeight: "800",
  },
  stepText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  nutritionNote: {
    fontSize: 10,
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 4,
  },
});
