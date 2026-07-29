# Comprehensive Audit & Product Upgrade Blueprint for "Picnic"

**Roles:** Lead Mobile QA Engineer • Senior Product Manager • UX/UI Architect
**Target Codebase:** Expo SDK 54/55+ React Native App

---

## 1. Architecture & Logic Audit (QA & Mobile Engineering)

### 1.1 Critical Permission & Android Manifest Gaps

- **Missing Plugin Declarations in `app.json`:**
  `app.json` lists `expo-router`, `expo-splash-screen`, `expo-sqlite`, `expo-font`, and `expo-web-browser`, but **omits `expo-media-library`**.
  - **Consequence:** iOS standalone builds will crash instantly on startup or fail App Store submission because `NSPhotoLibraryUsageDescription` and `NSPhotoLibraryAddUsageDescription` are missing. Android builds will fail to request granular media permissions (`READ_MEDIA_IMAGES`, `READ_MEDIA_VIDEO`) on Android 13+ (API 33+).

- **Missing Permission Fallbacks in `usePhotoPermissions.ts`:**
  Handles `granted`, `limited`, and `denied`. However, if permission status transitions from `limited` to `denied` via system settings while suspended, the app's state isn't re-synchronized before loading media in `SwipeScreen`, resulting in unhandled promise rejections.

---

### 1.2 Memory Leaks, Large Volume & Pagination Bottlenecks

- **Single-Page Fetch Limit (50 Card Barrier):**
  In `SwipeScreen`, `fetchPaginatedPhotos(50)` is executed **once** during initial mount. When a user swipes past card #50, `currentIndex >= filteredAssets.length` triggers the `EmptyStateView`, even if the device contains 15,000 photos!
  - **Fix Required:** Implement dynamic windowed pagination. When `currentIndex >= filteredAssets.length - 10`, trigger `fetchPaginatedPhotos(50, endCursor)` to continuously append assets to `rawAssets` without overflowing RAM.

- **Unbounded Prefetching in `CardStack.tsx`:**
  `Image.prefetch(asset.uri)` fires on every index change. For high-resolution 4K photos or 8K panoramas, rapid swiping causes memory spikes and UI thread jank.

- **Video Asset Memory Consumption:**
  Videos in `CardStack` and `PhotoCard` do not unload when scrolled out of view. Rendering video components across swipe stacks without explicitly pausing or releasing media contexts causes memory leaks.

---

### 1.3 State Management & Data Storage Defects

- **Stubbed & Hardcoded Calendar Analytics:**
  In `calendarService.ts`:
  ```typescript
  reviewedCount: Math.round(monthAssets.length * 0.4), // Sample declutter progress
  percentDecluttered: Math.min(100, Math.round(40)),
  ```
  Analytics calculations are mocked with fixed constants (40%) instead of querying `swipe_actions` and `trash_queue` in `expo-sqlite`.

- **Transient Settings State Loss:**
  In `SettingsScreen`, `dailyGoalTarget` is initialized as local `useState(10)` and is **never persisted** to `AsyncStorage` or the SQLite `user_streak` table. Calling `streakService.ts` always defaults to `10`.

- **In-Memory Perceptual Hash Performance Bottleneck:**
  In `perceptualHash.ts`, `computeDHash` resizes images to 9x8 via `expo-image-manipulator`, extracts base64, and iterates over characters in JavaScript on the main UI/JS thread. Processing 500 photos blocks JS execution for several seconds. Furthermore, `generatePseudoHashFromUri` falls back to URI length hashing, incorrectly marking non-duplicate photos as duplicates if their URI string lengths match.

---

### 1.4 Native Deletion & Cloud Edge Cases

- **iCloud / Un-Downloaded Asset Handlers:**
  If a photo resides in iCloud Photo Library (or Google Photos cloud storage) without a local cached file, `MediaLibrary.getAssetInfoAsync` returns `localUri: null` or throws an error. `trashService.ts` defaults `fileSizeBytes` to `2,500,000` (2.5MB), corrupting storage savings metrics.

- **Partial Batch Deletion Failures:**
  `executeBatchDelete` assumes all-or-nothing native deletion. If a user accepts deletion for 45 photos but rejects 5 in the iOS/Android OS system confirmation prompt, `deleteAssetsAsync` throws or returns `false`, causing all 50 items to remain staged without identifying which failed.

---

## 2. UX/UI & Design Review

| Existing Implementation | Recommended Production Architecture |
|---|---|
| Static colors (#0F172A) | Vibrant dark glassmorphism + HSL tokens |
| Text emoji overlays ("💖") | Reanimated 4 / Lottie vector particles |
| Basic side-by-side compare | Pinch-to-zoom dual synchronized viewer |
| Generic alert confirmation | Modal bottom sheet with batch breakdown |
| Flat non-persisted tab bar | Animated glass tab bar + haptic feedback |

### 2.1 Gestural Feedback & Card Physics

- **Physics Curves:** Currently, `CardStack.tsx` uses basic spring transitions (`withSpring`). Cards feel rigid when dragged.
  - *Upgrade:* Incorporate velocity-sensitive gesture spring physics with customized damping (`damping: 15, mass: 0.8, stiffness: 120`) and rotational inertia (`rotateZ` proportional to drag offset + fling velocity).

- **Visual Haptics & Overlay Indicators:**
  - Swipe overlays (`Keep` / `Trash`) fade in monotonically.
  - *Upgrade:* Add color tinting on card edges (Emerald Green for Keep, Crimson Red for Trash, Amber Gold for Favorite) that scales smoothly with drag distance, paired with light haptic ticks (`Haptics.impactAsync(ImpactFeedbackStyle.Light)`) when crossing thresholds.

### 2.2 Comparison Mode (Compare Screen)

- **Pinch-To-Zoom & Pan Synchronization:**
  - Currently, `compare.tsx` renders two static image containers side-by-side. Users cannot inspect photo focus, sharpness, or micro-details (e.g. eyes open vs. closed).
  - *Upgrade:* Integrate interactive dual pinch-to-zoom using `react-native-gesture-handler` with optional synchronized panning across both left and right photos.

### 2.3 Storage Saved Analytics & Milestone Celebration

- **Celebration Micro-Interactions:** When emptying the trash or hitting a daily declutter milestone, the app currently displays plain text.
  - *Upgrade:* Implement high-impact visual feedback: animated counters for freed storage (e.g. counting up from `0 MB` to `1.4 GB`), confetti/particle bursts, and progress ring animations.

---

## 3. Comprehensive Feature Gap Analysis

| Feature Category | Picnic (Current State) | Top-Tier Production Target (SwipeWipe / CleanMyPhone) | Priority |
|---|---|---|---|
| **Photo Fetching** | 50 initial cards, no pagination | Infinite windowed cursor pagination (10k+ photos) | 🔴 P0 (Critical) |
| **Permission Setup** | Basic request, missing app.json plugins | Full `app.json` config, re-check on app foreground, settings direct-link | 🔴 P0 (Critical) |
| **Trash Management** | Simple grid, all-or-nothing delete | Multi-select review, file-size filter, granular deletion recovery | 🔴 P0 (Critical) |
| **Duplicates Engine** | In-memory main-thread dHash | Background web worker / chunked hashing, true Hamming distance | 🟡 P1 (High) |
| **Compare Mode** | Static side-by-side images | Synchronized dual Pinch-to-Zoom & metadata inspector | 🟡 P1 (High) |
| **Analytics & Streaks** | Hardcoded mock numbers in calendar | SQLite-calculated stats, streak freezes, goal settings persistence | 🟡 P1 (High) |
| **iCloud & Media** | Unhandled iCloud assets, generic fallback | Network asset indicator (`isNetworkAsset`), video auto-play on focus | 🔵 P2 (Medium) |
| **UI Aesthetics** | Dark slate background, standard text | Glassmorphic design, HSL theme tokens, Lottie/Reanimated micro-anims | 🔵 P2 (Medium) |

---

## 4. FINAL DELIVERABLE — Master Prompt for AI Developer

> **INSTRUCTIONS:** Copy and paste the entire block below into your AI Coding Assistant (Cursor / Claude Code / Windsurf). It contains exact technical instructions, file paths, code changes, and verification commands organized across 5 implementation phases.

```markdown
# MEGA PROMPT: Comprehensive Refactoring & Production Upgrade for "Picnic" Photo Declutter App

## Role & Goal
You are a Principal Mobile Software Engineer and UX Architect. Your objective is to refactor, debug, optimize, and visually transform the "Picnic" Expo React Native application (`IMAGE APP MANEGMENT`) into a production-grade, local-first photo management app.

Follow all instructions phase by phase. After completing each phase, run `node node_modules/jest/bin/jest.js` to ensure zero regressions.

---

### PHASE 1: Native Permissions, App Config & Infinite Windowed Pagination (P0 - Critical)

#### Task 1.1: Fix `app.json` Plugin Configuration
Modify `app.json` to include the `expo-media-library` plugin with native permission descriptions:
```json
[
  "expo-media-library",
  {
    "photosPermission": "Picnic requires access to your photo library to display, organize, and stage photos for decluttering.",
    "savePhotosPermission": "Picnic needs permission to update album attributes and manage your photos locally.",
    "isAccessMediaLocationEnabled": true
  }
]
```

#### Task 1.2: Implement Infinite Windowed Pagination in `useSwipeStore.ts` & `mediaLibrary.ts`
1. Update `src/services/mediaLibrary.ts` to accept an `after` cursor and return `hasNextPage` and `endCursor`.
2. Update `src/store/useSwipeStore.ts` to store `endCursor: string | null` and `hasNextPage: boolean`.
3. Add a method `loadMoreAssets()` to `useSwipeStore.ts`:
   - When `currentIndex >= filteredAssets.length - 10` and `hasNextPage` is true, trigger `loadMoreAssets()`.
   - Concatenate newly fetched assets to `rawAssets` and re-apply active filters seamlessly without resetting `currentIndex`.

#### Task 1.3: Robust Permission Re-Evaluation & Settings Direct Link
In `src/hooks/usePhotoPermissions.ts`:
- Listen to `AppState` changes ('active'). When the app comes to foreground, re-query `MediaLibrary.getPermissionsAsync()`.
- Expose an `openAppSettings()` method using `Linking.openSettings()`.

---

### PHASE 2: Real SQLite Analytics Engine & State Persistence (P0 - Critical)

#### Task 2.1: Replace Hardcoded Calendar Analytics with SQLite Queries
In `src/services/calendarService.ts`:
- Remove hardcoded mock values (`reviewedCount: Math.round(monthAssets.length * 0.4)` and `percentDecluttered: 40`).
- Query `swipe_actions` and `trash_queue` tables from `expo-sqlite` (`getExpoDatabase()`).
- Calculate exact counts:
  - `reviewedCount`: Number of assets in `monthAssets` whose `id` exists in `swipe_actions` (where `undone = 0`).
  - `percentDecluttered`: `(reviewedCount / totalAssets) * 100`.

#### Task 2.2: Persist Settings & Dynamic Streak Calculation
1. Update `src/app/(tabs)/settings.tsx` to save `dailyGoalTarget` (5, 10, or 25) to `@photo-declutter/daily-goal` in `AsyncStorage`.
2. Update `src/services/streakService.ts` to read the stored `dailyGoalTarget` from `AsyncStorage` instead of hardcoding `10`.
3. Ensure streak freeze logic properly records streak freeze consumption in SQLite `user_streak` table.

---

### PHASE 3: Perceptual Hashing & Duplicate Compare Engine (P1 - High)

#### Task 3.1: Chunked Hashing & Safety Fallbacks
In `src/services/perceptualHash.ts`:
- Replace sequential hash processing with chunked batch processing (`requestIdleCallback` or 5-item batch yielding using `setTimeout(0)`).
- Remove URI-length pseudo-hash fallback (`generatePseudoHashFromUri`) which causes false-positive duplicate groups. Replace with MD5 or asset-id hashing fallback if image manipulation fails.
- Optimize Hamming distance logic to compare binary dHashes only when image aspect ratios match within a 5% margin.

#### Task 3.2: Dual Pinch-to-Zoom Side-by-Side Compare Viewer
In `src/app/(tabs)/compare.tsx`:
- Upgrade the side-by-side preview (`slotImage`) using `react-native-gesture-handler` (PinchGesture & PanGesture).
- Allow users to zoom into both Left (Photo A) and Right (Photo B) images simultaneously to inspect detail, focus, and facial expressions.
- Display an EXIF info sheet (File size, Resolution, ISO, Date) below each photo slot.

---

### PHASE 4: Trash Bin Multi-Select & Granular Deletion Handling (P1 - High)

#### Task 4.1: Granular Batch Deletion & Partial Failures
In `src/services/trashService.ts`:
- Refactor `executeBatchDelete(itemsToDelete)` to handle partial deletions:
  - Call `MediaLibrary.deleteAssetsAsync(assetIds)`.
  - Re-query asset existence using `MediaLibrary.getAssetInfoAsync()` for deleted IDs to confirm deletion.
  - Delete ONLY successfully deleted assets from SQLite `trash_queue`.
  - Return `{ success: boolean, deletedCount: number, failedCount: number, freedBytes: number }`.

#### Task 4.2: Trash Bin Multi-Select & Filtering
In `src/app/(tabs)/trash.tsx` and `src/components/trash/`:
- Add multi-select mode: users can long-press to select specific photos in the trash grid to restore or delete selectively.
- Add size/date filter pills at the top of the Trash screen: "All", "Videos Only", "Screenshots", "> 10 MB".

---

### PHASE 5: UX/UI Design Overhaul & Micro-Interactions (P2 - Medium)

#### Task 5.1: Micro-Animations & Dynamic Gestural Physics
In `src/components/swipe/CardStack.tsx`:
- Upgrade card gestures using `react-native-reanimated` 4:
  - Add rotational velocity scaling on drag: `rotateZ = translationX / 15 + velocityX / 100`.
  - Add spring ejection when swiped past threshold: `withSpring(SCREEN_WIDTH * 1.5, { damping: 14, stiffness: 120 })`.
- Replace heart text emoji (`💖`) with an animated SVG heart burst particle component.

#### Task 5.2: Animated Glass Bottom Navigation Bar
In `src/components/app-tabs.tsx`:
- Style the tab bar with semi-transparent glassmorphism (`rgba(15, 23, 42, 0.85)` background, `borderTopColor: 'rgba(255, 255, 255, 0.1)'`).
- Add active pill indicator animations using `withTiming` when switching between `Swipe`, `Compare`, `Trash`, `Stats`, `Calendar`, `Albums`, and `Settings`.
- Trigger light haptic ticks (`expo-haptics`) on tab navigation press.

---

### VERIFICATION COMMANDS
After making the changes, verify the implementation:
1. Run Jest tests: `node node_modules/jest/bin/jest.js`
2. Run TypeScript typecheck: `npx tsc --noEmit`
3. Run ESLint: `npx eslint .`
```

---

## Summary of Completed Analysis & Next Steps

1. **Architecture & Logic Audit Complete:** All missing permission manifest keys, pagination caps, hardcoded calendar mocks, main-thread hashing bottlenecks, and deletion failure edge cases have been identified and documented.
2. **UX/UI & Feature Gaps Mapped:** Design improvements (gesture physics, dual zoom compare, glassmorphism, multi-select trash) and feature benchmarks against top-tier apps have been defined.
3. **Master Prompt Ready:** The copy-paste Mega Prompt above is structured by priority (P0 to P2) and ready to be executed by your AI coding developer.
