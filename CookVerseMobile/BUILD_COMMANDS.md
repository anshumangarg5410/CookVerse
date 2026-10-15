# CookVerse Mobile — Build & OTA Update Commands

Keep this file handy for building your Android APK and publishing OTA updates.

---

### 1. Build Android APK (New Installable APK)
Run this whenever you change native dependencies or the app launcher icon:
```bash
cd CookVerseMobile
eas build --platform android --profile production
```

*(Optional) If you want to build locally on your MacBook without EAS cloud queues:*
```bash
cd CookVerseMobile
eas build --platform android --profile production --local
```

---

### 2. Publish Over-the-Air (OTA) Updates
Run this whenever you change JavaScript code, screens, UI styles, or assets. No need to reinstall the APK!
```bash
cd CookVerseMobile
eas update --channel production --message "describe your update here"
```

---

### 3. Roll Back a Problematic OTA Update
```bash
cd CookVerseMobile
eas update:rollback --channel production
```

---

### 4. Run Development Server
```bash
cd CookVerseMobile
npx expo start
```
* Press `w` to open web in browser.
* Press `a` to open on connected Android device/emulator.
* Scan the QR code with the Expo Go app.
