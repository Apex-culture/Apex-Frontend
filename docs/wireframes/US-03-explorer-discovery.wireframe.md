# US-03: Explorer — Home, Map & Library

## 1. Home (`apps/mobile/app/(tabs)/index.tsx`)
```text
+---------------------------------------+
|  [TopCloudsOverlay]                   |
|  Welcome!          [NotificationBell] |
|  [SearchBar: Search villages, crafts] |
|                                       |
|  Craft Categories                     |
|  [Pottery] [Wood] [Weaving] [Painting]|
|  (CraftCategorySvg)                   |
|                                       |
|  Today's Spotlight       [See all >]  |
|  +---------------------------------+  |
|  | Hero Banner: Bat Trang          |  |
|  | [GoldPillButton: Explore Now]   |  |
|  +---------------------------------+  |
|                                       |
|  Recommended Villages                 |
|  +---------------+  +--------------+  |
|  | CraftVillage  |  | CraftVillage |  |
|  | Card (♥)      |  | Card (♥)     |  |
|  +---------------+  +--------------+  |
+---------------------------------------+
|  [Home]    [Map]  [Library] [Profile] |
+---------------------------------------+
```

### Behaviors & Gestures
- **`NotificationBellButton`**: Shows unread count badge; tapping opens notification summary / spotlight alert.
- **`SearchBar`**: Typing filters recommended villages using accent-free Vietnamese search; tapping `×` clears query.
- **Craft Category Chips (`Pottery`, `Wood`, `Weaving`, `Painting`)**: Tapping filters the village list or navigates to **Villages Directory** (`/(public)/villages` -> [US-04](./US-04-village-detail-quiz.wireframe.md#1-villages-directory-appsmobileapppublicvillagesindextsx)) pre-filtered by category.
- **`See all >` Link**: Navigates to **Cultural Spotlight** (`/(public)/spotlight` -> Section 4) or **Villages Directory**.
- **`GoldPillButton: Explore Now`** on Hero Banner: Navigates to **Village Detail** (`/(public)/villages/[slug]` -> [US-04](./US-04-village-detail-quiz.wireframe.md#2-village-detail-appsmobileapppublicvillagesslugindextsx)).
- **`CraftVillageCard`**: Tapping card opens **Village Detail** (`/(public)/villages/[slug]`); tapping heart icon (`♥`) toggles Saved state if signed in, or opens **Auth Required Modal** ([US-02](./US-02-auth.wireframe.md#4-auth-required-modal-appsmobilesrccomponentsuiauthrequiredmodaltsx)) if Guest.
- **Bottom Tab Bar**: Switches between **Home**, **Map**, **Library**, and **Profile** ([US-05](./US-05-profile-achievements.wireframe.md)).
- **Hidden / Mobile Gestures**: Vertical scroll with safe bottom padding; horizontal swipe on category/spotlight rows.

---

## 2. Heritage Map (`apps/mobile/app/(tabs)/map.tsx`)
```text
+---------------------------------------+
|  [SearchBar: Search on map...]        |
|  [FilterChip: All] [North] [Central]  |
|                                       |
|  +---------------------------------+  |
|  |   Vietnam Craft Map             |  |
|  |   (ai-vietnam-map.jpg)          |  |
|  |     📍 Bat Trang                |  |
|  |          📍 Hoi An              |  |
|  |               📍 Bau Truc       |  |
|  +---------------------------------+  |
|                                       |
|  [VillageListItem: Bat Trang — HN >]  |
+---------------------------------------+
```

### Behaviors & Gestures
- **`SearchBar`**: Filters map pins and preview card by village name/province (accent-free search).
- **`FilterChip` (`All`, `North`, `Central`, `South`)**: Filters visible pins on the map by region.
- **Map Pin (`📍`)**: Tapping a pin highlights it and updates the bottom **VillageListItem** preview card with that village's info.
- **Bottom `VillageListItem` Card**: Tapping navigates to **Village Detail** (`/(public)/villages/[slug]` -> [US-04](./US-04-village-detail-quiz.wireframe.md#2-village-detail-appsmobileapppublicvillagesslugindextsx)).
- **Hidden / Mobile Gestures**: Horizontal swipe on the region `FilterChip` bar; tab switching via Bottom Tab Bar.

---

## 3. Heritage Library (`apps/mobile/app/(tabs)/library.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: Heritage Library]       |
|  [SearchBar: Search articles, docs]   |
|  [FilterChip: All] [Pottery] [Weave]  |
|                                       |
|  [VillageListItem: Village 1 >]       |
|  [VillageListItem: Village 2 >]       |
|  [VillageListItem: Village 3 >]       |
+---------------------------------------+
```

### Behaviors & Gestures
- **`SearchBar` & `FilterChip`**: Filters library items and glossary terms in real time; `×` button resets search.
- **`VillageListItem` / Learning Card**: Tapping navigates to **Deep-Dive Learning** (`/(public)/learning/[slug]` -> [US-04](./US-04-village-detail-quiz.wireframe.md#5-deep-dive-learning-appsmobileapppubliclearningslugtsx)) or **Village Detail**.
- **Hidden / Mobile Gestures**: Horizontal swipe on category chips; vertical scroll for full library list.

---

## 4. Cultural Spotlight (`apps/mobile/app/(public)/spotlight.tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Horizontal swipe-back (iOS)** / **Android hardware Back**: Returns to **Home** (`/(tabs)`).
  - **Featured Village / Artisan Cards**: Tapping opens **Village Detail** (`/(public)/villages/[slug]`) or **Artisan Profile** (`/(public)/artisans/[id]` -> [US-04](./US-04-village-detail-quiz.wireframe.md#4-artisan-profile-appsmobileapppublicartisansidtsx)).
