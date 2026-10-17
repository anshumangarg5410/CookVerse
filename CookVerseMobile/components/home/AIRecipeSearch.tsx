import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Sparkles, ArrowRight } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

interface AIRecipeSearchProps {
  onSearchSubmit?: (query: string) => void;
  isLoading?: boolean;
}

const SUGGESTION_CHIPS = [
  "Pasta",
  "High Protein",
  "Low Calorie",
  "Indian",
  "Quick Meals",
];

export const AIRecipeSearch: React.FC<AIRecipeSearchProps> = ({
  onSearchSubmit,
  isLoading = false,
}) => {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [query, setQuery] = useState("");

  const handleSubmit = (textToSubmit?: string) => {
    const text = (textToSubmit ?? query).trim();
    if (!text) return;

    if (onSearchSubmit) {
      onSearchSubmit(text);
      return;
    }

    router.push({
      pathname: "/recipes",
      params: { q: text },
    } as any);
  };

  const handleChipPress = (chip: string) => {
    setQuery(chip);
    handleSubmit(chip);
  };

  return (
    <View style={styles.container}>
      {/* Search Input Box */}
      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: isDark ? "#1C1814" : "#FFFFFF",
            borderColor: isDark ? "rgba(255, 152, 38, 0.32)" : "#EFE6D9",
          },
        ]}
      >
        {/* Sparkle Icon */}
        <View style={styles.iconContainer}>
          <Sparkles size={18} color="#FF9826" strokeWidth={2.2} />
        </View>

        {/* Text Input */}
        <TextInput
          style={[styles.input, { color: isDark ? "#FFF4E6" : colors.textPrimary }]}
          placeholder="Ask your AI chef... (e.g. high protein dinner)"
          placeholderTextColor={isDark ? "#8E8277" : colors.textMuted}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          onSubmitEditing={() => handleSubmit()}
        />

        {/* Circular Arrow Submit Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleSubmit()}
          disabled={isLoading}
          style={[styles.submitButton, { backgroundColor: "#FF9826" }]}
          accessibilityLabel="Search recipe"
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <ArrowRight size={17} color="#FFFFFF" strokeWidth={2.4} />
          )}
        </TouchableOpacity>
      </View>

      {/* Suggestion Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {SUGGESTION_CHIPS.map((chip) => (
          <TouchableOpacity
            key={chip}
            activeOpacity={0.75}
            onPress={() => handleChipPress(chip)}
            style={[
              styles.chip,
              {
                backgroundColor: isDark ? "#24201C" : "#FFFFFF",
                borderColor: isDark ? "#302B25" : "#EFE6D9",
              },
            ]}
          >
            <Text style={[styles.chipText, { color: colors.textSecondary }]}>
              {chip}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingLeft: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },
  iconContainer: {
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
    paddingVertical: 8,
  },
  submitButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  chipsScroll: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 10,
    paddingBottom: 2,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "600",
  },
});

export default AIRecipeSearch;
