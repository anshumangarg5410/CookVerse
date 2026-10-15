import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from "react-native";
import { Sparkles, ArrowDownCircle, RefreshCw } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useAppUpdates } from "../context/UpdateContext";
import { Layout } from "../constants/Layout";

export const UpdateNotification: React.FC = () => {
  const { colors } = useTheme();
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
    <Modal visible={isNotificationVisible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              shadowColor: colors.primary,
            },
          ]}
        >
          {/* Header Icon + Title */}
          <View style={styles.headerRow}>
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: colors.badgeBg,
                  borderColor: colors.cardBorderActive,
                },
              ]}
            >
              {isDownloading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <ArrowDownCircle size={22} color={colors.primary} />
              )}
            </View>

            <View style={styles.headerTextWrap}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>
                  {isDownloading ? "Downloading Update..." : "Update Available"}
                </Text>
                <Sparkles size={13} color={colors.primary} style={{ marginLeft: 4 }} />
              </View>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {isDownloading
                  ? "Fetching the latest culinary features and improvements..."
                  : "A fresh CookVerse update is ready to install."}
              </Text>
            </View>
          </View>

          {/* Error Message if any */}
          {updateError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{updateError}</Text>
            </View>
          ) : null}

          {/* Action Buttons: "Later" and "Update Now" */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={dismissUpdateLater}
              disabled={isDownloading}
              style={[
                styles.laterButton,
                {
                  backgroundColor: colors.cardElevated,
                  borderColor: colors.cardBorder,
                  opacity: isDownloading ? 0.5 : 1,
                },
              ]}
            >
              <Text style={[styles.laterButtonText, { color: colors.textSecondary }]}>
                Later
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={applyUpdateNow}
              disabled={isDownloading}
              style={[
                styles.updateNowButton,
                {
                  backgroundColor: colors.primary,
                  opacity: isDownloading ? 0.7 : 1,
                },
              ]}
            >
              {isDownloading ? (
                <ActivityIndicator size="small" color={colors.textInverse} style={{ marginRight: 6 }} />
              ) : (
                <RefreshCw size={14} color={colors.textInverse} style={{ marginRight: 6 }} />
              )}
              <Text style={[styles.updateNowButtonText, { color: colors.textInverse }]}>
                {isDownloading ? "Installing..." : "Update Now"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default UpdateNotification;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
    padding: Layout.spacing.base,
    paddingBottom: Layout.spacing.xl,
  },
  card: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1.5,
    padding: Layout.spacing.base,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Layout.spacing.md,
    marginBottom: Layout.spacing.md,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  errorBox: {
    padding: 8,
    borderRadius: Layout.radius.md,
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    marginBottom: Layout.spacing.sm,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 11,
    fontWeight: "600",
  },
  buttonRow: {
    flexDirection: "row",
    gap: Layout.spacing.sm,
    justifyContent: "flex-end",
    marginTop: 4,
  },
  laterButton: {
    paddingVertical: 10,
    paddingHorizontal: Layout.spacing.lg,
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  laterButtonText: {
    fontSize: 13,
    fontWeight: "600",
  },
  updateNowButton: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: Layout.spacing.xl,
    borderRadius: Layout.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  updateNowButtonText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
