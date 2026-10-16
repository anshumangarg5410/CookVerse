import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Barcode, Utensils, Calendar, Heart } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { Layout } from "../../constants/Layout";

export const HomeScanActionGrid: React.FC = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.gridRow}>
        {/* CARD 1: SCAN PRODUCT (Hero Orange Card matching Screen 1) */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push("/scanner")}
          style={[
            styles.card,
            styles.scanCard,
            {
              backgroundColor: isDark ? "#2A1608" : "#FF7200",
              borderColor: isDark ? "#592D0A" : "#FF8A24",
            },
          ]}
        >
          <View style={styles.scanIconWrap}>
            <Barcode size={26} color="#FFFFFF" strokeWidth={2.4} />
          </View>
          <View>
            <Text style={styles.scanTitle}>Scan Product</Text>
            <Text style={styles.scanSubtitle}>Check ingredients & nutrition</Text>
            <Text style={styles.scanSupporting}>Make more informed food choices.</Text>
          </View>
        </TouchableOpacity>

        {/* CARD 2: FIND RECIPES (Green Card) */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push("/recipes")}
          style={[
            styles.card,
            styles.greenCard,
            {
              backgroundColor: isDark ? "#122A1E" : "#1B4D3E",
              borderColor: isDark ? "#1F4E37" : "#286D58",
            },
          ]}
        >
          <View style={styles.greenIconWrap}>
            <Utensils size={24} color="#FFFFFF" strokeWidth={2.2} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Find Recipes</Text>
            <Text style={styles.cardSubtitle}>Discover meals you'll love</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.gridRow}>
        {/* CARD 3: MEAL PLAN (Soft Pink Card) */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push("/meal-planner")}
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#28171B" : "#FFF0F2",
              borderColor: isDark ? "#3F2228" : "#FCE0E5",
            },
          ]}
        >
          <View
            style={[
              styles.softIconWrap,
              { backgroundColor: isDark ? "#3F2228" : "#FEE2E6" },
            ]}
          >
            <Calendar size={20} color="#E11D48" strokeWidth={2.2} />
          </View>
          <View>
            <Text style={[styles.cardTitleSoft, { color: colors.textPrimary }]}>
              Meal Plan
            </Text>
            <Text style={[styles.cardSubtitleSoft, { color: colors.textSecondary }]}>
              Plan your week
            </Text>
          </View>
        </TouchableOpacity>

        {/* CARD 4: FAVORITES (Soft Cream Card) */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => router.push("/recipes")}
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#261D15" : "#FFF7ED",
              borderColor: isDark ? "#3D2E20" : "#FEE6CD",
            },
          ]}
        >
          <View
            style={[
              styles.softIconWrap,
              { backgroundColor: isDark ? "#3D2E20" : "#FDE8D3" },
            ]}
          >
            <Heart size={20} color="#EA580C" strokeWidth={2.2} />
          </View>
          <View>
            <Text style={[styles.cardTitleSoft, { color: colors.textPrimary }]}>
              Favorites
            </Text>
            <Text style={[styles.cardSubtitleSoft, { color: colors.textSecondary }]}>
              Your saved recipes
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginVertical: 12,
    gap: 12,
  },
  gridRow: {
    flexDirection: "row",
    gap: 12,
  },
  card: {
    flex: 1,
    minHeight: 126,
    borderRadius: 22,
    padding: 16,
    justifyContent: "space-between",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  scanCard: {
    shadowColor: "#FF7200",
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  greenCard: {
    shadowColor: "#1B4D3E",
    shadowOpacity: 0.15,
  },
  scanIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  greenIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  softIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  scanTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  scanSubtitle: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "rgba(255, 255, 255, 0.95)",
    lineHeight: 15,
  },
  scanSupporting: {
    fontSize: 10,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.85)",
    lineHeight: 15,
  },
  cardTitleSoft: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  cardSubtitleSoft: {
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 14,
  },
});
