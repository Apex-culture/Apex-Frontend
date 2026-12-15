# Apex — Trải nghiệm văn hóa Việt (Monorepo)

> *Làng nghề Việt Nam – Kết nối quá khứ, lan tỏa giá trị truyền thống*
> **Phase 1: Interactive Demo với Mock Data** (100% phi thương mại, tuân thủ `consent_verified`)

## 1. Cấu trúc Monorepo

- `packages/shared` (`@apex/shared`): Design Tokens (6 màu HEX UI Kit + Playfair Display/Inter), Domain Types, Mock Data 6 làng nghề Việt Nam, tìm kiếm không dấu, `publishGuard` (`consent_verified`), chấm điểm Quiz (`>= 80%`).
- `apps/mobile` (`@apex/mobile`): **Mobile App (React Native / Expo Router)** dành cho Người trẻ, Giáo viên & Nghệ nhân/Cộng tác viên.
- `apps/web-admin` (`@apex/web-admin`): **Web Admin CMS (Next.js App Router + Tailwind CSS)** dành riêng cho Quản trị viên & Biên tập viên hiện trường.

## 2. Hướng dẫn chạy nhanh

```bash
npm install
```

### Chạy Web Admin CMS (Next.js — cổng 3001)
```bash
npm run dev:web
# Mở trình duyệt tại: http://localhost:3001
```

### Chạy Mobile App (React Native / Expo)
```bash
# Chạy Expo Dev Server (quét QR bằng Expo Go trên điện thoại iOS/Android)
npm run dev:mobile

# Hoặc mở bản Mobile preview trực tiếp trên trình duyệt Web:
npm run dev:mobile:web
```

### Kiểm tra TypeScript toàn bộ Monorepo
```bash
npm run typecheck
```
