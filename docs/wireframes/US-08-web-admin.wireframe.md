# US-08: Web Admin CMS — Quản trị nội dung

## 1. Đăng nhập Admin (`apps/web-admin/src/app/login/page.tsx`)
- Form đăng nhập quản trị viên với tông màu Parchment Cream & Imperial Jade.

## 2. Tổng quan Dashboard (`apps/web-admin/src/app/page.tsx`)
```text
+-------------------------------------------------------------------+
| [Sidebar]        | [Topbar: Tổng quan hệ thống]                  |
| - Tổng quan      | +-----------+ +-----------+ +---------------+  |
| - Làng nghề      | | 6 Làng    | | Nghệ nhân | | Chờ kiểm duyệt|  |
| - Nghệ nhân      | +-----------+ +-----------+ +---------------+  |
| - Kiểm duyệt     |                                                |
| - Bộ Quiz        | [Bảng hoạt động kiểm duyệt gần đây]            |
+------------------+------------------------------------------------+
```

## 3. Quản lý Làng nghề (`villages/page.tsx`) & Nghệ nhân (`artisans/page.tsx`)
- Bảng dữ liệu CRUD, lọc theo vùng miền / loại hình nghề, kiểm tra trạng thái `consent_verified`.

## 4. Kiểm duyệt đóng góp (`moderation/page.tsx`)
- Duyệt / Từ chối bài đóng góp từ Cộng tác viên dựa trên `publishGuard` (`consent_verified`).

## 5. Quản lý Quiz (`quizzes/page.tsx`)
- Tạo và chỉnh sửa ngân hàng câu hỏi trắc nghiệm gắn với từng làng nghề.
