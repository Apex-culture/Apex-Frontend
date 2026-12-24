# Mobile HTTP Service & API Integration Guide

## Overview

`@apex/mobile` communicates with the NestJS Backend (`Apex-Backend`, global prefix `/api/v1`) through a centralized HTTP layer built on **Axios**, **TanStack Query**, **Expo SecureStore**, and **Zod**.

> **Rule**: Never import or call `axios` directly inside a Screen or UI Component. Always go through API Services (`src/services/api/*`) and TanStack Query hooks (`src/hooks/queries/*`).

---

## Architecture

```
src/
├── config/
│   └── env.ts                     # Zod-validated EXPO_PUBLIC_* config
├── services/
│   ├── tokenStorage.ts            # Expo SecureStore (native) / memory (web)
│   ├── http/
│   │   ├── apiError.ts            # AppApiError & normalizeApiError()
│   │   ├── apiSchemas.ts          # Zod envelope & pagination parsers
│   │   ├── refreshManager.ts      # Single-flight refresh token mutex
│   │   └── httpClient.ts          # Shared Axios instance + interceptors
│   ├── api/
│   │   ├── auth.service.ts        # AuthService (login, register, refresh, logout, getMe)
│   │   ├── village.service.ts     # VillageService
│   │   ├── artisan.service.ts     # ArtisanService
│   │   ├── quiz.service.ts        # QuizService
│   │   ├── user.service.ts        # UserService
│   │   └── health.service.ts      # HealthService
│   └── query/
│       ├── queryClient.ts         # Shared QueryClient + retry policy
│       ├── queryKeys.ts           # Typed query keys
│       └── QueryProvider.tsx      # Root QueryClientProvider
└── hooks/
    └── queries/
        └── useApiQueries.ts       # React Query hooks (useQuery / useMutation)
```

---

## Environment Configuration

Copy `.env.example` to `.env` inside `apps/mobile`:

```env
EXPO_PUBLIC_APP_ENV=development
EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
EXPO_PUBLIC_API_TIMEOUT_MS=15000
```

- **iOS Simulator / Web**: `http://localhost:3000/api/v1`
- **Android Emulator**: `http://10.0.2.2:3000/api/v1`
- **Physical Device**: `http://<LAN_IP>:3000/api/v1`
- **Security**: Never place API secrets or signing keys in `EXPO_PUBLIC_*` variables, and never commit `.env` to Git.

---

## Authentication & Token Refresh Flow

1. **Guest Access**:
   - Public endpoints (e.g. `GET /villages`, `GET /health`) work without an Access Token.
   - Protected endpoints set `requiresAuth: true` in `requestData()` / `requestEnvelope()`. If no token is present, the Request Interceptor immediately rejects with `AppApiError` (`AUTHENTICATION_ERROR`) without making a network call.
2. **Authenticated Access**:
   - `AuthService.login` / `register` stores `accessToken` and `refreshToken` in `expo-secure-store`.
   - The Request Interceptor automatically attaches `Authorization: Bearer <accessToken>`.
3. **Single-Flight Refresh Token**:
   - On HTTP `401`, the Response Interceptor checks eligibility (`!_retry`, `!skipAuth`, `!skipRefresh`, `_hadAuthToken`, and not `/auth/login|register|refresh|logout`).
   - Concurrent `401` responses share a single `refreshAccessToken()` promise, ensuring only **one** `POST /auth/refresh` request is sent.
   - On success, new tokens are saved to `SecureStore` and each failed request is retried **at most once**.
   - On failure (expired/revoked refresh token), tokens are cleared and `onAuthSessionExpired` listeners are notified to log the user out.

---

## Error Handling

All errors are normalized into `AppApiError` (`src/services/http/apiError.ts`) with categories:
- `AUTHENTICATION_ERROR` (401)
- `AUTHORIZATION_ERROR` (403)
- `VALIDATION_ERROR` (400 / 422 / Zod)
- `HTTP_ERROR` (other 4xx / 5xx)
- `NETWORK_ERROR` (no response)
- `TIMEOUT_ERROR` (`ECONNABORTED` / `ETIMEDOUT`)
- `UNKNOWN_ERROR`

UI components receive user-safe messages and never see `AxiosError` or raw stack traces.

---

## Running Verification

From `Apex-Frontend`:

```bash
npm run typecheck:mobile
npm --workspace=@apex/mobile run test
```
