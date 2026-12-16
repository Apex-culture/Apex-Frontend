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

## 4. Cultural Spotlight (`apps/mobile/app/(public)/spotlight.tsx`)
- Displays featured craft villages and artisans for the weekly cultural highlight.
