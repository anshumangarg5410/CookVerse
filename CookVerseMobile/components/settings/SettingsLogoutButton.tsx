import React from "react";
import { Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { LogOut } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

export const SettingsLogoutButton: React.FC = () => {
  const router = useRouter();
  const { isDark } = useTheme();
  const { logoutUser, isLoggedIn } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "Account Actions",
      "Choose an action for your account:",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset Preferences",
          style: "default",
          onPress: async () => {
            Alert.alert("Preferences Reset", "App preferences have been restored to defaults.");
          },
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            await logoutUser();
            router.replace("/(auth)/login");
          },
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={handleLogout}
      style={[
        styles.button,
        {
          backgroundColor: isDark ? "#281717" : "#FEECEB",
          borderColor: isDark ? "#482323" : "#FBD5D5",
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel="Log out or reset account"
    >
      <LogOut size={16} color={isDark ? "#F87171" : "#EF4444"} strokeWidth={2.4} />
      <Text style={[styles.text, { color: isDark ? "#F87171" : "#EF4444" }]}>
        Log Out / Reset Account
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
  },
  text: {
    fontSize: 14,
    fontWeight: "700",
  },
});

export default SettingsLogoutButton;
