import React from "react";
import { Tabs } from "expo-router";
import { StyleSheet, View, TouchableOpacity, Platform } from "react-native";
import {
  Home,
  UtensilsCrossed,
  Plus,
  CalendarDays,
  User,
  ScanLine,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";

export default function TabLayout() {
  const { colors, isDark } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: isDark ? "#8E8277" : "#A69B90",
        tabBarStyle: {
          backgroundColor: isDark ? "#171412" : "#FFFDFC",
          borderTopWidth: 1,
          borderTopColor: isDark ? "#282420" : "#EFE6D9",
          height: Platform.OS === "ios" ? 82 : 62,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      {/* 1. Home */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Home size={size || 22} color={color} strokeWidth={2.2} />
          ),
        }}
      />

      {/* 2. Recipes */}
      <Tabs.Screen
        name="recipes"
        options={{
          title: "Recipes",
          tabBarIcon: ({ color, size }) => (
            <UtensilsCrossed size={size || 22} color={color} strokeWidth={2.2} />
          ),
        }}
      />

      {/* 3. Central Add / AI Recipe */}
      <Tabs.Screen
        name="create"
        options={{
          title: "",
          tabBarButton: ({ onPress, accessibilityState }) => (
            <TouchableOpacity
              onPress={onPress}
              accessibilityState={accessibilityState}
              activeOpacity={0.88}
              style={styles.centralButtonWrapper}
            >
              <View style={[styles.centralButton, { backgroundColor: colors.primary }]}>
                <Plus size={24} color="#FFFFFF" strokeWidth={2.6} />
              </View>
            </TouchableOpacity>
          ),
        }}
      />

      {/* 4. Planner */}
      <Tabs.Screen
        name="meal-planner"
        options={{
          title: "Planner",
          tabBarIcon: ({ color, size }) => (
            <CalendarDays size={size || 22} color={color} strokeWidth={2.2} />
          ),
        }}
      />

      {/* 5. Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <User size={size || 22} color={color} strokeWidth={2.2} />
          ),
        }}
      />

      {/* Hidden Scanner Screen (accessible via /scanner) */}
      <Tabs.Screen
        name="scanner"
        options={{
          href: null,
          tabBarIcon: ({ color, size }) => (
            <ScanLine size={size || 22} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarLabel: {
    fontSize: 10.5,
    fontWeight: "700",
    marginTop: 2,
  },
  tabBarItem: {
    paddingVertical: 2,
  },
  centralButtonWrapper: {
    top: -16,
    justifyContent: "center",
    alignItems: "center",
  },
  centralButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF7A00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
});
