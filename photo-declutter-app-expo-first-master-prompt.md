# AI CODE MASTER PROMPT — Local-First Swipe Photo Declutter App (Expo-First Edition)

> Paste everything below this line into your AI coding assistant (Cursor / Windsurf / Claude Code / etc.). This version supersedes the "full native bridge" version — it is built specifically so **v1 runs entirely inside Expo Go**, meaning zero cost, zero Apple Developer account, and zero code signing to use it yourself and share it with friends.

---

## 0. ROLE & OPERATING MODE

You are a **Principal Mobile Engineer building idiomatically on Expo**, not "React Native that happens to use some Expo packages." That distinction matters for every decision below.

**Operating rules:**

1. **Expo Go compatibility is a hard constraint for v1**, not a nice-to-have. Before adding any dependency, check: does it require custom native code / a config plugin that isn't already inside Expo Go? If yes, it's out of scope for v1 — flag it and either find an Expo-SDK-native equivalent or defer it to the "Phase 5 — Upgrade Path" section.
2. Use **Expo Router** (file-based routing, the default and recommended navigation approach since SDK 55) — not a hand-rolled React Navigation stack.
3. Use `npx create-expo-app@latest` with the default TypeScript + Expo Router template as the starting point. Let Continuous Native Generation (CNG) manage the `ios/`/`android/` folders — do not hand-edit native project files in v1, since that's what forces you out of Expo Go.
4. Work phase by phase (Section 9). After each phase: summarize files changed, confirm it still runs unmodified inside Expo Go, and list the acceptance criteria with pass/fail.
5. Never fake native confirmation dialogs, permission flows, or deletion behavior with a placeholder. If something is a real Expo SDK capability, wire it for real, per Section 4.
6. TypeScript strict mode. Functional components and hooks only. ESLint + Prettier.
7. Original branding only — this is a functional clone of a well-known app category, not an asset/trademark clone.

---

## 1. WHY THIS VERSION EXISTS — THE DISTRIBUTION CONSTRAINT

The build target for v1 is: **the developer's own iPhone, plus ~5 friends, with $0 spent and no Apple Developer Program enrollment.** That single constraint drives almost every architectural choice in this document, so read this section before Section 2.

### 1.1 What is actually free, and what it gets you

| Path                                                           | Cost     | What it actually gives you                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Expo Go, on your own device**                                | Free     | Run `npx expo start`, scan the QR with the Expo Go app (free download). Instant, always works, no signing, no expiry. This is your primary personal-use path.                                                                                                                                                                                                      |
| **Expo Go, tunneled to a friend**                              | Free     | `npx expo start --tunnel`, send the link/QR. Works from anywhere. **Caveat that's easy to miss: this only works while your computer's dev server is running.** It's a live demo, not something a friend can reopen next Tuesday on their own. (The old `expo publish`, which used to host a persistent link, was deprecated in Dec 2021 — don't design around it.) |
| **Free Apple ID + Xcode ("Personal Team"), local install**     | Free     | A real installed app icon on a friend's phone. Requires a Mac, requires physically connecting each friend's iPhone once, and **the signature expires every 7 days** — you (or they) have to reconnect and reinstall weekly.                                                                                                                                        |
| **SideStore (community tool, non-EU alternative to AltStore)** | Free     | Same 7-day free-Apple-ID certificate underneath, but auto-refreshes on-device after a one-time setup (a computer + a small on-device VPN helper). Each friend has to do that setup themselves. Realistically too much friction to ask of 5 casual friends.                                                                                                         |
| **Apple Developer Program + TestFlight**                       | $99/year | A real app icon, install-and-forget for friends (no weekly dance), builds valid 90 days, OTA JS updates afterward via EAS Update, up to 100 internal or 10,000 external testers.                                                                                                                                                                                   |

### 1.2 The resulting strategy

- **v1 (this document's main focus): build entirely with Expo SDK modules that already ship inside Expo Go.** You get a fully working app on your own phone immediately, and you can do live walkthroughs with friends over `--tunnel` whenever you're online together.
- **If you later want friends to have a real, persistent app icon**, that's a distribution decision, not a rewrite — see Section 9, Phase 5. The cheapest realistic way to get "install once, works forever" is still the $99/year TestFlight route; the free routes all carry a recurring 7-day maintenance cost that isn't worth it for 5 people.

---

## 2. TECH STACK — EXPO-FIRST, EXPO GO–COMPATIBLE

| Layer                                   | Choice                                                                                                                                                         | Expo Go compatible?                                   | Notes                                                                                                                                             |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework                               | Expo SDK 55+, New Architecture (default)                                                                                                                       | —                                                     | `npx create-expo-app@latest --template default`                                                                                                   |
| Navigation                              | **Expo Router** (file-based, `app/` directory)                                                                                                                 | Yes                                                   | Built on React Navigation under the hood; this is the default as of SDK 55                                                                        |
| Language                                | TypeScript, strict mode                                                                                                                                        | —                                                     |                                                                                                                                                   |
| Gestures                                | `react-native-gesture-handler`                                                                                                                                 | Yes                                                   | Bundled in Expo Go                                                                                                                                |
| Animation                               | `react-native-reanimated`                                                                                                                                      | Yes                                                   | Bundled in Expo Go                                                                                                                                |
| Photo library access                    | `expo-media-library` (the `/next` API, SDK 55+)                                                                                                                | Yes                                                   | See Section 4 — this now covers far more than it used to, including favorites and iCloud-network-asset detection. No custom native bridge needed. |
| Image rendering/caching                 | `expo-image`                                                                                                                                                   | Yes                                                   |                                                                                                                                                   |
| Image resizing (for hashing, see 7.1.4) | `expo-image-manipulator`                                                                                                                                       | Yes                                                   |                                                                                                                                                   |
| Small settings/key-value storage        | `@react-native-async-storage/async-storage`                                                                                                                    | Yes                                                   | **Not** `react-native-mmkv` — MMKV needs native linking and is not part of Expo Go's bundled module set                                           |
| Relational local storage                | `expo-sqlite`                                                                                                                                                  | Yes                                                   |                                                                                                                                                   |
| Lists/grids                             | `FlatList` (virtualized, tuned) by default; try `@shopify/flash-list` and fall back to `FlatList` if your SDK version isn't Expo-Go-compatible                 | Verify at build time                                  | Don't block a phase on this — it's a performance nicety, not a functional requirement                                                             |
| Charts                                  | `react-native-svg`-based charting (e.g. `victory-native` — check current Expo Go compatibility for your SDK version) or hand-rolled SVG via `react-native-svg` | Verify / Yes (react-native-svg is Expo Go compatible) | If a chart library doesn't cooperate, `react-native-svg` alone is always safe and is enough to build the bar/line charts in Section 5.6           |
| Global ephemeral state                  | `zustand`                                                                                                                                                      | Yes (pure JS)                                         |                                                                                                                                                   |
| Haptics                                 | `expo-haptics`                                                                                                                                                 | Yes                                                   |                                                                                                                                                   |
| Testing                                 | `jest` + `@testing-library/react-native`                                                                                                                       | —                                                     | Unit/component tests don't run "inside" Expo Go at all, so this is unaffected                                                                     |

**Explicitly out of scope for v1** (would require a custom dev client and break Expo Go): any hand-written Swift/Kotlin native module, any library whose install instructions include "run `npx expo prebuild`" or "add a config plugin," push notifications requiring APNs setup, and anything needing entitlements (App Groups, HealthKit, etc.). None of these are needed for the four core features — see Section 4 for why.

---

## 3. DATA ARCHITECTURE

(Unchanged in spirit from a native-bridge version — the local schema doesn't care how the data got there.)

### 3.1 Core domain types

```typescript
type AssetType = 'photo' | 'video';
type SwipeActionType = 'keep' | 'trash' | 'favorite' | 'skip';

interface PhotoAsset {
  id: string; // expo-media-library asset id
  uri: string;
  type: AssetType;
  width: number;
  height: number;
  durationSec?: number;
  creationDate: number; // epoch ms
  modificationDate: number;
  fileSizeBytes: number | null; // resolved lazily, see 3.4
  isScreenshot: boolean; // iOS: from mediaSubtypes; Android: filename/path heuristic (client-side, no native code needed)
  isFavoriteNative: boolean; // mirrors asset.isFavorite via expo-media-library/next, see 4.3
  albumIds: string[];
  perceptualHash?: string; // computed lazily, see 7.1.4
}

interface SwipeAction {
  id: string;
  assetId: string;
  action: SwipeActionType;
  timestamp: number;
  sessionId: string;
  undone: boolean;
}

interface TrashQueueItem {
  assetId: string;
  addedAt: number;
  fileSizeBytes: number;
  reviewed: boolean;
}

interface DuplicateGroup {
  groupId: string;
  assetIds: string[];
  similarityScore: number;
  representativeAssetId: string;
  resolved: boolean;
}

interface DailyStat {
  date: string; // YYYY-MM-DD
  swipesCount: number;
  keptCount: number;
  trashedCount: number;
  favoritedCount: number;
  bytesFreed: number;
  streakDay: number;
}

interface UserStreak {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  freezesAvailable: number;
}
```

### 3.2 Local relational schema (`expo-sqlite`)

```sql
CREATE TABLE swipe_actions (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('keep','trash','favorite','skip')),
  session_id TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  undone INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_swipe_asset ON swipe_actions(asset_id);

CREATE TABLE trash_queue (
  asset_id TEXT PRIMARY KEY,
  added_at INTEGER NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  reviewed INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE duplicate_groups (
  group_id TEXT PRIMARY KEY,
  asset_ids TEXT NOT NULL,
  similarity_score REAL NOT NULL,
  representative_asset_id TEXT NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE daily_stats (
  date TEXT PRIMARY KEY,
  swipes_count INTEGER NOT NULL DEFAULT 0,
  kept_count INTEGER NOT NULL DEFAULT 0,
  trashed_count INTEGER NOT NULL DEFAULT 0,
  favorited_count INTEGER NOT NULL DEFAULT 0,
  bytes_freed INTEGER NOT NULL DEFAULT 0,
  streak_day INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE user_streak (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_active_date TEXT,
  freezes_available INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE hash_cache (
  asset_id TEXT PRIMARY KEY,
  perceptual_hash TEXT NOT NULL,
  computed_at INTEGER NOT NULL
);
```

- SQLite (`expo-sqlite`) is the source of truth for anything that must survive app restarts.
- `zustand` holds only ephemeral session state (current card index, gesture flags).
- `AsyncStorage` holds tiny settings (onboarding complete, haptics on/off, daily goal).

### 3.3 State flow for a single swipe

Identical to a native-bridge version: gesture commits on the UI thread → `runOnJS` → write `swipe_actions` row (+`trash_queue` row if trashed) → upsert `daily_stats` → advance the zustand stack index. **No deletion API is ever called at swipe time** — only in the explicit batch-delete flow (Section 7.3).

### 3.4 File size resolution

Resolve `fileSizeBytes` lazily via `expo-media-library`'s asset info call when an item enters the trash queue, not for the whole library up front. Update the trash queue row asynchronously once resolved.

---

## 4. NATIVE CAPABILITY VIA expo-media-library — WHY A CUSTOM BRIDGE ISN'T NEEDED

This is the section that changed the most. As of SDK 55, `expo-media-library`'s `/next` API covers nearly everything the original "custom Swift/Kotlin bridge" plan was for. Use these APIs directly — do not build a native module for v1.

### 4.1 Permissions

```typescript
import * as MediaLibrary from 'expo-media-library';

const [permission, requestPermission] = MediaLibrary.usePermissions({
  granularPermissions: ['photo', 'video'],
});
```

- Handles the full authorized/limited/denied state machine, including iOS limited-access and Android 14's partial/selected-photos grant.
- Re-check on `AppState` foreground transitions — permission can be revoked while backgrounded.
- Build the same onboarding explainer → OS prompt → limited/denied branching UX described in a native-bridge version's Section 4.1 — that UX design doesn't change, only the underlying call does.

### 4.2 Paginated queries + filters

Use the `Query` API (SDK 55+) to filter server-side (at the native query layer, not by fetching everything into JS):

```typescript
// Conceptual — confirm exact Query builder syntax against your installed
// expo-media-library version's docs before implementing, the API surface
// is actively evolving.
const results = await MediaLibrary.Query.assets()
  .filter({ isFavorite: true }) // e.g. for the Favorites filter, Section 7.5
  .paginated({ first: 50, after: cursor });
```

Cursor-paginate always — never load the full library into memory.

### 4.3 Favorites (double-tap gesture, Feature 1)

```typescript
await asset.setFavorite(true);
const isFav = await asset.getFavorite();
```

`getFavorite()`/`setFavorite()` now exist on **both** iOS and Android in the current API (this used to be iOS-only and required a native workaround — it no longer does). Still: **test on a real Android device before shipping**, since Android favorite semantics depend on the OS/OEM gallery honoring the MediaStore favorite flag, and this is a newer API surface. If it doesn't behave as expected on a given Android build, fall back to an app-level "favorite" tag stored in your own `favorites` table and disclose the limitation in Settings — don't silently overclaim parity.

### 4.4 iCloud-optimized ("not downloaded yet") assets

```typescript
const info = await asset.info({ shouldDownloadFromNetwork: false });
if (info.isNetworkAsset) {
  // show a "Downloading original…" indicator, then re-fetch with
  // shouldDownloadFromNetwork: true to force the network-backed download
}
```

This is the exact iCloud-placeholder handling a native-bridge version needed a custom `PHImageManager` call for — it's now a documented flag on the standard asset-info call.

### 4.5 Batch deletion with native confirmation (Feature 3)

```typescript
const deletedIds = await MediaLibrary.Asset.delete(assetsToDelete);
// iOS: shows one native confirmation dialog for the whole batch.
// Android: shows the system delete-confirmation flow (scoped storage).
```

This is the entire "Batch Deletion Engine" from a native-bridge Phase 3 — one call, native dialog included. **Verify on a real Android device**, since community bug reports exist for specific SDK/Android version combinations around asset URI resolution in `deleteAssetsAsync` — if you hit one, pin to a known-good `expo-media-library` version and file/check the GitHub issue before working around it with anything native.

### 4.6 Screenshot detection

- **iOS**: `asset.mediaSubtypes` includes the screenshot subtype directly — no native code needed.
- **Android**: MediaStore has no formal "screenshot" concept. Use a simple client-side heuristic in JS — check if the asset's relative path/filename matches common patterns (`Screenshots/`, `Screenshot_*`). This is a plain string check, not a native capability, so it's Expo Go–safe either way.

### 4.7 What's genuinely still missing

Nothing required for the four core features. The one thing that stays a real gap is **perceptual hashing for Compare Mode** — there's no built-in Expo API for that, but it doesn't need a native module either; see Section 7.1.4 for a pure-JS approach.

---

## 5. UI/UX SPECIFICATION — EXPO ROUTER STRUCTURE

### 5.1 File-based route structure

```
app/
├─ _layout.tsx                    # root layout: fonts, SQLite init, permission gate
├─ (onboarding)/
│   ├─ _layout.tsx
│   ├─ welcome.tsx
│   ├─ permission-explainer.tsx
│   └─ permission-result.tsx      # handles limited/denied branches
└─ (tabs)/
    ├─ _layout.tsx                # <Tabs> layout
    ├─ index.tsx                  # SwipeScreen (default tab)
    ├─ trash.tsx                  # TrashBinScreen
    ├─ compare.tsx                # CompareScreen
    ├─ stats.tsx                  # StatsScreen
    └─ settings.tsx               # SettingsScreen
```

Route groups `(onboarding)` and `(tabs)` organize the app without adding URL segments — standard Expo Router convention. The root `_layout.tsx` decides whether to render the onboarding group or the tabs group based on persisted permission/onboarding state from `AsyncStorage`.

### 5.2 Component tree — SwipeScreen (`app/(tabs)/index.tsx`)

```
SwipeScreen
├─ TopBar
│   ├─ StreakBadge
│   ├─ FilterPill              (opens a FilterSheet modal route, e.g. app/filter-sheet.tsx presented via router.push with presentation: 'modal')
│   └─ SpaceProjectedLabel
├─ CardStack
│   ├─ PhotoCard[current]       (pan gesture attached)
│   ├─ PhotoCard[current+1]     (peek, scale ~0.94, non-interactive)
│   ├─ PhotoCard[current+2]     (peek, scale ~0.88, lower opacity, non-interactive)
│   └─ SwipeOverlay              (KEEP / TRASH stamps, opacity driven by gesture progress)
├─ ActionButtonBar               (accessibility + non-gesture fallback, Section 5.4)
└─ EmptyStateView
```

`PhotoCard`:

```
PhotoCard
├─ ExpoImage (contentFit="cover", cachePolicy="memory-disk", recyclingKey=asset.id)
├─ DownloadingOriginalIndicator   (shown when info.isNetworkAsset === true, see 4.4)
├─ VideoPlayBadge + duration
├─ ScreenshotBadge
└─ MetadataFooter
```

### 5.3 Gesture & animation engine spec

Identical physics to a native-bridge version — this part of the plan never depended on native modules:

- `Gesture.Pan()` from `react-native-gesture-handler`, attached to the top card only.
- `translateX`/`translateY` as Reanimated shared values, updated in `onUpdate` (UI thread, worklet).
- Rotation: interpolate `translateX` from `[-SCREEN_WIDTH/2, 0, SCREEN_WIDTH/2]` to `rotateZ` of `[-12deg, 0deg, 12deg]`.
- `SWIPE_THRESHOLD`: 30% of screen width **or** velocity > 800px/s, whichever comes first.
- On commit: `withDecay`/`withSpring` the card off-screen, `runOnJS` to write the `SwipeAction` (don't block the animation on the DB write); next card springs into the top slot (scale `0.94→1.0`, translateY `→0`).
- Double-tap (favorite): `Gesture.Tap().numberOfTaps(2)` composed via `Gesture.Exclusive` with the pan gesture so they don't fight each other. On success: heart-burst overlay + `asset.setFavorite(true)` (Section 4.3), record a `favorite` `SwipeAction` **without** advancing the stack.
- Prefetch the next 2–3 cards' images into `expo-image`'s cache as soon as they enter the stack, not when they become the top card.

### 5.4 Accessibility

`ActionButtonBar` (Keep / Trash / Favorite / Undo) must be fully operable via VoiceOver/TalkBack and produce the exact same state transitions as the gesture equivalents — swiping cannot be the only way to perform these actions.

### 5.5 Compare Mode (`app/(tabs)/compare.tsx`)

```
CompareScreen
├─ DuplicateGroupHeader
├─ SideBySideViewer
│   ├─ ComparisonSlot[A]   (pinch-to-zoom/pan)
│   └─ ComparisonSlot[B]
├─ SimilarityScoreBadge
├─ ThumbnailStrip
└─ ResolutionActionBar
```

### 5.6 Trash Bin & Stats

```
TrashBinScreen (app/(tabs)/trash.tsx)
├─ SpaceSavedHeader             (live-recomputed)
├─ TrashGrid (FlatList/FlashList, 3-col, virtualized)
│   └─ TrashGridCell (tap → preview, swipe-to-restore)
└─ BatchDeleteBar (item count, total size, "Delete All" → Section 4.5)

StatsScreen (app/(tabs)/stats.tsx)
├─ StreakCalendar
├─ SwipeVolumeChart              (react-native-svg based)
├─ SpaceSavedTrendChart
└─ LifetimeTotalsCard
```

---

## 6. FEATURE SPECIFICATIONS

### 7.1 Swipe Sorting (Feature 1)

#### 7.1.1 Core mapping — unchanged from a native-bridge version

| Gesture                   | Action               | Effect                                                                                                      |
| ------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------- |
| Swipe right / tap Keep    | `keep`               | Dismissed, stats logged, no library mutation                                                                |
| Swipe left / tap Trash    | `trash`              | Dismissed, added to `trash_queue` (staged), stats logged                                                    |
| Double-tap / tap Favorite | `favorite`           | `asset.setFavorite(true)` (Section 4.3), does not dismiss the card                                          |
| Undo                      | reverses last action | Re-inserts card, removes from `trash_queue` if applicable, calls `setFavorite(false)` if undoing a favorite |

#### 7.1.4 Compare Mode duplicate detection — the one place v1 needs real engineering

No Expo API computes perceptual hashes for you, and this is the one spot where you might be tempted to reach for a native module. **Don't — do it in pure JS/WASM so it stays Expo Go–compatible:**

1. Use `expo-image-manipulator` to downscale each asset to a tiny fixed size (e.g. 9×8), grayscale if the manipulator supports it, output as a small JPEG.
2. Decode the resulting bytes with a pure-JS JPEG decoder (no native dependency) to get a pixel array.
3. Compute a difference hash (dHash, 64-bit) by comparing adjacent pixel brightness — pure arithmetic, no native code.
4. Cache the hash in `hash_cache` keyed by `asset_id`, invalidated on `modificationDate` change.
5. Run this as a **low-priority background queue** (a few assets per second, paused while the user is actively swiping) — it's JS-thread work, so keep it off the critical path of the gesture loop entirely.
6. Group assets with hamming distance ≤ 8/64 into a `DuplicateGroup`, `similarityScore = 1 - distance/64`.

This is slower than a native Vision/ML Kit implementation, but for a personal-use library (hundreds to low thousands of photos, processed lazily over time) it's entirely workable, and it costs nothing to keep inside Expo Go.

### 7.2 Privacy & Local Storage (Feature 2)

Unchanged: no photo/video/thumbnail/EXIF/hash ever leaves the device. No network permission required for core functionality. If analytics is ever added, it may only see anonymous interaction events, never asset data, and must be disclosed with an opt-out in Settings.

### 7.3 Batch Deletion & Trash Bin (Feature 3)

Unchanged in behavior, simpler in implementation: staged/reversible in `trash_queue` until the user explicitly confirms in `TrashBinScreen`, at which point `MediaLibrary.Asset.delete(...)` (Section 4.5) fires the one native OS confirmation for the whole batch. On success, remove deleted IDs from the queue, update `daily_stats.bytes_freed`, show "You freed X GB!" with the real summed byte total. On cancel, leave the queue untouched.

### 7.4 Gamification & Habit Building (Feature 4)

Unchanged — fully local, fully offline, driven by `daily_stats`/`user_streak`. Streak day = ≥N swipes (default 10) in a device-local calendar day; one "streak freeze" per week preserves a streak after a single missed day, no dark-pattern urgency mechanics. Daily goal is a soft progress nudge, never a hard gate on core functionality.

### 7.5 Filters

| Filter                  | Implementation                                                                      |
| ----------------------- | ----------------------------------------------------------------------------------- |
| On This Day             | `creationDate` month/day matches today, any prior year                              |
| Screenshots             | iOS: `mediaSubtypes` (Section 4.6) · Android: filename/path heuristic               |
| Large Videos            | `type === 'video'` + `fileSizeBytes` above a configurable threshold (default 100MB) |
| Favorites               | `Query.assets().filter({ isFavorite: true })` (Section 4.2/4.3)                     |
| All Photos / All Videos | basic media-type filter                                                             |

---

## 7. NON-FUNCTIONAL REQUIREMENTS

Same targets as a native-bridge version: 60fps swipe gesture, cold start under 1.5s warm, virtualized grids, fully offline-first (airplane mode is not a fallback, it's the default expectation), no full-resolution asset duplication into the app sandbox beyond what `expo-image`'s own cache manages, explicit handling of iCloud-optimized assets / permission downgrades / empty library / single-remaining-card / low-storage warnings.

---

## 8. HOW TO ACTUALLY GET THIS RUNNING FOR YOU AND YOUR FRIENDS

Concrete commands, not just theory:

```bash
# 1. Scaffold
npx create-expo-app@latest photo-declutter --template default
cd photo-declutter

# 2. Install the v1 dependency set
npx expo install expo-media-library expo-image expo-image-manipulator \
  expo-sqlite expo-haptics @react-native-async-storage/async-storage \
  react-native-gesture-handler react-native-reanimated react-native-svg
npm install zustand

# 3. Run it on your own phone — free, instant, no account needed
npx expo start
# scan the QR with the Expo Go app (free download from the App Store)

# 4. Demo it live to a friend anywhere
npx expo start --tunnel
# send them the printed exp:// link or QR — this only works while this
# command is still running on your machine (see Section 1.1)
```

There is no `eas build` / `eas update` step required for this workflow — that machinery only becomes relevant once you decide to move to Section 9's Phase 5 (persistent installs for friends via a real build).

---

## 9. IMPLEMENTATION ROADMAP

### Phase 0 — Bootstrap

- `npx create-expo-app` with the TypeScript + Expo Router default template.
- ESLint, Prettier, Jest scaffolding.
- Set up `expo-sqlite` migrations for the schema in Section 3.2 (smoke-test insert/read per table).
- Confirm the empty app runs in Expo Go on your own phone via `npx expo start`.

### Phase 1 — Photo Access & Permissions (Feature 2's foundation)

- Onboarding flow (`(onboarding)` route group) implementing the permission state machine from Section 4.1, including limited/denied branches.
- Cursor-paginated asset fetching via the `Query` API (Section 4.2).
- **Exit criteria**: a debug screen lists your real photo library, paginated, with correct thumbnails, still running unmodified inside Expo Go.

### Phase 2 — Gesture-Driven Swipe Stack UI (Feature 1)

- `CardStack`/`PhotoCard`/`SwipeOverlay` per Section 5.2–5.3.
- Wire keep/trash/favorite to real `SwipeAction` writes; favorite calls `asset.setFavorite()` for real (Section 4.3).
- `ActionButtonBar` with full accessibility parity.
- Filters (Section 7.5) wired into the `Query` filter layer.
- Compare Mode UI + the pure-JS hashing pipeline (Section 7.1.4).
- **Exit criteria**: swipe through your real library at 60fps in Expo Go, favorites actually change in the system Photos/Gallery app, filters correctly scope the stack, duplicate groups surface correctly.

### Phase 3 — Batch Deletion Engine (Feature 3)

- `TrashBinScreen` reading from `trash_queue`, lazy file-size resolution, live space-saved header.
- `BatchDeleteBar` → `MediaLibrary.Asset.delete()` (Section 4.5) → real native OS confirmation.
- Swipe-to-restore in the trash grid.
- **Exit criteria**: review staged trash, trigger one native confirmation for the whole batch, see accurate before/after storage numbers, cancel safely with zero data loss — all inside Expo Go, no build step.

### Phase 4 — Gamification, Stats & Polish (Feature 4)

- `user_streak` logic incl. streak-freeze, fully offline/device-clock-based.
- Daily goal progress UI.
- `StatsScreen` charts from `daily_stats` (`react-native-svg`-based).
- Polish: haptics (`expo-haptics`), empty states, error toasts, dark mode.
- Performance pass: profile with Reanimated's dev tools, confirm zero JS-thread work during active gestures.
- **Exit criteria**: this is a complete, daily-usable app on your own phone, entirely inside Expo Go, that you can demo live to friends via `--tunnel` whenever you're both online.

### Phase 5 — Upgrade Path (only if/when you decide it's worth it — not required to use the app)

This phase is where you'd revisit anything genuinely blocked by Expo Go's fixed module set — realistically, that's just "friends want a persistent app icon instead of a live demo." Two sub-paths, pick based on budget:

- **Free-but-recurring**: `eas build --profile development --local` with a free Apple ID's local credentials → install the resulting `.ipa` via Xcode on each friend's device → repeat every 7 days.
- **$99/year, install-and-forget**: enroll in the Apple Developer Program, `eas build --profile preview`, distribute via TestFlight, then use `eas update` to push JS-only changes afterward without rebuilding. This is also the point where, if you ever want capabilities genuinely outside Expo's SDK (a custom native module), you'd add `expo-dev-client` and go through the dev-client build flow instead of Expo Go.

---

## 10. ACCEPTANCE CRITERIA / DEFINITION OF DONE (v1, Expo Go)

- [ ] Runs unmodified inside Expo Go on a real iPhone via `npx expo start` — no `eas build`, no signing, no Apple account.
- [ ] Swipe right/left/double-tap all functionally correct; undo reverses the exact last action including the real `setFavorite()` call.
- [ ] Trash queue is metadata-only until the batch-delete confirmation is explicitly triggered via `MediaLibrary.Asset.delete()`'s native OS dialog.
- [ ] Space-saved figures come from real resolved byte sizes, not estimates.
- [ ] Compare Mode groups near-duplicate photos using the pure-JS on-device hash pipeline, with no image data leaving the device.
- [ ] All filters correctly scope the swipe queue via the `Query` filter layer.
- [ ] Streaks/stats survive a force-quit mid-session and a full airplane-mode session.
- [ ] Limited/denied/restricted permission states each have a distinct, non-crashing UI.
- [ ] iCloud-optimized assets show a visible download-in-progress state (`isNetworkAsset`) instead of a blank card.
- [ ] `--tunnel` demo to a friend works end-to-end while your dev server is running.
- [ ] No network call anywhere in the core swipe/trash/favorite/stats flow.
