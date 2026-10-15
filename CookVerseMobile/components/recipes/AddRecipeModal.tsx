import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { X, Clock, Users, Tag, Check, Image as ImageIcon } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { Recipe } from "../../types";

interface AddRecipeModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (recipeData: Partial<Recipe>) => Promise<boolean>;
  initialRecipe?: Recipe | null;
}

const CATEGORIES = [
  "Quick",
  "Vegetarian",
  "High Protein",
  "Indian",
  "Breakfast",
  "Healthy",
  "Vegan",
  "Dinner",
];

const PRESET_IMAGES = [
  { id: "pasta", label: "Pasta", asset: require("../../assets/images/recipes/recipe-pasta-card.png") },
  { id: "paneer", label: "Paneer", asset: require("../../assets/images/recipes/recipe-paneer-card.png") },
  { id: "pancakes", label: "Pancakes", asset: require("../../assets/images/recipes/recipe-pancakes-card.png") },
  { id: "quinoa", label: "Quinoa", asset: require("../../assets/images/recipes/recipe-quinoa-card.png") },
  { id: "chole", label: "Chole", asset: require("../../assets/images/recipes/recipe-chole-card.png") },
  { id: "avocado", label: "Toast", asset: require("../../assets/images/recipes/recipe-avocado-card.png") },
  { id: "pot", label: "Pot", asset: require("../../assets/images/recipes/recipe-pot.png") },
];

export const AddRecipeModal: React.FC<AddRecipeModalProps> = ({
  visible,
  onClose,
  onSave,
  initialRecipe,
}) => {
  const { colors, isDark } = useTheme();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Quick");
  const [prepTime, setPrepTime] = useState("10 min");
  const [cookTime, setCookTime] = useState("20 min");
  const [servings, setServings] = useState("2");
  const [selectedImageId, setSelectedImageId] = useState("pasta");
  const [ingredientsText, setIngredientsText] = useState("");
  const [instructionsText, setInstructionsText] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (initialRecipe) {
      setTitle(initialRecipe.title || "");
      setDescription(initialRecipe.description || "");
      setCategory(initialRecipe.category || "Quick");
      setPrepTime(initialRecipe.prepTimeMinutes ? `${initialRecipe.prepTimeMinutes} min` : "10 min");
      setCookTime(initialRecipe.time || (initialRecipe.cookTimeMinutes ? `${initialRecipe.cookTimeMinutes} min` : "20 min"));
      setServings(String(initialRecipe.servings || 2));

      // Extract ingredients string
      if (initialRecipe.ingredients && Array.isArray(initialRecipe.ingredients)) {
        setIngredientsText(
          initialRecipe.ingredients
            .map((i: any) => (typeof i === "string" ? i : `${i.amount || ""} ${i.name || ""}`.trim()))
            .join("\n")
        );
      }

      // Extract instructions string
      if (initialRecipe.instructions && Array.isArray(initialRecipe.instructions)) {
        setInstructionsText(
          initialRecipe.instructions
            .map((s: any, idx: number) =>
              typeof s === "string" ? s : `${s.stepNumber || idx + 1}. ${s.instruction || ""}`.trim()
            )
            .join("\n")
        );
      }
    } else {
      resetForm();
    }
  }, [initialRecipe, visible]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("Quick");
    setPrepTime("10 min");
    setCookTime("20 min");
    setServings("2");
    setSelectedImageId("pasta");
    setIngredientsText("");
    setInstructionsText("");
    setErrorMessage("");
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setErrorMessage("Please enter a recipe title.");
      return;
    }

    if (!ingredientsText.trim()) {
      setErrorMessage("Please add at least one ingredient.");
      return;
    }

    if (!instructionsText.trim()) {
      setErrorMessage("Please add cooking instructions.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      // Parse ingredients into array
      const parsedIngredients = ingredientsText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line, idx) => ({
          id: `ing_${idx + 1}`,
          name: line,
          amount: "",
        }));

      // Parse instructions into steps
      const parsedInstructions = instructionsText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .map((line, idx) => {
          const cleanText = line.replace(/^\d+[\.\)]\s*/, "");
          return {
            stepNumber: idx + 1,
            instruction: cleanText,
          };
        });

      const chosenAsset = PRESET_IMAGES.find((p) => p.id === selectedImageId)?.asset;

      const recipePayload: Partial<Recipe> = {
        title: title.trim(),
        description: description.trim() || `Delicious homemade ${title.trim()} crafted with fresh ingredients.`,
        category,
        time: cookTime.trim(),
        cookTimeMinutes: parseInt(cookTime) || 20,
        prepTimeMinutes: parseInt(prepTime) || 10,
        servings: parseInt(servings) || 2,
        tags: [category, "Homemade"],
        ingredients: parsedIngredients,
        instructions: parsedInstructions,
        localAsset: chosenAsset,
        imageUrl: initialRecipe?.imageUrl || "",
        isUserCreated: true,
        isSaved: true,
      };

      const success = await onSave(recipePayload);
      if (success) {
        resetForm();
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save recipe. Please try again.");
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
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalOverlay}
      >
        <View
          style={[
            styles.modalContent,
            {
              backgroundColor: isDark ? "#1C1917" : "#FFFDFC",
              borderColor: isDark ? "#2C2621" : "#EFE6D9",
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
                {initialRecipe ? "Edit Recipe" : "Add New Recipe"}
              </Text>
              <Text style={[styles.headerSub, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
                Keep all your cooking ideas in one place
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={isDark ? "#A3978C" : "#7A6E64"} />
            </TouchableOpacity>
          </View>

          {/* Form Content */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            {/* Error Message */}
            {errorMessage.length > 0 && (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* 1. Recipe Title */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textPrimary }]}>
                Recipe Name <Text style={{ color: "#EF4444" }}>*</Text>
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Creamy Garlic Fettuccine"
                placeholderTextColor={isDark ? "#6E6257" : "#A69B90"}
                style={[
                  styles.input,
                  {
                    color: colors.textPrimary,
                    backgroundColor: isDark ? "#28231E" : "#F7F2EA",
                    borderColor: isDark ? "#3B342C" : "#E8DFD3",
                  },
                ]}
              />
            </View>

            {/* 2. Recipe Image Selector */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textPrimary }]}>
                Dish Illustration Photo
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imageSelectorRow}>
                {PRESET_IMAGES.map((preset) => {
                  const isSelected = selectedImageId === preset.id;
                  return (
                    <TouchableOpacity
                      key={preset.id}
                      activeOpacity={0.8}
                      onPress={() => setSelectedImageId(preset.id)}
                      style={[
                        styles.imageOption,
                        {
                          borderColor: isSelected ? colors.primary : isDark ? "#38312A" : "#E5DC CF",
                          borderWidth: isSelected ? 2.5 : 1,
                        },
                      ]}
                    >
                      <Image source={preset.asset} style={styles.imageThumb} resizeMode="cover" />
                      {isSelected && (
                        <View style={[styles.checkCircle, { backgroundColor: colors.primary }]}>
                          <Check size={11} color="#FFFFFF" strokeWidth={3} />
                        </View>
                      )}
                      <Text style={[styles.imageLabel, { color: isSelected ? colors.primary : colors.textSecondary }]}>
                        {preset.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* 3. Category Selector */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
                {CATEGORIES.map((cat) => {
                  const isSelected = category === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      activeOpacity={0.8}
                      onPress={() => setCategory(cat)}
                      style={[
                        styles.catChip,
                        {
                          backgroundColor: isSelected ? colors.primary : isDark ? "#28231E" : "#F7F2EA",
                          borderColor: isSelected ? colors.primary : isDark ? "#38312A" : "#E8DFD3",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.catChipText,
                          { color: isSelected ? "#FFFFFF" : isDark ? "#D1C7BD" : "#574C42" },
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* 4. Times & Servings Row */}
            <View style={styles.row}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>Prep Time</Text>
                <TextInput
                  value={prepTime}
                  onChangeText={setPrepTime}
                  placeholder="10 min"
                  placeholderTextColor={isDark ? "#6E6257" : "#A69B90"}
                  style={[
                    styles.input,
                    {
                      color: colors.textPrimary,
                      backgroundColor: isDark ? "#28231E" : "#F7F2EA",
                      borderColor: isDark ? "#3B342C" : "#E8DFD3",
                    },
                  ]}
                />
              </View>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>Cook Time</Text>
                <TextInput
                  value={cookTime}
                  onChangeText={setCookTime}
                  placeholder="20 min"
                  placeholderTextColor={isDark ? "#6E6257" : "#A69B90"}
                  style={[
                    styles.input,
                    {
                      color: colors.textPrimary,
                      backgroundColor: isDark ? "#28231E" : "#F7F2EA",
                      borderColor: isDark ? "#3B342C" : "#E8DFD3",
                    },
                  ]}
                />
              </View>
              <View style={[styles.fieldGroup, { flex: 0.8 }]}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>Servings</Text>
                <TextInput
                  value={servings}
                  onChangeText={setServings}
                  keyboardType="numeric"
                  placeholder="2"
                  placeholderTextColor={isDark ? "#6E6257" : "#A69B90"}
                  style={[
                    styles.input,
                    {
                      color: colors.textPrimary,
                      backgroundColor: isDark ? "#28231E" : "#F7F2EA",
                      borderColor: isDark ? "#3B342C" : "#E8DFD3",
                    },
                  ]}
                />
              </View>
            </View>

            {/* 5. Short Description */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textPrimary }]}>Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Briefly describe what makes this recipe special..."
                placeholderTextColor={isDark ? "#6E6257" : "#A69B90"}
                multiline
                numberOfLines={2}
                style={[
                  styles.textAreaSmall,
                  {
                    color: colors.textPrimary,
                    backgroundColor: isDark ? "#28231E" : "#F7F2EA",
                    borderColor: isDark ? "#3B342C" : "#E8DFD3",
                  },
                ]}
              />
            </View>

            {/* 6. Ingredients */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>
                  Ingredients <Text style={{ color: "#EF4444" }}>*</Text>
                </Text>
                <Text style={styles.hintText}>One per line</Text>
              </View>
              <TextInput
                value={ingredientsText}
                onChangeText={setIngredientsText}
                placeholder={"250g Fettuccine pasta\n4 cloves Fresh Garlic, minced\n150ml Heavy Cream\n50g Grated Parmesan\n2 tbsp Olive Oil\nFresh Basil leaves"}
                placeholderTextColor={isDark ? "#6E6257" : "#A69B90"}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                style={[
                  styles.textArea,
                  {
                    color: colors.textPrimary,
                    backgroundColor: isDark ? "#28231E" : "#F7F2EA",
                    borderColor: isDark ? "#3B342C" : "#E8DFD3",
                  },
                ]}
              />
            </View>

            {/* 7. Instructions */}
            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={[styles.label, { color: colors.textPrimary }]}>
                  Cooking Instructions <Text style={{ color: "#EF4444" }}>*</Text>
                </Text>
                <Text style={styles.hintText}>Step-by-step</Text>
              </View>
              <TextInput
                value={instructionsText}
                onChangeText={setInstructionsText}
                placeholder={"1. Boil pasta in salted water until al dente. Reserve 1/2 cup pasta water.\n2. Sauté garlic in warm olive oil for 1 minute.\n3. Pour in heavy cream and simmer gently.\n4. Toss pasta with sauce and top with fresh parmesan and basil."}
                placeholderTextColor={isDark ? "#6E6257" : "#A69B90"}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                style={[
                  styles.textArea,
                  {
                    color: colors.textPrimary,
                    backgroundColor: isDark ? "#28231E" : "#F7F2EA",
                    borderColor: isDark ? "#3B342C" : "#E8DFD3",
                  },
                ]}
              />
            </View>

            <View style={{ height: 20 }} />
          </ScrollView>

          {/* Bottom Actions */}
          <View
            style={[
              styles.footer,
              {
                borderTopColor: isDark ? "#2C2621" : "#EFE6D9",
                backgroundColor: isDark ? "#1C1917" : "#FFFDFC",
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClose}
              style={[styles.cancelBtn, { borderColor: isDark ? "#3B342C" : "#D9CEC1" }]}
            >
              <Text style={[styles.cancelBtnText, { color: isDark ? "#D1C7BD" : "#6E6257" }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={[
                styles.saveBtn,
                { backgroundColor: colors.primary, opacity: isSubmitting ? 0.75 : 1 },
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>
                  {initialRecipe ? "Update Recipe" : "Save Recipe"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "flex-end",
  },
  modalContent: {
    maxHeight: "92%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingTop: 16,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  headerSub: {
    fontSize: 12.5,
    marginTop: 2,
    fontWeight: "500",
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  errorBanner: {
    backgroundColor: "#FEE2E2",
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 12.5,
    fontWeight: "600",
  },
  fieldGroup: {
    marginBottom: 14,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },
  hintText: {
    fontSize: 11,
    color: "#9C8F84",
    marginBottom: 6,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  textAreaSmall: {
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  textArea: {
    height: 100,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    lineHeight: 18,
  },
  categoryRow: {
    gap: 8,
    paddingVertical: 2,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: "700",
  },
  imageSelectorRow: {
    gap: 10,
    paddingVertical: 4,
  },
  imageOption: {
    width: 66,
    height: 74,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 4,
    position: "relative",
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  imageThumb: {
    width: 48,
    height: 44,
    borderRadius: 8,
  },
  checkCircle: {
    position: "absolute",
    top: 2,
    right: 2,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    alignItems: "center",
    justifyContent: "center",
  },
  imageLabel: {
    fontSize: 9.5,
    fontWeight: "700",
    marginTop: 4,
  },
  footer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 28 : 16,
    gap: 12,
    borderTopWidth: 1,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  saveBtn: {
    flex: 1.6,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
