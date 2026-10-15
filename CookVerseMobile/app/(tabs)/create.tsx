import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Sparkles, Clock, Flame, ArrowRight, CheckCircle2 } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { recipeService } from "../../services/recipeService";
import { syncService } from "../../services/syncService";
import { Recipe } from "../../types";

const SUGGESTIONS = [
  "Paneer, spinach, garlic",
  "Oats, banana, almond milk",
  "Chicken breast, broccoli, rice",
  "Tofu, bell peppers, soy sauce",
];

export default function CreateRecipeScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [ingredients, setIngredients] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Recipe | null>(null);

  const handleGenerate = async () => {
    if (!ingredients.trim()) {
      setError("Please describe your ingredients or craving.");
      return;
    }

    setError("");
    Keyboard.dismiss();
    setLoading(true);
    setResult(null);

    try {
      const generated = await recipeService.generateRecipeFromIngredients(ingredients);
      setResult(generated);
    } catch {
      setError("Failed to create recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.badge, { backgroundColor: "rgba(255, 152, 40, 0.15)" }]}>
            <Sparkles size={14} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              AI RECIPE CREATOR
            </Text>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            What do you want to cook?
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Type ingredients in your fridge or a cuisine idea. CookVerse AI will
            craft a personalized recipe in seconds.
          </Text>
        </View>

        {/* Input Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#211D19" : "#FFFFFF",
              borderColor: error ? "#EF4444" : isDark ? "#2E2822" : "#EFE6D9",
            },
          ]}
        >
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            placeholder="e.g. Paneer, tomatoes, ginger, kasuri methi..."
            placeholderTextColor={colors.textMuted}
            value={ingredients}
            onChangeText={(t) => {
              setIngredients(t);
              if (error) setError("");
            }}
            multiline
            numberOfLines={3}
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {/* Quick chips */}
          <Text style={[styles.chipsLabel, { color: colors.textSecondary }]}>
            Popular Ideas:
          </Text>
          <View style={styles.chipsRow}>
            {SUGGESTIONS.map((item) => (
              <TouchableOpacity
                key={item}
                activeOpacity={0.75}
                onPress={() => setIngredients(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: isDark ? "#2A241E" : "#FFF7EB",
                    borderColor: isDark ? "#383028" : "#F0E4D3",
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: colors.textPrimary }]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Action Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleGenerate}
            disabled={loading}
            style={[styles.generateButton, { backgroundColor: colors.primary }]}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <View style={styles.buttonInner}>
                <Sparkles size={18} color="#FFFFFF" />
                <Text style={styles.buttonText}>Generate Recipe with AI</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Generated Recipe Card */}
        {result ? (
          <View
            style={[
              styles.resultCard,
              {
                backgroundColor: isDark ? "#211D19" : "#FFFFFF",
                borderColor: colors.primary,
              },
            ]}
          >
            <View style={styles.successRow}>
              <CheckCircle2 size={16} color="#16A34A" />
              <Text style={styles.successText}>Recipe Generated Successfully</Text>
            </View>

            <Text style={[styles.resultTitle, { color: colors.textPrimary }]}>
              {result.title}
            </Text>
            <Text style={[styles.resultDesc, { color: colors.textSecondary }]}>
              {result.description}
            </Text>

            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Clock size={14} color={colors.primary} />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {result.cookTimeMinutes} min
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Flame size={14} color="#EF4444" />
                <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                  {result.calories} kcal
                </Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                syncService.toggleSavedRecipe(result);
                router.push({
                  pathname: "/recipe/[id]",
                  params: { id: result.id },
                } as any);
              }}
              style={[styles.viewRecipeButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.viewRecipeText}>View Recipe & Start Cooking</Text>
              <ArrowRight size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 16,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  input: {
    fontSize: 14,
    minHeight: 70,
    textAlignVertical: "top",
  },
  errorText: {
    color: "#EF4444",
    fontSize: 11.5,
    fontWeight: "600",
    marginTop: 4,
  },
  chipsLabel: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 6,
    textTransform: "uppercase",
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "600",
  },
  generateButton: {
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  resultCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 16,
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  successRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  successText: {
    color: "#16A34A",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 4,
  },
  resultDesc: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 14,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "700",
  },
  viewRecipeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 44,
    borderRadius: 22,
  },
  viewRecipeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
