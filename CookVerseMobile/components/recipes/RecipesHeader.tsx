import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useTheme } from "../../context/ThemeContext";

interface RecipesHeaderProps {
  title?: string;
  subtitle?: string;
}

export const RecipesHeader: React.FC<RecipesHeaderProps> = ({
  title = "Recipes",
  subtitle = "Your saved recipes,\nall in one place. ❤️",
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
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
