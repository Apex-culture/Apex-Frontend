# Apex — Vietnamese Craft Villages (Monorepo)

> *Vietnamese Craft Villages — Connecting the past, sharing traditional values*
> **Phase 1: Interactive Demo with Mock Data** (100% non-commercial, `consent_verified` compliant)

## 1. Monorepo Structure

- `packages/shared` (`@apex/shared`): Design tokens (6 HEX colors + Playfair Display/Inter), domain types, mock data for 6 Vietnamese craft villages, accent-free search, `publishGuard` (`consent_verified`), and quiz scoring (`>= 80%`).
- `apps/mobile` (`@apex/mobile`): **Mobile App (React Native / Expo Router)** for Explorers, Teachers, and Artisans/Contributors.
- `apps/web-admin` (`@apex/web-admin`): **Web Admin CMS (Next.js App Router + Tailwind CSS)** for Admins and Editors.

## 2. Quick Start

```bash
npm install
```

### Run Web Admin CMS (Next.js — port 3001)
```bash
npm run dev:web
# Open in browser: http://localhost:3001
```

### Run Mobile App (React Native / Expo)
```bash
# Start Expo Dev Server (scan QR with Expo Go on iOS/Android)
npm run dev:mobile

# Or open Mobile preview in Web browser:
npm run dev:mobile:web
```

### Run Storybook (Core UI Review — port 6006)
```bash
npm run storybook
# Open in browser: http://127.0.0.1:6006
```

### Check TypeScript, Lint & Format
```bash
npm run typecheck
npm run lint
npm run format:check
```
