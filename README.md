# 📱 SnapSweep — Private & Unlimited Gallery Manager

![Expo SDK 54](https://img.shields.io/badge/Expo-SDK%2054-000000?style=for-the-badge&logo=expo)
![React Native](https://img.shields.io/badge/React_Native-0.81-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript)
![Offline First](https://img.shields.io/badge/100%25-Offline%20%26%20Private-10B981?style=for-the-badge)

A high-performance, gesture-driven mobile application for decluttering your phone's photo library, managing albums, sorting by calendar timeline, and recovering gigabytes of storage space.

---

## 🎯 Motivation & Why This Project Exists

This application was created out of personal frustration with commercial gallery decluttering apps (such as _Picnic_ and similar subscription tools):

1. **Freedom from Paywalls & Limits**: Most commercial apps limit how many photos you can review per day or charge expensive monthly subscriptions ($10–$15/month) just to clean your own device's storage.
2. **100% Local Security & Privacy**: Commercial apps often upload your media library metadata to remote servers. This app runs **100% locally on your phone**. Your personal photos **NEVER leave your device** and no external cloud servers are ever connected.
3. **Built for Personal Use & Sharing**: A free, unlimited, state-of-the-art solution built for personal use and sharing with friends and family.

---

## 📲 How to Install & Run on Your Phone (Free)

### 🤖 Android — Standalone APK (Full Native Gallery Access)

Because Google restricts photo library access inside Expo Go on Android 13+, Android users should install the **standalone APK** directly (100% free, no Expo login or Google Play needed, full native gallery & batch delete access):

1. Download the `.apk` directly on your Android phone (or scan the QR code below):
   - 📦 **[Direct Download SnapSweep.apk](https://expo.dev/artifacts/eas/Vnoa0atgG3MXDG4w6Wb1KSnUAXJEuGHePqKGMMCfRWg.apk)**

<p align="center">
  <img src="./assets/images/android-apk-qr-code.png" alt="Scan to Download Android APK" width="240" />
</p>

2. Tap the downloaded `.apk` file to install (approve **"Install unknown apps"** when prompted once).
3. Open **SnapSweep**, grant photo & video permissions, and enjoy full decluttering!

### 🍏 iPhone (iOS) — Expo Go (Full Native Gallery Access)

Due to Apple requiring an Apple Developer Account (**$99/year**) to distribute standalone iOS apps outside the App Store, iOS users run the app via **Expo Go** (100% free, with full native iOS photo library access):

1. **Install Expo Go** on your iPhone:
   - 🍏 [Expo Go on App Store (iOS)](https://apps.apple.com/app/expo-go/id982107779)
2. **Scan the QR Code** below using your iPhone's camera (or open the deep-link [`exp://u.expo.dev/95098d4a-e671-4afa-b5d3-20ad9ab4a267?runtime-version=exposdk:54.0.0&channel-name=preview`](exp://u.expo.dev/95098d4a-e671-4afa-b5d3-20ad9ab4a267?runtime-version=exposdk:54.0.0&channel-name=preview)):

<p align="center">
  <img src="./assets/images/expo-qr-code.png" alt="Scan Expo Go QR Code" width="240" />
</p>

3. **Enjoy Decluttering!** Grant photo library access when prompted and start swiping.

> **Note:** Android users who open the Expo Go link will see **Preview Mode** (sample photos). Use the **Android APK** above for full real gallery access.

---

## ✨ Key Features

- 🖼️ **60fps Gesture Swipe Deck**: Swipe left to stage in trash queue, swipe right to keep, double-tap to favorite, or tap skip. Includes smooth spring physics (`react-native-reanimated`) and haptic feedback (`expo-haptics`).
- 🗑️ **Reversible Staged Trash Bin**: Photos staged in trash are safe until explicitly confirmed. Features full-screen preview modals, 1-tap restore, and native batch deletion (`MediaLibrary.deleteAssetsAsync()`).
- 👥 **Side-by-Side Near-Duplicate Compare**: Pure-JS 64-bit perceptual dHash algorithm that detects duplicate photos and burst shots for side-by-side comparison.
- 🔲 **Smart Album Auto-Categorization**: Imports system albums and categorizes them automatically into _Camera & Recents_, _Screenshots_, _Social Media_ (WhatsApp/Telegram/Instagram), _Favorites_, and _Custom User Albums_.
- 📅 **Calendar Month Timeline**: Groups your entire photo library by Year and Month (`July 2026`, `June 2026`...) with monthly storage sizes and declutter completion badges.
- ⚡ **Storage Hogs Highlights**: Automatically surfaces the top 10 largest videos and high-res photos taking up gigabytes on your device.
- 📊 **Gamification & Bento Analytics**: Track active daily streaks, storage saved trends, and daily swipe goals with dark-mode Bento Grid layouts.
- ↩️ **Optimistic Toast Undo Snackbar**: Floating snackbar toast with a 4-second auto-dismiss progress bar allowing 1-tap instant action undo.

---

## 🔒 Privacy & Architecture

- **Local SQLite Storage**: Uses `expo-sqlite` on iOS/Android to index swipe states, daily metrics, and perceptual hashes locally.
- **Zero Remote Analytics or Tracking**: No data is transmitted outside your physical device.
- **Cross-Platform Compatibility**: Fully tested across iOS, Android, and Web browser preview targets.

---

## 🛠️ Local Developer Commands

If you want to run or build the source code locally:

```bash
# Clone repository
git clone https://github.com/OSK0020/IMAGE-APP-MANEGMENT.git
cd IMAGE-APP-MANEGMENT

# Install dependencies
npm install

# Start local Expo dev server
npx expo start

# Run unit test suite (43/43 tests passing)
npm run test

# Run ESLint check
npm run lint

# Publish new update to EAS Cloud
npx eas update --auto
```

---

## 📄 License

Distributed under the [MIT License](./LICENSE). Free for personal use and modification.
