/**
 * Notification Service for CookVerse Mobile
 * Manages user notifications, read/unread states, and badge counts.
 */
import * as SecureStore from "expo-secure-store";
import { UserData } from "./authService";

export interface AppNotification {
  id: string;
  type: "meal_reminder" | "recipe_recommendation" | "cooking_tip" | "app_update";
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionRoute?: string;
  actionLabel?: string;
  recipeId?: string;
}

const READ_NOTIFICATIONS_KEY = "cookverse_read_notification_ids";

// Listener callbacks for unread count changes
type UnreadCountListener = (count: number) => void;
const listeners = new Set<UnreadCountListener>();

let cachedReadIds: Set<string> | null = null;

async function getStoredReadIds(): Promise<Set<string>> {
  if (cachedReadIds) return cachedReadIds;
  try {
    const raw = await SecureStore.getItemAsync(READ_NOTIFICATIONS_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      cachedReadIds = new Set(arr);
      return cachedReadIds;
    }
  } catch (err) {
    console.warn("[NotificationService] Error reading stored read IDs:", err);
  }
  cachedReadIds = new Set();
  return cachedReadIds;
}

async function persistReadIds(ids: Set<string>) {
  cachedReadIds = ids;
  try {
    await SecureStore.setItemAsync(
      READ_NOTIFICATIONS_KEY,
      JSON.stringify(Array.from(ids))
    );
  } catch (err) {
    console.warn("[NotificationService] Error persisting read IDs:", err);
  }
}

export const notificationService = {
  /**
   * Generates and returns active notifications based on user preferences and state.
   */
  async getNotifications(currentUser?: UserData | null): Promise<AppNotification[]> {
    const readIds = await getStoredReadIds();
    const notificationsPref = currentUser?.notifications;

    const items: AppNotification[] = [];

    // 1. Meal Reminder (if enabled or default true)
    if (notificationsPref?.mealPlanReminders !== false) {
      items.push({
        id: "notif-meal-today",
        type: "meal_reminder",
        title: "Meal Plan Reminder",
        message: "Your Mediterranean Salmon Bowl is scheduled for today's lunch.",
        timestamp: "25m ago",
        isRead: readIds.has("notif-meal-today"),
        actionRoute: "/(tabs)/meal-planner",
        actionLabel: "View Meal Plan",
      });
    }

    // 2. Personalized Recipe Recommendation (if enabled or default true)
    if (notificationsPref?.recipeRecommendations !== false) {
      const diet =
        currentUser?.dietaryPreferences && currentUser.dietaryPreferences.length > 0
          ? currentUser.dietaryPreferences[0]
          : "Healthy";

      items.push({
        id: "notif-recipe-rec",
        type: "recipe_recommendation",
        title: `Recommended for You (${diet})`,
        message: "Creamy Garlic Pasta is trending today! Ready in just 20 minutes.",
        timestamp: "2h ago",
        isRead: readIds.has("notif-recipe-rec"),
        actionRoute: "/recipe/pop-1",
        actionLabel: "View Recipe",
        recipeId: "pop-1",
      });
    }

    // 3. Chef Cooking Tip
    items.push({
      id: "notif-chef-tip",
      type: "cooking_tip",
      title: "Chef Robot Tip of the Day",
      message: "Store your fresh herbs with their stems in a jar of water to keep them crisp for up to 2 weeks.",
      timestamp: "5h ago",
      isRead: readIds.has("notif-chef-tip"),
    });

    // 4. App & Cooking Feature Update
    if (notificationsPref?.marketingUpdates !== false) {
      items.push({
        id: "notif-app-version",
        type: "app_update",
        title: "CookVerse Ready",
        message: "Smart Ingredient Scanner and AI Diet Planner are fully calibrated for your account.",
        timestamp: "1d ago",
        isRead: readIds.has("notif-app-version"),
        actionRoute: "/(tabs)/scanner",
        actionLabel: "Try Scanner",
      });
    }

    return items;
  },

  /**
   * Get total unread notifications count
   */
  async getUnreadCount(currentUser?: UserData | null): Promise<number> {
    const list = await this.getNotifications(currentUser);
    const count = list.filter((n) => !n.isRead).length;
    return count;
  },

  /**
   * Mark a single notification as read
   */
  async markAsRead(id: string, currentUser?: UserData | null): Promise<void> {
    const readIds = await getStoredReadIds();
    readIds.add(id);
    await persistReadIds(readIds);

    const newCount = await this.getUnreadCount(currentUser);
    this.notifyListeners(newCount);
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(currentUser?: UserData | null): Promise<void> {
    const list = await this.getNotifications(currentUser);
    const readIds = await getStoredReadIds();
    list.forEach((n) => readIds.add(n.id));
    await persistReadIds(readIds);

    this.notifyListeners(0);
  },

  /**
   * Clear all notifications by marking them all read
   */
  async clearAll(currentUser?: UserData | null): Promise<void> {
    await this.markAllAsRead(currentUser);
  },

  /**
   * Subscribe to unread count updates
   */
  subscribe(listener: UnreadCountListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  notifyListeners(count: number) {
    listeners.forEach((fn) => {
      try {
        fn(count);
      } catch (err) {
        console.warn("[NotificationService] Listener error:", err);
      }
    });
  },
};

export default notificationService;
