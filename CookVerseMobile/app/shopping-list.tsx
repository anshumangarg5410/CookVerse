import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Plus,
  Check,
  Trash2,
  ShoppingCart,
  Sparkles,
  CheckCircle2,
  LogIn,
} from "lucide-react-native";
import { useRouter } from "expo-router";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { Layout } from "../constants/Layout";
import { syncService } from "../services/syncService";

interface ShoppingItem {
  id: string;
  name: string;
  category?: string;
  checked?: boolean;
}

const CATEGORIES = ["Produce", "Dairy", "Meat & Seafood", "Pantry", "Bakery", "Other"] as const;

export default function ShoppingListScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { isLoggedIn, openLogin } = useAuth();

  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [newItemName, setNewItemName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Produce");
  const [filterCategory, setFilterCategory] = useState<string>("All");

  const loadShoppingList = useCallback(async (isRefresh = false) => {
    if (!isLoggedIn) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await syncService.fetchSyncData();
      if (res.success && Array.isArray(res.data?.shoppingList)) {
        setItems(
          res.data.shoppingList.map((it: any) => ({
            id: String(it.id || it._id || `${Date.now()}-${Math.random()}`),
            name: String(it.name || ""),
            category: it.category || "Pantry",
            checked: Boolean(it.checked),
          }))
        );
      }
    } catch (err) {
      console.warn("[ShoppingList] Load failed:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    loadShoppingList();
  }, [loadShoppingList]);

  const handleAddItem = async () => {
    const trimmed = newItemName.trim();
    if (!trimmed) return;
    if (!isLoggedIn) {
      openLogin();
      return;
    }

    setSubmitting(true);
    const tempId = `temp-${Date.now()}`;
    const optimistic: ShoppingItem = {
      id: tempId,
      name: trimmed,
      category: selectedCategory,
      checked: false,
    };

    setItems((prev) => [optimistic, ...prev]);
    setNewItemName("");

    const res = await syncService.addShoppingItem(trimmed, selectedCategory);
    if (res.success && Array.isArray(res.data?.shoppingList)) {
      setItems(
        res.data.shoppingList.map((it: any) => ({
          id: String(it.id || it._id),
          name: String(it.name || ""),
          category: it.category || "Pantry",
          checked: Boolean(it.checked),
        }))
      );
    } else if (!res.success) {
      Alert.alert("Sync Error", res.message || "Could not add item to server.");
      loadShoppingList();
    }
    setSubmitting(false);
  };

  const handleToggleItem = async (item: ShoppingItem) => {
    const nextChecked = !item.checked;
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, checked: nextChecked } : it))
    );

    const res = await syncService.updateShoppingItem(item.id, { checked: nextChecked });
    if (!res.success) {
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, checked: item.checked } : it))
      );
    }
  };

  const handleDeleteItem = async (id: string) => {
    const previous = items;
    setItems((prev) => prev.filter((it) => it.id !== id));
    const res = await syncService.deleteShoppingItem(id);
    if (!res.success) {
      setItems(previous);
      Alert.alert("Error", res.message || "Could not delete item.");
    }
  };

  const handleClearCompleted = async () => {
    const remaining = items.filter((it) => !it.checked);
    const previous = items;
    setItems(remaining);
    const res = await syncService.syncShoppingList(remaining);
    if (!res.success) {
      setItems(previous);
      Alert.alert("Error", res.message || "Could not clear completed items.");
    }
  };

  const completedCount = useMemo(() => items.filter((i) => i.checked).length, [items]);
  const progressPct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const filteredItems = useMemo(() => {
    if (filterCategory === "All") return items;
    return items.filter((i) => (i.category || "Other") === filterCategory);
  }, [items, filterCategory]);

  const groupedItems = useMemo(() => {
    const groups: Record<string, ShoppingItem[]> = {};
    filteredItems.forEach((it) => {
      const cat = it.category || "Other";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(it);
    });
    return Object.entries(groups);
  }, [filteredItems]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top"]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.cardBorder }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Shopping List</Text>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            Synced across Web & Mobile
          </Text>
        </View>
        {completedCount > 0 && (
          <TouchableOpacity
            onPress={handleClearCompleted}
            style={[styles.clearBtn, { backgroundColor: colors.badgeBg }]}
          >
            <Text style={[styles.clearBtnText, { color: colors.primary }]}>
              Clear ({completedCount})
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {!isLoggedIn ? (
        <View style={styles.centerState}>
          <ShoppingCart size={48} color={colors.primary} />
          <Text style={[styles.stateTitle, { color: colors.textPrimary }]}>
            Sign in to sync your groceries
          </Text>
          <Text style={[styles.stateDesc, { color: colors.textSecondary }]}>
            Your shopping list automatically syncs between the CookVerse website and mobile app.
          </Text>
          <TouchableOpacity
            onPress={openLogin}
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
          >
            <LogIn size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadShoppingList(true)}
              tintColor={colors.primary}
            />
          }
        >
          {/* Progress Summary Card */}
          <View
            style={[
              styles.summaryCard,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <View style={styles.summaryTop}>
              <View style={styles.summaryLeft}>
                <CheckCircle2 size={20} color={colors.accentGreen} />
                <Text style={[styles.summaryTitle, { color: colors.textPrimary }]}>
                  {completedCount} of {items.length} items picked up
                </Text>
              </View>
              <Text style={[styles.summaryPct, { color: colors.primary }]}>{progressPct}%</Text>
            </View>
            <View
              style={[
                styles.progressTrack,
                { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  { width: `${progressPct}%`, backgroundColor: colors.accentGreen },
                ]}
              />
            </View>
          </View>

          {/* Add Item Input */}
          <View
            style={[
              styles.addCard,
              { backgroundColor: colors.card, borderColor: colors.cardBorder },
            ]}
          >
            <View style={styles.inputRow}>
              <TextInput
                value={newItemName}
                onChangeText={setNewItemName}
                placeholder="Add grocery item (e.g. Organic Spinach)..."
                placeholderTextColor={colors.textMuted}
                onSubmitEditing={handleAddItem}
                returnKeyType="done"
                style={[
                  styles.input,
                  {
                    color: colors.textPrimary,
                    backgroundColor: colors.surface,
                    borderColor: colors.cardBorder,
                  },
                ]}
              />
              <TouchableOpacity
                onPress={handleAddItem}
                disabled={submitting || !newItemName.trim()}
                style={[
                  styles.addBtn,
                  {
                    backgroundColor: newItemName.trim() ? colors.primary : colors.cardBorder,
                  },
                ]}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Plus size={20} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryPicker}
            >
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: active ? colors.primary : colors.surface,
                        borderColor: active ? colors.primary : colors.cardBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        { color: active ? "#FFFFFF" : colors.textSecondary },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {["All", ...CATEGORIES].map((cat) => {
              const active = filterCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setFilterCategory(cat)}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: active ? colors.badgeBg : "transparent",
                      borderColor: active ? colors.primary : colors.cardBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* List */}
          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : groupedItems.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <Sparkles size={32} color={colors.primary} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                Your shopping list is empty
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Add items above or send ingredients from your Meal Planner or Recipes.
              </Text>
            </View>
          ) : (
            groupedItems.map(([category, group]) => (
              <View key={category} style={styles.groupBlock}>
                <Text style={[styles.groupTitle, { color: colors.textSecondary }]}>
                  {category.toUpperCase()} ({group.length})
                </Text>
                <View
                  style={[
                    styles.groupCard,
                    { backgroundColor: colors.card, borderColor: colors.cardBorder },
                  ]}
                >
                  {group.map((item, idx) => (
                    <View
                      key={item.id}
                      style={[
                        styles.itemRow,
                        idx < group.length - 1 && {
                          borderBottomWidth: 1,
                          borderBottomColor: colors.cardBorder,
                        },
                      ]}
                    >
                      <TouchableOpacity
                        onPress={() => handleToggleItem(item)}
                        style={styles.itemCheckArea}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            {
                              borderColor: item.checked ? colors.accentGreen : colors.textMuted,
                              backgroundColor: item.checked ? colors.accentGreen : "transparent",
                            },
                          ]}
                        >
                          {item.checked && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                        </View>
                        <Text
                          style={[
                            styles.itemName,
                            {
                              color: item.checked ? colors.textMuted : colors.textPrimary,
                              textDecorationLine: item.checked ? "line-through" : "none",
                            },
                          ]}
                        >
                          {item.name}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleDeleteItem(item.id)}
                        style={styles.deleteBtn}
                      >
                        <Trash2 size={17} color={colors.accentRed} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Layout.spacing.md,
    paddingVertical: Layout.spacing.sm + 4,
    borderBottomWidth: 1,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: { flex: 1 },
  headerTitle: { fontSize: 19, fontWeight: "800" },
  headerSub: { fontSize: 12, marginTop: 2 },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  clearBtnText: { fontSize: 12, fontWeight: "700" },
  scrollContent: {
    padding: Layout.spacing.md,
    paddingBottom: 40,
    gap: 14,
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  summaryTitle: { fontSize: 14, fontWeight: "700" },
  summaryPct: { fontSize: 14, fontWeight: "800" },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 999 },
  addCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  inputRow: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryPicker: { gap: 8 },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  catChipText: { fontSize: 12, fontWeight: "600" },
  filterRow: { gap: 8, paddingVertical: 2 },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterPillText: { fontSize: 12, fontWeight: "700" },
  loadingWrap: { paddingVertical: 40, alignItems: "center" },
  emptyCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700", marginTop: 4 },
  emptySub: { fontSize: 13, textAlign: "center", lineHeight: 19 },
  groupBlock: { gap: 6 },
  groupTitle: { fontSize: 11, fontWeight: "800", letterSpacing: 0.8, marginLeft: 4 },
  groupCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: "space-between",
  },
  itemCheckArea: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  itemName: { fontSize: 15, fontWeight: "600", flex: 1 },
  deleteBtn: { padding: 6 },
  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  stateTitle: { fontSize: 18, fontWeight: "800", textAlign: "center" },
  stateDesc: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 6,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
});
