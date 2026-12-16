# US-01: Onboarding & Chọn vai trò

## 1. Màn hình Chào mừng (`apps/mobile/app/index.tsx`)
- **Mục tiêu**: Giới thiệu thương hiệu *Apex — Trải nghiệm văn hóa Việt* và cho phép vào nhanh ở chế độ Khách hoặc chọn vai trò.

```text
+---------------------------------------+
|  [TopCloudsOverlay]                   |
|                                       |
|             [ApexLogo]                |
|        "Trải nghiệm văn hóa Việt"     |
|                                       |
|   +-------------------------------+   |
|   |   Ảnh minh họa Gốm / Di sản   |   |
|   |   (ai-onboarding-pottery.jpg) |   |
|   +-------------------------------+   |
|                                       |
|   "Kết nối quá khứ, lan tỏa giá trị   |
|    truyền thống"                      |
|                                       |
|   [ PrimaryButton: Khám phá ngay  > ] |
|   [ Link: Chọn vai trò / Đăng nhập ]  |
|                                       |
|  [BottomHeritageWaves]                |
+---------------------------------------+
```

## 2. Màn hình Chọn vai trò (`apps/mobile/app/role-select.tsx`)
- **Mục tiêu**: Người dùng chọn vai trò trải nghiệm (Người khám phá / Khách, Giáo viên, Nghệ nhân - CTV).

```text
+---------------------------------------+
|  [ApexHeader: <  Chọn vai trò      ]  |
|                                       |
|  +---------------------------------+  |
|  | [Icon] Người khám phá (Khách)   |  |
|  | Khám phá làng nghề, bản đồ, quiz|  |
|  +---------------------------------+  |
|                                       |
|  +---------------------------------+  |
|  | [Icon] Giáo viên                |  |
|  | Học liệu giảng dạy & trích dẫn  |  |
|  +---------------------------------+  |
|                                       |
|  +---------------------------------+  |
|  | [Icon] Nghệ nhân / Cộng tác viên|  |
|  | Đóng góp câu chuyện & tư liệu   |  |
|  +---------------------------------+  |
|                                       |
|  [BottomHeritageWaves]                |
+---------------------------------------+
```
