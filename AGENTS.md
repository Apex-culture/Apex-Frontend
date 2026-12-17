# AGENTS.md

Quick guide for AI / Coding Agents working in the `Apex-Frontend` monorepo.
See [README.md](./README.md) for setup/run commands and [DESIGN.md](./DESIGN.md) for full UI guidelines.

## 1. Choose the Right App & Stack
- `apps/mobile` (`@apex/mobile`): Uses **Expo + React Native** with `StyleSheet` and **NativeWind** (`tailwind.config.js`). Shared UI components live in `apps/mobile/src/components/ui/` (imported via `@/components/ui`).
- `apps/web-admin` (`@apex/web-admin`): Uses **Next.js App Router + Tailwind CSS v4** (`@theme inline` in `apps/web-admin/src/app/globals.css`).

## 2. UI Guidelines & Design System
- Read [DESIGN.md](./DESIGN.md) before modifying any UI.
- Prefer existing shared components and design tokens from `@apex/shared` (`colors`, `typography`, `spacing`, `radii`, `shadows`, `layout`).
- For Mobile, `/ui-kit` is the in-app screen for inspecting shared components, and `npm run storybook` launches Storybook (`http://127.0.0.1:6006`) to review core UI components.

## 3. Keep `packages/shared` Framework-Agnostic
- `packages/shared` (`@apex/shared`) must contain pure TypeScript only: domain types, theme tokens, mock data, and pure utilities/guards.
- Never import `react`, `react-native`, `expo`, or `next` inside `packages/shared` so both apps can share it safely.

## 4. Scoped Verification
- Changes in `apps/mobile`: run `npm run typecheck:mobile`
- Changes in `apps/web-admin`: run `npm run typecheck:web`
- Changes in `packages/shared` (or across multiple workspaces): run `npm run typecheck`
- Code quality & formatting: run `npm run lint` and `npm run format:check`
