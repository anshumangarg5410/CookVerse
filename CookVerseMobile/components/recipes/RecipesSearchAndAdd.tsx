import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";
import { Search, Plus, X } from "lucide-react-native";
import { ActivityIndicator } from "react-native";
import { useTheme } from "../../context/ThemeContext";

interface RecipesSearchAndAddProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onAddPress?: () => void;
  placeholder?: string;
  isSearching?: boolean;
  showAddButton?: boolean;
  autoFocus?: boolean;
  inputRef?: React.RefObject<TextInput>;
}

export const RecipesSearchAndAdd: React.FC<RecipesSearchAndAddProps> = ({
  searchQuery,
  onSearchChange,
  onAddPress,
  placeholder = "Search recipes by name...",
  isSearching = false,
  showAddButton = true,
  autoFocus = false,
  inputRef,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
            borderColor: isDark ? "#2C2621" : "#EFE6D9",
          },
        ]}
      >
        {isSearching ? (
          <ActivityIndicator size="small" color={colors.primary} style={styles.searchIcon} />
        ) : (
          <Search size={17} color={isDark ? "#8E8277" : "#9C8F84"} style={styles.searchIcon} />
        )}
        <TextInput
          ref={inputRef}
          value={searchQuery}
          onChangeText={onSearchChange}
          placeholder={placeholder}
          placeholderTextColor={isDark ? "#73685E" : "#A69B90"}
          style={[styles.input, { color: colors.textPrimary }]}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          autoFocus={autoFocus}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => onSearchChange("")}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.clearBtn}
          >
            <X size={14} color={isDark ? "#A3978C" : "#7A6E64"} />
          </TouchableOpacity>
        )}
      </View>

      {/* Add New Recipe Button */}
      {showAddButton && onAddPress && (
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={onAddPress}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
        >
          <Plus size={16} color="#FFFFFF" strokeWidth={2.8} />
          <Text style={styles.addBtnText}>Add New{"\n"}Recipe</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 16,
    gap: 10,
  },
  searchBox: {
    flex: 1,
    height: 46,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 13,
    fontWeight: "500",
    padding: 0,
  },
  clearBtn: {
    padding: 4,
  },
  addBtn: {
    height: 46,
    paddingHorizontal: 12,
    borderRadius: 23,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
    shadowRadius: 5,
    elevation: 3,
  },
  addBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 13,
    textAlign: "left",
  },
});
