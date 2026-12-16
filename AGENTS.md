# AGENTS.md

Hướng dẫn nhanh cho AI / Coding Agents làm việc trong monorepo `Apex-Frontend`.
Xem [README.md](./README.md) để biết lệnh cài đặt/chạy dự án và [DESIGN.md](./DESIGN.md) để nắm đầy đủ quy chuẩn giao diện.

## 1. Chọn đúng app & công nghệ
- `apps/mobile` (`@apex/mobile`): Dùng **Expo + React Native** với `StyleSheet` (không dùng Tailwind/NativeWind). Các component UI dùng chung nằm tại `apps/mobile/src/components/ui/` (import qua `@/components/ui`).
- `apps/web-admin` (`@apex/web-admin`): Dùng **Next.js App Router + Tailwind CSS v4** (`@theme inline` trong `apps/web-admin/src/app/globals.css`).

## 2. Quy chuẩn UI & Design System
- Khi chỉnh sửa giao diện, đọc [DESIGN.md](./DESIGN.md) trước.
- Ưu tiên tái sử dụng component sẵn có và design tokens từ `@apex/shared` (`colors`, `typography`, `spacing`, `radii`, `shadows`, `layout`).
- Với Mobile, màn hình `/ui-kit` là nơi kiểm tra trực quan các component dùng chung.

## 3. Giữ `packages/shared` độc lập với framework
- `packages/shared` (`@apex/shared`) chỉ chứa TypeScript thuần: domain types, theme tokens, mock data và pure utils/guards.
- Tuyệt đối không import `react`, `react-native`, `expo` hay `next` vào `packages/shared` để cả hai app dùng chung an toàn.

## 4. Kiểm tra theo phạm vi thay đổi
- Sửa trong `apps/mobile`: chạy `npm run typecheck:mobile`
- Sửa trong `apps/web-admin`: chạy `npm run typecheck:web`
- Sửa trong `packages/shared` (hoặc nhiều workspace): chạy `npm run typecheck`
