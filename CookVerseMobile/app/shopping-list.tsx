import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ShoppingCart,
  Plus,
  Check,
  Trash2,
  ArrowLeft,
  Sparkles,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { Layout } from "../constants/Layout";
import { syncService } from "../services/syncService";

interface GroceryItem {
  id: string;
  name: string;
  category: string;
  checked: boolean;
}

const CATEGORIES = ["Produce", "Dairy", "Meat & Seafood", "Pantry"];

export default function ShoppingListScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [items, setItems] = useState<GroceryItem[]>([
    { id: "1", name: "Fresh Italian Basil", category: "Produce", checked: false },
    { id: "2", name: "Cherry Tomatoes (1 punnet)", category: "Produce", checked: true },
    { id: "3", name: "Extra Virgin Olive Oil (500ml)", category: "Pantry", checked: false },
    { id: "4", name: "Rigatoni or Penne Pasta (500g)", category: "Pantry", checked: false },
    { id: "5", name: "Fresh Atlantic Salmon (2 pcs)", category: "Meat & Seafood", checked: true },
    { id: "6", name: "Organic Hass Avocados (2 pcs)", category: "Produce", checked: false },
    { id: "7", name: "Greek Whole Milk Yogurt", category: "Dairy", checked: false },
    { id: "8", name: "Aged Parmigiano Reggiano", category: "Dairy", checked: true },
  ]);

  const [newItemName, setNewItemName] = useState("");
  const [selectedCat, setSelectedCat] = useState("Produce");

  React.useEffect(() => {
    let isMounted = true;
    syncService.fetchSyncData().then((res) => {
      if (isMounted && res.success && res.data?.shoppingList && res.data.shoppingList.length > 0) {
        setItems(res.data.shoppingList);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleItem = (id: string) => {
    setItems((prev) => {
      const next = prev.map((it) => (it.id === id ? { ...it, checked: !it.checked } : it));
      syncService.syncShoppingList(next);
      return next;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((it) => it.id !== id);
      syncService.syncShoppingList(next);
      return next;
    });
  };

  const addItem = () => {
    if (!newItemName.trim()) return;
    const newItem = {
      id: Date.now().toString(),
      name: newItemName.trim(),
      category: selectedCat,
      checked: false,
    };
    setItems((prev) => {
      const next = [...prev, newItem];
      syncService.syncShoppingList(next);
      return next;
    });
    setNewItemName("");
    Keyboard.dismiss();
  };

  const clearCompleted = () => {
    setItems((prev) => {
      const next = prev.filter((it) => !it.checked);
      syncService.syncShoppingList(next);
      return next;
    });
  };

  const checkedCount = items.filter((i) => i.checked).length;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* ── Top Bar ── */}
      <View style={[styles.topBar, { borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>Shopping List</Text>
          <Text style={[styles.pageSubtitle, { color: colors.textSecondary }]}>
            {checkedCount} of {items.length} purchased
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={clearCompleted}
          style={[styles.pillAction, { backgroundColor: colors.badgeBg }]}
        >
          <Text style={[styles.pillActionText, { color: colors.primary }]}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Add Item Card ── */}
        <View
          style={[
            styles.addCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
            },
          ]}
        >
          <Text style={[styles.cardHeading, { color: colors.textPrimary }]}>
            Add Custom Grocery Item
          </Text>

          {/* Item Name Input */}
          <View style={[styles.inputRow, { backgroundColor: colors.cardElevated, borderColor: colors.cardBorder }]}>
            <TextInput
              style={[styles.textInput, { color: colors.textPrimary }]}
              value={newItemName}
              onChangeText={setNewItemName}
              placeholder="e.g. Sourdough loaf, almond milk..."
              placeholderTextColor={colors.textMuted}
              returnKeyType="done"
              onSubmitEditing={addItem}
            />
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={addItem}
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
            >
              <Plus size={18} color={colors.textInverse} />
            </TouchableOpacity>
          </View>

          {/* Category Chips Selector */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {CATEGORIES.map((cat) => {
              const active = selectedCat === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setSelectedCat(cat)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor: active ? colors.primary : colors.cardElevated,
                      borderColor: active ? colors.primary : colors.cardBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: active ? colors.textInverse : colors.textSecondary },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Items by Category ── */}
        {CATEGORIES.map((cat) => {
          const catItems = items.filter((i) => i.category === cat);
          if (catItems.length === 0) return null;

          return (
            <View key={cat} style={styles.categorySection}>
              <Text style={[styles.categoryHeader, { color: colors.primary }]}>
                {cat}
              </Text>

              {catItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.7}
                  onPress={() => toggleItem(item.id)}
                  style={[
                    styles.itemRow,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.cardBorder,
                      opacity: item.checked ? 0.6 : 1,
                    },
                  ]}
                >
                  <View style={styles.itemLeft}>
                    <View
                      style={[
                        styles.checkbox,
                        {
                          backgroundColor: item.checked ? colors.primary : "transparent",
                          borderColor: item.checked ? colors.primary : colors.cardBorder,
                        },
                      ]}
                    >
                      {item.checked ? <Check size={13} color={colors.textInverse} /> : null}
                    </View>
                    <Text
                      style={[
                        styles.itemTitle,
                        {
                          color: colors.textPrimary,
                          textDecorationLine: item.checked ? "line-through" : "none",
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => removeItem(item.id)}
                    style={styles.deleteBtn}
                  >
                    <Trash2 size={15} color="#EF4444" />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.base,
    paddingVertical: Layout.spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleWrap: {
    alignItems: "center",
  },
  pageTitle: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    marginTop: 1,
  },
  pillAction: {
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 7,
    borderRadius: Layout.radius.full,
  },
  pillActionText: {
    fontSize: 12,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: Layout.spacing.base,
    paddingBottom: Layout.spacing.xxl,
  },
  addCard: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    padding: Layout.spacing.base,
    marginBottom: Layout.spacing.base,
  },
  cardHeading: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: Layout.spacing.sm,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    paddingLeft: Layout.spacing.md,
    paddingRight: 6,
    height: 48,
    marginBottom: Layout.spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: 13,
    fontWeight: "500",
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: Layout.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  catScroll: {
    marginTop: 2,
  },
  catChip: {
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: 6,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
    marginRight: Layout.spacing.xs,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  categorySection: {
    marginBottom: Layout.spacing.base,
  },
  categoryHeader: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: Layout.spacing.xs,
    marginTop: 4,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.md,
    borderRadius: Layout.radius.lg,
    borderWidth: 1,
    marginBottom: 8,
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: Layout.spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Layout.spacing.md,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: "600",
    flex: 1,
  },
  deleteBtn: {
    padding: 4,
  },
});
