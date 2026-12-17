# US-06: Teacher — Classroom Materials & Citations

## 1. Teacher Dashboard (`apps/mobile/app/(teacher)/teacher/index.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Teacher Corner    ]  |
|  [HeritagePillBadge: Verified Docs]   |
|                                       |
|  Teaching Topics                      |
|  [VillageListItem: Bat Trang     > ]  |
|  [VillageListItem: Van Phuc Silk > ]  |
|                                       |
|  [SecondaryButton: Source Citations]  |
+---------------------------------------+
```

### Behaviors & Gestures
- **Header Back (`<`)**: Returns (`router.back()`) to **Role Selection** ([US-01](./US-01-onboarding.wireframe.md#2-role-selection-screen-appsmobileapprole-selecttsx)) or **Profile** ([US-05](./US-05-profile-achievements.wireframe.md#1-profile-appsmobileapptabsprofiletsx)).
- **`VillageListItem`**: Tapping opens **Classroom Lesson** (`/(teacher)/teacher/classroom/[slug]` -> Section 2 below).
- **`SecondaryButton: Source Citations`**: Navigates (`router.push`) to **Academic Citations** (`/(teacher)/teacher/citations` -> Section 3 below).
- **Hidden / Mobile Gestures**: Horizontal swipe-back (iOS) / Android hardware Back returns to previous screen.

---

## 2. Classroom Lesson (`apps/mobile/app/(teacher)/teacher/classroom/[slug].tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Teacher Dashboard** (Section 1).
  - **Take Class Quiz / View Village CTA**: Navigates to **Discovery Quiz** or **Village Detail** ([US-04](./US-04-village-detail-quiz.wireframe.md)).
  - **Vertical scroll**: Reads lesson objectives, discussion questions, and key vocabulary.

---

## 3. Academic Citations (`apps/mobile/app/(teacher)/teacher/citations.tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Teacher Dashboard** (Section 1).
  - **Copy / Reference Action**: Copies citation text or displays full `consent_verified` source metadata.
