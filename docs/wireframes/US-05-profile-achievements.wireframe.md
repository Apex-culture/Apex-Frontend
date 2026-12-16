# US-05: Hồ sơ, Đã lưu, Lịch sử & Thành tích

## 1. Hồ sơ cá nhân (`apps/mobile/app/(tabs)/profile.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: Hồ sơ cá nhân]          |
|  +---------------------------------+  |
|  | [Avatar] Nguyễn Mạnh            |  |
|  |          Người khám phá         |  |
|  +---------------------------------+  |
|                                       |
|  Menu                                 |
|  [ ♥  Làng nghề đã lưu           > ]  |
|  [ 🕒 Lịch sử khám phá           > ]  |
|  [ 🏆 Thành tích & Huy hiệu      > ]  |
|  [ ⚙  Cài đặt tài khoản          > ]  |
|  [ ❓ Hỗ trợ & Giới thiệu        > ]  |
|                                       |
|  [SecondaryButton: Đăng xuất]         |
+---------------------------------------+
```

## 2. Làng nghề đã lưu (`(explorer)/profile/saved.tsx`) & Lịch sử (`history.tsx`)
- Dùng `StateContainer` (hỗ trợ `loading`, `empty`, `error`, `loaded`) + danh sách `VillageListItem`.

## 3. Thành tích & Huy hiệu (`(explorer)/profile/achievements.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Thành tích        ]  |
|  [HeritageProgressBar: 60%         ]  |
|                                       |
|  +---------+  +---------+ +---------+ |
|  |Hexagon  |  |Hexagon  | |Hexagon  | |
|  |Frame 🏆 |  |Frame 🌟 | |Frame 🔒 | |
|  |Unlocked |  |Unlocked | |Locked   | |
|  +---------+  +---------+ +---------+ |
+---------------------------------------+
```

## 4. Cài đặt (`account/settings.tsx`) & Hỗ trợ (`account/support.tsx`)
- Chỉnh sửa tùy chọn hiển thị, thông tin phiên bản và chính sách phi thương mại `consent_verified`.
