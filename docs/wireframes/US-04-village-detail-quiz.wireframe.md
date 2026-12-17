# US-04: Village Detail, Artisans & Quiz

## 1. Villages Directory (`apps/mobile/app/(public)/villages/index.tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Horizontal swipe-back (iOS)** / **Android hardware Back**: Returns to previous screen (**Home** or **Library**).
  - **`SearchBar` & `FilterChip`**: Filters villages by craft category and accent-free keyword.
  - **Village Card**: Tapping navigates to **Village Detail** (Section 2 below).

---

## 2. Village Detail (`apps/mobile/app/(public)/villages/[slug]/index.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Bat Trang       [♥]] |
|  +---------------------------------+  |
|  | Hero Image + LocationChip 📍    |  |
|  +---------------------------------+  |
|  [HeritagePillBadge: Traditional]     |
|                                       |
|  Village Journey                      |
|  [HeritageTimeline]                   |
|   ● 14th Century: Origin...           |
|   ● 17th Century: Golden Era...       |
|                                       |
|  Crafting Process                     |
|  [CraftProcessStepper]                |
|  [Clay Prep] -> [Throwing] -> [Kiln]  |
|                                       |
|  [PrimaryButton: Take the Quiz >]     |
+---------------------------------------+
```

### Behaviors & Gestures
- **Header Back (`<`)**: Returns (`router.back()`) to **Home**, **Map**, **Library**, or **Villages Directory**.
- **Header Heart (`♥`)**: Toggles Saved Village if logged in; if Guest, opens **Auth Required Modal** ([US-02](./US-02-auth.wireframe.md#4-auth-required-modal-appsmobilesrccomponentsuiauthrequiredmodaltsx)).
- **`LocationChip 📍`**: Opens **Heritage Map** (`/(tabs)/map` -> [US-03](./US-03-explorer-discovery.wireframe.md#2-heritage-map-appsmobileapptabsmaptsx)) focused on the village.
- **`CraftProcessStepper` Step Card**: Tapping a step displays step details / media description.
- **Artisan Link Card**: Tapping navigates to **Artisan Profile** (`/(public)/artisans/[id]` -> Section 4 below).
- **`PrimaryButton: Take the Quiz >`**: Navigates (`router.push`) to **Discovery Quiz** (`/(public)/villages/[slug]/quiz` -> Section 3 below).
- **Hidden / Mobile Gestures**:
  - **Horizontal swipe** on `CraftProcessStepper` to scroll through craft steps.
  - **Horizontal swipe from left edge (iOS)** / **Android hardware Back**: Navigates back.

---

## 3. Discovery Quiz (`apps/mobile/app/(public)/villages/[slug]/quiz.tsx`)
- Score `>= 80%` unlocks the completion badge.

```text
+---------------------------------------+
|  [ApexHeader: <  Quiz: Bat Trang   ]  |
|  [HeritageProgressBar: Q2/5     40%]  |
|                                       |
|  Question: What is the main material  |
|  used for Bat Trang jade glaze?       |
|                                       |
|  [QuizOptionCard: A. Option 1     ]   |
|  [QuizOptionCard: B. Option 2 (✓) ]   |
|  [QuizOptionCard: C. Option 3     ]   |
|  [QuizOptionCard: D. Option 4     ]   |
|                                       |
|  [PrimaryButton: Next Question >]     |
+---------------------------------------+
```

### Behaviors & Gestures
- **Header Back (`<`)**: Returns (`router.back()`) to **Village Detail** (Section 2).
- **`QuizOptionCard` (A/B/C/D)**: Tapping selects an answer, immediately highlights `correct` (Jade `#17634B`) or `wrong` (Red `#C0392B`), locks other options, and reveals explanation box.
- **`PrimaryButton: Next Question >`**: Advances to next question and updates `HeritageProgressBar`; on final question, shows **Quiz Result Summary** (`>= 80%` unlocks achievement badge -> link to [US-05 Achievements](./US-05-profile-achievements.wireframe.md#3-achievements--badges-explorerprofileachievementstsx)) + **"Retry"** / **"Back to Village"** buttons.
- **Hidden / Mobile Gestures**: Horizontal swipe-back (iOS) / Android hardware Back returns to **Village Detail**.

---

## 4. Artisan Profile (`apps/mobile/app/(public)/artisans/[id].tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Village Detail** or **Spotlight**.
  - Displays `GoldTagBadge` (*Meritorious Artisan*), `attribution_name`, and `consent_verified` badge.
  - **Related Village Card**: Tapping opens **Village Detail** (Section 2).

---

## 5. Deep-Dive Learning (`apps/mobile/app/(public)/learning/[slug].tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Library** ([US-03](./US-03-explorer-discovery.wireframe.md#3-heritage-library-appsmobileapptabslibrarytsx)).
  - **Vertical scroll**: Updates reading `ProgressBar` and allows jumping to related village quiz.
