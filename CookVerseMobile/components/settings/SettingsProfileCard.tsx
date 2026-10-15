import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { ChevronRight, Crown } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { getUserAvatarSource } from "../../utils/avatar";

const IMG_CHEF_HEART = require("../../assets/images/settings/settings-chef-heart.png");

interface SettingsProfileCardProps {
  onPress?: () => void;
}

export const SettingsProfileCard: React.FC<SettingsProfileCardProps> = ({ onPress }) => {
  const { colors, isDark } = useTheme();
  const { currentUser, isLoggedIn } = useAuth();

  const displayName = currentUser?.name || (isLoggedIn ? "CookVerse Chef" : "Anshuman Garg");
  const displayEmail = currentUser?.email || (isLoggedIn ? "chef@cookverse.ai" : "anshumangarg5410@gmail.com");
  const avatarSource = getUserAvatarSource(currentUser?.avatarUrl, isDark);

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "#211D19" : "#FFF7EB",
          borderColor: isDark ? "#2D2822" : "#F3E7D5",
        },
      ]}
    >
      {/* Left Column: Avatar + Info */}
      <View style={styles.leftColumn}>
        <View style={styles.userInfoRow}>
          {/* Avatar with orange ring */}
          <View style={[styles.avatarBorder, { borderColor: colors.primary }]}>
            <Image source={avatarSource} style={styles.avatarImage} />
          </View>

          {/* Name & Email & Premium badge */}
          <View style={styles.textDetails}>
            <View style={styles.nameRow}>
              <Text style={[styles.userName, { color: colors.textPrimary }]} numberOfLines={1}>
                {displayName}
              </Text>
              <ChevronRight size={15} color={colors.primary} strokeWidth={2.4} />
            </View>

            <Text style={[styles.userEmail, { color: colors.textSecondary }]} numberOfLines={1}>
              {displayEmail}
            </Text>

            {/* Premium Badge */}
            <View style={styles.premiumBadge}>
              <Crown size={11} color="#FF7A00" strokeWidth={2.5} />
              <Text style={styles.premiumText}>Premium</Text>
            </View>
          </View>
        </View>

        {/* Quote Bubble at bottom left */}
        <View
          style={[
            styles.quotePill,
            {
              backgroundColor: isDark ? "rgba(255, 152, 40, 0.12)" : "#FFEED9",
              borderColor: isDark ? "rgba(255, 152, 40, 0.25)" : "#FADFBF",
            },
          ]}
        >
          <Text style={[styles.quoteText, { color: colors.textPrimary }]}>
            "Good food brings good mood! 🌿"
          </Text>
        </View>
      </View>

      {/* Right Mascot: Robot Chef holding red heart */}
      <View style={styles.mascotWrapper}>
        <Image
          source={IMG_CHEF_HEART}
          style={styles.mascotImage}
          resizeMode="contain"
        />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 16,
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    position: "relative",
    overflow: "hidden",
  },
  leftColumn: {
    flex: 1,
    paddingRight: 8,
  },
  userInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarBorder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  textDetails: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  userName: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 1,
    marginBottom: 4,
  },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    backgroundColor: "rgba(255, 152, 40, 0.16)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  premiumText: {
    color: "#E67E10",
    fontSize: 10,
    fontWeight: "800",
  },
  quotePill: {
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  quoteText: {
    fontSize: 10.5,
    fontWeight: "600",
  },
  mascotWrapper: {
    width: 90,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
  },
  mascotImage: {
    width: "100%",
    height: "100%",
  },
});

export default SettingsProfileCard;
