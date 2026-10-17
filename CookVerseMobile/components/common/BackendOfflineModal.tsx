import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Platform,
} from "react-native";
import {
  ChefHat,
  RotateCw,
  Heart,
  AlertCircle,
  X,
} from "lucide-react-native";
import { useBackendHealth } from "../../context/BackendHealthContext";
import { useTheme } from "../../context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export const BackendOfflineModal: React.FC = () => {
  const { isHealthy, isInitialCheckDone, isRetrying, retryError, retry } =
    useBackendHealth();
  const { isDark } = useTheme();

  // Non-dismissible decorative close notice
  const [showCloseNotice, setShowCloseNotice] = useState(false);

  // Modal is only visible when initial check is done AND backend is unhealthy
  const isVisible = isInitialCheckDone && isHealthy === false;

  const handleDecorativeClose = () => {
    setShowCloseNotice(true);
    setTimeout(() => setShowCloseNotice(false), 2500);
  };

  if (!isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        // Prevent hardware back button from closing the modal
        handleDecorativeClose();
      }}
    >
      <View style={styles.backdrop}>
        {/* Main Card Container */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: isDark ? "#1A1613" : "#FFFDF9",
              borderColor: isDark ? "#382F28" : "#EFE4D6",
            },
          ]}
        >
          {/* Top Bar */}
          <View style={styles.topBar}>
            {/* CookVerse Logo */}
            <View style={styles.brandRow}>
              <View style={styles.logoBadge}>
                <ChefHat size={18} color="#FFFFFF" />
              </View>
              <Text
                style={[
                  styles.brandText,
                  { color: isDark ? "#FFF4E6" : "#2B1810" },
                ]}
              >
                Cook<Text style={styles.orangeText}>Verse</Text>
              </Text>
            </View>

            {/* Decorative Close Button */}
            <TouchableOpacity
              onPress={handleDecorativeClose}
              activeOpacity={0.7}
              style={[
                styles.closeButton,
                {
                  backgroundColor: isDark ? "#29211B" : "#F5EFE6",
                  borderColor: isDark ? "#44362B" : "#E8DEC0",
                },
              ]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={16} color={isDark ? "#D8CCC1" : "#786558"} />
            </TouchableOpacity>
          </View>

          {/* Close feedback notice */}
          {showCloseNotice && (
            <View style={styles.noticeToast}>
              <Text style={styles.noticeToastText}>
                Kitchen offline — please use the Try Again button below.
              </Text>
            </View>
          )}

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            bounces={false}
          >
            {/* Robot Clipart */}
            <View style={styles.robotContainer}>
              <Image
                source={
                  isDark
                    ? require("../../assets/images/errorRobotDark.png")
                    : require("../../assets/images/errorRobotLight.png")
                }
                style={styles.robotImage}
                resizeMode="contain"
              />
            </View>

            {/* Content Details */}
            <View style={styles.contentSection}>
              {/* Oops! Badge */}
              <View style={styles.oopsBadge}>
                <Text style={styles.oopsText}>Oops!</Text>
              </View>

              {/* Title */}
              <Text
                style={[
                  styles.title,
                  { color: isDark ? "#FFF4E6" : "#2B1810" },
                ]}
              >
                Our Kitchen is Taking a Break
              </Text>

              {/* Description */}
              <Text
                style={[
                  styles.description,
                  { color: isDark ? "#E0D5CB" : "#6B574B" },
                ]}
              >
                Looks like our servers are temporarily unavailable. We're working
                hard to get everything back and cooking soon! 🍲
              </Text>

              {/* 3 Step Status Section */}
              <View style={styles.stepsRow}>
                {/* Step 1 */}
                <View
                  style={[
                    styles.stepCard,
                    {
                      backgroundColor: isDark ? "#27201B" : "#F7F2E9",
                      borderColor: isDark ? "#44372D" : "#EDE4D5",
                    },
                  ]}
                >
                  <View style={[styles.stepIconWrap, { backgroundColor: "rgba(255, 100, 34, 0.15)" }]}>
                    <ChefHat size={16} color="#FF6422" />
                  </View>
                  <Text
                    style={[
                      styles.stepText,
                      { color: isDark ? "#F5EDE4" : "#4A3528" },
                    ]}
                  >
                    Checking our servers
                  </Text>
                </View>

                {/* Step 2 */}
                <View
                  style={[
                    styles.stepCard,
                    {
                      backgroundColor: isDark ? "#27201B" : "#F7F2E9",
                      borderColor: isDark ? "#44372D" : "#EDE4D5",
                    },
                  ]}
                >
                  <View style={[styles.stepIconWrap, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
                    <RotateCw size={16} color="#F59E0B" />
                  </View>
                  <Text
                    style={[
                      styles.stepText,
                      { color: isDark ? "#F5EDE4" : "#4A3528" },
                    ]}
                  >
                    Restoring everything
                  </Text>
                </View>

                {/* Step 3 */}
                <View
                  style={[
                    styles.stepCard,
                    {
                      backgroundColor: isDark ? "#27201B" : "#F7F2E9",
                      borderColor: isDark ? "#44372D" : "#EDE4D5",
                    },
                  ]}
                >
                  <View style={[styles.stepIconWrap, { backgroundColor: "rgba(16, 185, 129, 0.15)" }]}>
                    <Heart size={16} color="#10B981" />
                  </View>
                  <Text
                    style={[
                      styles.stepText,
                      { color: isDark ? "#F5EDE4" : "#4A3528" },
                    ]}
                  >
                    Back to recipes soon
                  </Text>
                </View>
              </View>

              {/* Try Again Button */}
              <TouchableOpacity
                onPress={retry}
                disabled={isRetrying}
                activeOpacity={0.88}
                style={[
                  styles.tryAgainButton,
                  isRetrying && styles.buttonRetrying,
                ]}
              >
                {isRetrying ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <RotateCw size={18} color="#FFFFFF" strokeWidth={2.4} />
                )}
                <Text style={styles.tryAgainText}>
                  {isRetrying ? "Checking Kitchen..." : "Try Again"}
                </Text>
              </TouchableOpacity>

              {/* Retry Error Box */}
              {retryError ? (
                <View style={styles.errorBox}>
                  <AlertCircle size={15} color="#EF4444" style={styles.errorIcon} />
                  <Text style={styles.errorText}>{retryError}</Text>
                </View>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    zIndex: 999999,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "90%",
    borderRadius: 28,
    borderWidth: 1.5,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 20,
    overflow: "hidden",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#FF6422",
    alignItems: "center",
    justifyContent: "center",
  },
  brandText: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  orangeText: {
    color: "#FF6422",
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  noticeToast: {
    backgroundColor: "#FF6422",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginBottom: 10,
    alignSelf: "center",
  },
  noticeToastText: {
    color: "#FFFFFF",
    fontSize: 11.5,
    fontWeight: "600",
    textAlign: "center",
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 6,
  },
  robotContainer: {
    width: "100%",
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 4,
  },
  robotImage: {
    width: "100%",
    height: "100%",
  },
  contentSection: {
    width: "100%",
    alignItems: "center",
  },
  oopsBadge: {
    backgroundColor: "rgba(255, 100, 34, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(255, 100, 34, 0.35)",
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 8,
  },
  oopsText: {
    color: "#FF6422",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.4,
    textAlign: "center",
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 6,
  },
  stepsRow: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
    marginBottom: 18,
  },
  stepCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  stepIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  stepText: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 13,
  },
  tryAgainButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FF6422",
    shadowColor: "#FF6422",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonRetrying: {
    opacity: 0.75,
  },
  tryAgainText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 12,
    width: "100%",
    gap: 8,
  },
  errorIcon: {
    flexShrink: 0,
  },
  errorText: {
    color: "#F87171",
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
});

export default BackendOfflineModal;
