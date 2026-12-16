# US-03: Khám phá Trang chủ, Bản đồ & Thư viện

## 1. Trang chủ (`apps/mobile/app/(tabs)/index.tsx`)
```text
+---------------------------------------+
|  [TopCloudsOverlay]                   |
|  Chào bạn!         [NotificationBell] |
|  [SearchBar: Tìm làng nghề, nghệ nhân]|
|                                       |
|  Danh mục nghề                        |
|  [Gốm]   [Mộc]   [Dệt]   [Tranh]      |
|  (CraftCategorySvg)                   |
|                                       |
|  Nổi bật hôm nay     [Xem tất cả >]   |
|  +---------------------------------+  |
|  | Hero Banner: Bát Tràng          |  |
|  | [GoldPillButton: Khám phá ngay] |  |
|  +---------------------------------+  |
|                                       |
|  Làng nghề gợi ý                      |
|  +---------------+  +--------------+  |
|  | CraftVillage  |  | CraftVillage |  |
|  | Card (♥)      |  | Card (♥)     |  |
|  +---------------+  +--------------+  |
+---------------------------------------+
|  [Trang chủ] [Bản đồ] [Thư viện] [Tôi]|
+---------------------------------------+
```

## 2. Bản đồ di sản (`apps/mobile/app/(tabs)/map.tsx`)
```text
+---------------------------------------+
|  [SearchBar: Tìm trên bản đồ...]      |
|  [FilterChip: Tất cả] [Bắc] [Trung]... |
|                                       |
|  +---------------------------------+  |
|  |   Bản đồ Việt Nam               |  |
|  |   (ai-vietnam-map.jpg)          |  |
|  |     📍 Bát Tràng                |  |
|  |          📍 Hội An              |  |
|  |               📍 Bàu Trúc       |  |
|  +---------------------------------+  |
|                                       |
|  [VillageListItem: Bát Tràng — HN >]  |
+---------------------------------------+
```

## 3. Thư viện tư liệu (`apps/mobile/app/(tabs)/library.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: Thư viện di sản]        |
|  [SearchBar: Tìm bài viết, tư liệu]   |
|  [FilterChip: Tất cả] [Gốm] [Dệt]...  |
|                                       |
|  [VillageListItem: Làng nghề 1 >]     |
|  [VillageListItem: Làng nghề 2 >]     |
|  [VillageListItem: Làng nghề 3 >]     |
+---------------------------------------+
```

## 4. Điểm nhấn văn hóa (`apps/mobile/app/(public)/spotlight.tsx`)
- Hiển thị danh sách làng nghề & nghệ nhân nổi bật theo chủ đề tuần.
