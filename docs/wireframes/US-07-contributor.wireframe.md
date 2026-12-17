# US-07: Contributor / Artisan — Submit Story

## 1. Contributions List (`apps/mobile/app/(contributor)/contribute/index.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Contributions     ]  |
|  [PrimaryButton: + New Story]         |
|  [SecondaryButton: Guidelines]        |
|                                       |
|  My Submissions                       |
|  +---------------------------------+  |
|  | Memories of Bat Trang Kilns     |  |
|  | Status: Pending Review          |  |
|  +---------------------------------+  |
+---------------------------------------+
```

### Behaviors & Gestures
- **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Role Selection** ([US-01](./US-01-onboarding.wireframe.md#2-role-selection-screen-appsmobileapprole-selecttsx)) or **Profile** ([US-05](./US-05-profile-achievements.wireframe.md#1-profile-appsmobileapptabsprofiletsx)).
- **`PrimaryButton: + New Story`**: Navigates (`router.push`) to **New Submission** (`/(contributor)/contribute/new` -> Section 2 below) if signed in; if Guest, opens **Auth Required Modal** ([US-02](./US-02-auth.wireframe.md#4-auth-required-modal-appsmobilesrccomponentsuiauthrequiredmodaltsx)).
- **`SecondaryButton: Guidelines`**: Navigates (`router.push`) to **Guidelines** (`/(contributor)/contribute/guidelines` -> Section 3 below).
- **Submission Card**: Tapping opens **Story Preview** (`/(contributor)/contribute/preview/[id]` -> Section 3 below).

---

## 2. New Submission (`apps/mobile/app/(contributor)/contribute/new.tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Contributions List** (Section 1).
  - **`FilterChip` (Craft Category)**: Selects craft category (`Pottery`, `Wood`, `Weaving`, `Painting`, `Stone`).
  - **`consent_verified` Checkbox / Toggle**: Required before submitting (`publishGuard` rule).
  - **`PrimaryButton: Submit for Review`**: Validates fields + `consent_verified`, adds submission as `Pending Review`, and navigates to **Story Preview** (`preview/[id]`) or back to **Contributions List**.
  - **Hidden / Mobile Gestures**: Tapping outside inputs dismisses keyboard; horizontal swipe on category chips.

---

## 3. Guidelines (`guidelines.tsx`) & Preview (`preview/[id].tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Contributions List** (Section 1).
  - **Preview Screen**: Renders how the submitted story will appear once approved by Web Admin ([US-08 Moderation](./US-08-web-admin.wireframe.md#4-content-moderation-moderationpagetsx)).
