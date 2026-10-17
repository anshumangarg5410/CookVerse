import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

interface RecipesHeaderProps {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
}

export const RecipesHeader: React.FC<RecipesHeaderProps> = ({
  title = "Recipes",
  subtitle = "Your saved recipes,\nall in one place. ❤️",
  showBackButton = false,
  onBackPress,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      {showBackButton && (
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onBackPress}
          style={styles.backButton}
          accessibilityLabel="Go back to Home"
        >
          <ChevronLeft
            size={24}
            color={isDark ? "#FFF4E6" : colors.textPrimary}
            strokeWidth={2.4}
          />
        </TouchableOpacity>
      )}
      <View style={styles.textWrap}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: isDark ? "#A3978C" : "#7A6E64" }]}>
          {subtitle}
        </Text>
      </View>
      <View style={styles.illustrationWrap}>
        <Image
          source={
            isDark
              ? require("../../assets/images/recipes/header-chef-dark.png")
              : require("../../assets/images/recipes/header-chef-light.png")
          }
          style={styles.chefImage}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 8,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  textWrap: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 18,
    fontWeight: "500",
  },
  illustrationWrap: {
    width: 130,
    height: 84,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  chefImage: {
    width: 126,
    height: 80,
  },
});
