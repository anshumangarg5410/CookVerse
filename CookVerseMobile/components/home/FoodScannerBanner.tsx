import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { ArrowRight, Leaf } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";

const IMG_SCANNER = require("../../assets/images/landing/hub-scan-product.png");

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
            backgroundColor: isDark ? "#171B14" : "#171B14",
            borderColor: isDark ? "rgba(34, 197, 94, 0.25)" : "rgba(34, 197, 94, 0.25)",
          },
        ]}
      >
        {/* Left Content */}
        <View style={styles.leftContent}>
          <View style={styles.headingRow}>
            <View style={styles.leafIconContainer}>
              <Leaf size={16} color="#22C55E" strokeWidth={2.4} />
            </View>
            <Text style={styles.heading}>
              Scan Food, Know Better
            </Text>
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>New</Text>
            </View>
          </View>

          <Text style={styles.subText}>
            Scan barcodes to get instant nutrition information and healthier choices.
          </Text>
        </View>

        {/* Right Illustration & Action Button */}
        <View style={styles.rightContent}>
          <Image
            source={IMG_SCANNER}
            style={styles.bannerImage}
            resizeMode="contain"
          />

          <View style={styles.arrowButton}>
            <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.5} />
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
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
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
    gap: 7,
    marginBottom: 6,
    flexWrap: "wrap",
  },
  leafIconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  heading: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.3,
    color: "#FFF4E6",
  },
  newBadge: {
    backgroundColor: "#16A34A",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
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
    color: "#A39B91",
  },
  rightContent: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    width: 95,
    height: 75,
  },
  bannerImage: {
    width: 90,
    height: 75,
  },
  arrowButton: {
    position: "absolute",
    right: -2,
    bottom: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FF9826",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF9826",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 4,
  },
});

export default FoodScannerBanner;
