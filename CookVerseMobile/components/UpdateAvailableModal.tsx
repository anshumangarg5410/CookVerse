import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from "react-native";
import { Sparkles, UtensilsCrossed, RefreshCw, AlertCircle } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useAppUpdates } from "../context/UpdateContext";
import { Layout } from "../constants/Layout";

export const UpdateAvailableModal: React.FC = () => {
  const { colors, isDark } = useTheme();
  const {
    isNotificationVisible,
    isDownloading,
    updateError,
    applyUpdateNow,
    dismissUpdateLater,
  } = useAppUpdates();

  if (!isNotificationVisible) {
    return null;
  }

  return (
    <Modal
      visible={isNotificationVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={isDownloading ? undefined : dismissUpdateLater}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.modalCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              shadowColor: colors.primary,
            },
          ]}
        >
          {/* Top Decorative Cooking Badge */}
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.chefBadge,
                {
                  backgroundColor: colors.badgeBg,
                  borderColor: colors.cardBorderActive,
                },
              ]}
            >
              <UtensilsCrossed size={26} color={colors.primary} />
            </View>
            <View
              style={[
                styles.sparklePill,
                {
                  backgroundColor: colors.badgeBg,
                  borderColor: colors.cardBorderActive,
                },
              ]}
            >
              <Sparkles size={12} color={colors.primary} />
              <Text style={[styles.sparkleText, { color: colors.primary }]}>Fresh from the Kitchen</Text>
            </View>
          </View>

          {/* Title & Description */}
          <Text style={[styles.heading, { color: colors.textPrimary }]}>
            A New CookVerse Update Is Here! 🍳
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            We've prepared something fresh for you! Update CookVerse to enjoy the latest improvements and features.
          </Text>

          {/* Friendly Error Notice with Retry */}
          {updateError ? (
            <View style={styles.errorBox}>
              <AlertCircle size={15} color="#EF4444" style={{ marginTop: 1 }} />
              <Text style={styles.errorText}>{updateError}</Text>
            </View>
          ) : null}

          {/* Buttons Row */}
          <View style={styles.buttonRow}>
            {/* Later Button */}
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={dismissUpdateLater}
              disabled={isDownloading}
              accessibilityRole="button"
              accessibilityLabel="Later"
              style={[
                styles.laterButton,
                {
                  backgroundColor: colors.cardElevated,
                  borderColor: colors.cardBorder,
                  opacity: isDownloading ? 0.45 : 1,
                },
              ]}
            >
              <Text style={[styles.laterButtonText, { color: colors.textSecondary }]}>
                Later
              </Text>
            </TouchableOpacity>

            {/* Update Now Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={applyUpdateNow}
              disabled={isDownloading}
              accessibilityRole="button"
              accessibilityLabel={isDownloading ? "Preparing Update" : "Update Now"}
              style={[
                styles.updateButton,
                {
                  backgroundColor: colors.primary,
                  opacity: isDownloading ? 0.8 : 1,
                },
              ]}
            >
              {isDownloading ? (
                <>
                  <ActivityIndicator size="small" color={colors.textInverse} style={styles.buttonSpinner} />
                  <Text style={[styles.updateButtonText, { color: colors.textInverse }]}>
                    Preparing Update...
                  </Text>
                </>
              ) : (
                <>
                  <RefreshCw size={15} color={colors.textInverse} style={styles.buttonIcon} />
                  <Text style={[styles.updateButtonText, { color: colors.textInverse }]}>
                    Update Now
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default UpdateAvailableModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    justifyContent: "center",
    alignItems: "center",
    padding: Layout.spacing.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: Layout.radius.xxl,
    borderWidth: 1.5,
    padding: Layout.spacing.xl,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 12,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Layout.spacing.md,
  },
  chefBadge: {
    width: 52,
    height: 52,
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sparklePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  sparkleText: {
    fontSize: 11,
    fontWeight: "700",
  },
  heading: {
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: -0.4,
    lineHeight: 25,
    marginBottom: Layout.spacing.sm,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: Layout.spacing.lg,
    opacity: 0.85,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: Layout.spacing.sm,
    borderRadius: Layout.radius.md,
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    marginBottom: Layout.spacing.md,
  },
  errorText: {
    flex: 1,
    color: "#EF4444",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  buttonRow: {
    flexDirection: "row",
    gap: Layout.spacing.sm,
    justifyContent: "flex-end",
    marginTop: Layout.spacing.xs,
  },
  laterButton: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  laterButtonText: {
    fontSize: 14,
    fontWeight: "700",
  },
  updateButton: {
    flex: 1.4,
    minHeight: 48,
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: Layout.spacing.base,
    borderRadius: Layout.radius.lg,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF9828",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonIcon: {
    marginRight: 7,
  },
  buttonSpinner: {
    marginRight: 8,
  },
  updateButtonText: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
});
