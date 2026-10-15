import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { ArrowRight } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const IMG_SCANNER = require("../../assets/images/food-scanner.png");

export const FoodScannerBanner: React.FC = () => {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPress={() => router.push("/scanner")}
        style={[
          styles.bannerCard,
          {
            backgroundColor: isDark ? "#211D19" : "#FFF7EB",
            borderColor: isDark ? "#2D2822" : "#F3E7D5",
          },
        ]}
      >
        {/* Left Content */}
        <View style={styles.leftContent}>
          <View style={styles.headingRow}>
            <Text style={[styles.heading, { color: colors.textPrimary }]}>
              Scan Food, Know Better
            </Text>
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>New</Text>
            </View>
          </View>

          <Text style={[styles.subText, { color: colors.textSecondary }]}>
            Scan barcodes to get instant nutrition{"\n"}information and healthier choices.
          </Text>
        </View>

        {/* Right Illustration & Action Button */}
        <View style={styles.rightContent}>
          <Image
            source={IMG_SCANNER}
            style={styles.bannerImage}
            resizeMode="contain"
          />

          <View style={[styles.arrowButton, { backgroundColor: colors.primary }]}>
            <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.4} />
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginVertical: 10,
  },
  bannerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    position: "relative",
    overflow: "hidden",
  },
  leftContent: {
    flex: 1,
    paddingRight: 6,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 5,
    flexWrap: "wrap",
  },
  heading: {
    fontSize: 14.5,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  newBadge: {
    backgroundColor: "#16A34A",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  newBadgeText: {
    color: "#FFFFFF",
    fontSize: 9.5,
    fontWeight: "800",
  },
  subText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "500",
  },
  rightContent: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bannerImage: {
    width: 95,
    height: 75,
  },
  arrowButton: {
    position: "absolute",
    right: -4,
    top: 22,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
});

export default FoodScannerBanner;
