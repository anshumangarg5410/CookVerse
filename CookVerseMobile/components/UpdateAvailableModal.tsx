import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";
import { Sparkles, CheckCircle2 } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { useAppUpdates } from "../context/UpdateContext";
import { Layout } from "../constants/Layout";

export const UpdateAvailableModal: React.FC = () => {
  const { colors } = useTheme();
  const {
    isPostUpdateNoticeVisible,
    dismissPostUpdateNotice,
  } = useAppUpdates();

  if (!isPostUpdateNoticeVisible) {
    return null;
  }

  return (
    <Modal
      visible={isPostUpdateNoticeVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={dismissPostUpdateNotice}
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
          {/* Success Badge */}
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
              <CheckCircle2 size={28} color={colors.accentGreen} />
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
              <Text style={[styles.sparkleText, { color: colors.primary }]}>
                App Updated
              </Text>
            </View>
          </View>

          {/* Title & Description */}
          <Text style={[styles.heading, { color: colors.textPrimary }]}>
            Congratulations! 🎉
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            CookVerse has been updated with a new update. Enjoy the latest features and improvements!
          </Text>

          {/* Dismiss Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={dismissPostUpdateNotice}
            accessibilityRole="button"
            accessibilityLabel="Awesome"
            style={[
              styles.awesomeButton,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={styles.awesomeButtonText}>Awesome!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: Layout.spacing.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 24,
    borderWidth: 1,
    padding: Layout.spacing.lg,
    gap: 14,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  chefBadge: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  sparklePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  sparkleText: {
    fontSize: 12,
    fontWeight: "700",
  },
  heading: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
  },
  awesomeButton: {
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  awesomeButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});

export default UpdateAvailableModal;
