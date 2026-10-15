# 🍳 CookVerse Mobile App

> **AI-Powered Culinary, Recipe & Precision Nutrition Assistant for iOS & Android**  
> Built with React Native, Expo (SDK 57), Expo Router, and TypeScript. Fully synchronized with the CookVerse Web Platform & shared MongoDB backend.

<p align="left">
  <a href="https://expo.dev/artifacts/eas/zD3F9DyaK2HzZ8TFt7KdOcdLhlaredj0me7p4-M52pA.apk"><img src="https://img.shields.io/badge/Download%20APK-Android-FF9828?style=for-the-badge&logo=android&logoColor=white" alt="Download Android APK" /></a>
</p>

### 📲 Direct Android APK Download
Install CookVerse directly onto your Android device without requiring development tools:
- **Download Link**: 🚀 [CookVerse Mobile Android APK](https://expo.dev/artifacts/eas/zD3F9DyaK2HzZ8TFt7KdOcdLhlaredj0me7p4-M52pA.apk)

---

## 📱 Features & Mobile Experience

CookVerse Mobile is the native companion to the CookVerse Web Platform, sharing accounts, bookmarks, dietary preferences, and meal plans:

1. 🍱 **Feature-Selection Dashboard** (`app/(tabs)/index.tsx`):
   - Hero greeting and interactive AI Recipe Prompt generator.
   - 8-Module card grid with native clipart illustrations (*Discover Recipes, Meal Planner, Ingredient Scanner, Nutrition Insights, Saved Recipes, Shopping List, AI Diet Planner, Profile & Settings*).
2. 📖 **Discover Recipes** (`app/(tabs)/recipes.tsx`):
   - 1,200+ curated recipes with category filters, title search, and virtualized performance (`FlatList`).
3. 🍽️ **Recipe Details & Cook Mode** (`app/recipe/[id].tsx`):
   - High-res hero images, macro badges, chef AI tips, interactive ingredient checklist, and step-by-step instructions.
4. 🔖 **Saved Recipes** (`app/saved-recipes.tsx`):
   - Curated bookmarks synchronized with your web cookbook.
5. 📅 **7-Day Meal Planner** (`app/(tabs)/meal-planner.tsx`):
   - Daily breakfast, lunch, and dinner meal scheduling with caloric summaries.
6. 🛒 **Interactive Shopping List** (`app/shopping-list.tsx`):
   - Supermarket aisle categorization (*Produce, Dairy, Meat & Seafood, Pantry*) with custom add & checkoff.
7. 📷 **Ingredient Scanner** (`app/(tabs)/scanner.tsx`):
   - Viewfinder HUD, live multi-item detection simulation, and recipe pairing.
8. 📊 **Nutrition Insights** (`app/nutrition.tsx`):
   - Macro progress gauges, 7-day caloric consistency bar charts, and nutritional milestone tracking.
9. 🥗 **AI Diet Planner** (`app/diet-planner.tsx`):
   - Precision dietary approaches (*Mediterranean, High-Protein Clean, Plant-Based, Low-Carb*) and target macros.
10. ⚙️ **Comprehensive Settings** (`app/settings.tsx`):
    - Profile information editing, light/dark theme selector, dietary restriction chips, daily calorie/protein goals, and data export.
11. 🎨 **Dual Theme System** (`context/ThemeContext.tsx`):
    - Warm cream/beige Light Mode and Deep Charcoal Dark Mode with persistent storage.
12. 🔐 **Secure JWT Persistence** (`services/authService.ts`):
    - Uses `expo-secure-store` to keep user sessions authenticated across app restarts without re-login.

---

## 📁 Project Structure

```
CookVerseMobile/
├── app/                        # 🧭 Expo Router Screens & Navigation
│   ├── _layout.tsx             # Root layout: ThemeProvider, AuthProvider, Stack router
│   ├── (tabs)/                 # Bottom Tab Navigator (5 main tabs)
│   │   ├── _layout.tsx         # Bottom tab bar styling & Lucide icons
│   │   ├── index.tsx           # 🏠 Home: Feature-selection dashboard & AI Recipe generator
│   │   ├── recipes.tsx         # 📖 Recipes: Search catalog & category chips
│   │   ├── meal-planner.tsx    # 📅 Meal Planner: 7-day schedule & meal slots
│   │   ├── scanner.tsx         # 📷 Ingredient Scanner (Viewfinder & recognition)
│   │   └── profile.tsx         # 👤 Profile: Overview & settings link
│   ├── recipe/
│   │   └── [id].tsx            # 🍽️ Recipe Details: Dynamic screen with checklist & steps
│   ├── saved-recipes.tsx       # 🔖 Saved Recipes: Bookmarked personal cookbook
│   ├── shopping-list.tsx       # 🛒 Shopping List: Supermarket aisle grocery checklist
│   ├── nutrition.tsx           # 📊 Nutrition: Macro gauges & weekly consistency charts
│   ├── diet-planner.tsx        # 🥗 AI Diet Planner: Metabolic protocols & targets
│   └── settings.tsx            # ⚙️ Settings: Theme, dietary chips, goals, data export
├── assets/                     # 🎨 Clipart illustrations, mascots, splash & icons
│   ├── dashboard/              # 8 Module illustration badges (recipes, planner, scanner, etc.)
│   ├── demoProfielPicDark.png  # Mascot profile avatar (Dark mode)
│   └── demoProfielPicLight.png # Mascot profile avatar (Light mode)
├── components/                 # 🧱 Reusable Mobile UI Components
│   ├── AppHeader.tsx           # Top bar with adaptive theme avatar & settings shortcut
│   ├── AuthModal.tsx           # Login, registration & password reset modal
│   ├── EmptyState.tsx          # Card shown when search has no results
│   ├── LoadingIndicator.tsx    # Branded chef-hat loading spinner
│   ├── PrimaryButton.tsx       # Themed button with loading state & icon support
│   ├── QuickActionCard.tsx     # Shortcut buttons on Home
│   ├── RecipeCard.tsx          # Virtualized card component (vertical & horizontal)
│   ├── SearchInput.tsx         # Search input with clear button
│   └── SectionHeader.tsx       # Reusable section title with action link
├── constants/                  # 🎨 Theme Tokens & API Configuration
│   ├── Colors.ts               # LightColors & DarkColors tokens
│   ├── Layout.ts               # Spacing, dimensions, and border radii
│   └── api.ts                  # Production & local backend API endpoints
├── context/                    # 🔄 React Context Providers
│   ├── AuthContext.tsx         # Authentication session & user data management
│   └── ThemeContext.tsx        # Light / Dark / System theme provider with SecureStore
├── data/                       # 🗄️ Offline Mock Data
│   └── mockData.ts             # Complete recipes, 7-day plan, sample user profile
├── services/                   # ⚡ API & Service Layer
│   ├── authService.ts          # Live backend auth, SecureStore JWT, profile sync
│   └── recipeService.ts        # Simulated AI generator & catalog methods
├── types/                      # 🏷️ TypeScript Definitions
│   └── index.ts                # Recipe, Ingredient, DayPlan, UserProfile interfaces
├── app.json                    # ⚙️ Expo configuration
├── eas.json                    # 🚀 EAS Build configuration
├── package.json                # 📦 Dependencies and scripts
└── tsconfig.json               # 📘 TypeScript settings
```

---

## 🚀 How to Run the App on Your Phone (Fastest Way)

You do **not** need Android Studio or a USB cable to test the app on your physical phone!

### Step 1: Install Expo Go on Your Device
1. Open the App Store (iOS) or Google Play Store (Android) on your phone.
2. Search for **"Expo Go"** and install it.

### Step 2: Connect Phone and Computer to the Same Wi-Fi
Ensure your computer and mobile phone are connected to the **same local Wi-Fi network**.

### Step 3: Start the Development Server
Open your terminal, navigate to the `CookVerseMobile` folder, and run:

```bash
cd CookVerseMobile
npx expo start
```

### Step 4: Scan the QR Code
1. A QR code will appear in your terminal.
2. Open **Expo Go** on your phone.
3. Tap **"Scan QR code"** (or use the iOS Camera app).
4. The JavaScript bundle will download to your phone and the app will open immediately!

> 💡 **Tip if Wi-Fi scanning fails:**  
> If your Wi-Fi has isolation or firewall restrictions, use tunnel mode:
> ```bash
> npx expo start --tunnel
> ```

---

## 🧪 Verification & Type Checking

To verify that all TypeScript types compile without errors:

```bash
npx tsc --noEmit
```

---

## 📄 License

Licensed under the **MIT License**. Part of the CookVerse culinary intelligence ecosystem.
