# US-01: Onboarding & Role Selection

## 1. Welcome Screen (`apps/mobile/app/index.tsx`)
- **Goal**: Introduce *Apex — Vietnamese Craft Villages* and let users enter immediately as a Guest or choose a role.

```text
+---------------------------------------+
|  [TopCloudsOverlay]                   |
|                                       |
|             [ApexLogo]                |
|     "Vietnamese Craft Villages"       |
|                                       |
|   +-------------------------------+   |
|   |   Heritage / Pottery Artwork  |   |
|   |   (ai-onboarding-pottery.jpg) |   |
|   +-------------------------------+   |
|                                       |
|   "Connecting the past, spreading     |
|    traditional craft values"          |
|                                       |
|   [ PrimaryButton: Explore Now    > ] |
|   [ Link: Select Role / Sign In ]     |
|                                       |
|  [BottomHeritageWaves]                |
+---------------------------------------+
```

### Behaviors & Gestures
- **`PrimaryButton: Explore Now >`**: Sets guest/explorer mode and navigates (`router.replace`) to **Home** (`/(tabs)` -> see [US-03](./US-03-explorer-discovery.wireframe.md#1-home-appsmobileapptabsindextsx)).
- **`Link: Select Role / Sign In`**: Navigates (`router.push`) to **Role Selection** (`role-select` -> see Section 2 below).
- **Hidden / Mobile Gestures**: No swipe-back (root entry screen); Android hardware back exits or stays on welcome screen.

---

## 2. Role Selection Screen (`apps/mobile/app/role-select.tsx`)
- **Goal**: Allow users to select their experience role (Explorer / Guest, Teacher, Artisan / Contributor).

```text
+---------------------------------------+
|  [ApexHeader: <  Select Role       ]  |
|                                       |
|  +---------------------------------+  |
|  | [Icon] Explorer (Guest)         |  |
|  | Explore villages, map & quizzes |  |
|  +---------------------------------+  |
|                                       |
|  +---------------------------------+  |
|  | [Icon] Teacher                  |  |
|  | Classroom materials & citations |  |
|  +---------------------------------+  |
|                                       |
|  +---------------------------------+  |
|  | [Icon] Artisan / Contributor    |  |
|  | Submit stories & heritage media |  |
|  +---------------------------------+  |
|                                       |
|  [BottomHeritageWaves]                |
+---------------------------------------+
```

### Behaviors & Gestures
- **Header Back (`<`)**: Returns (`router.back()`) to **Welcome Screen** (`index.tsx`).
- **`Explorer (Guest)` Card**: Enters free browsing mode and navigates to **Home** (`/(tabs)` -> see [US-03](./US-03-explorer-discovery.wireframe.md#1-home-appsmobileapptabsindextsx)).
- **`Teacher` Card**: Switches active role to Teacher (or prompts Demo/Login via [US-02](./US-02-auth.wireframe.md)) and opens **Teacher Dashboard** (`/(teacher)/teacher` -> see [US-06](./US-06-teacher.wireframe.md#1-teacher-dashboard-appsmobileappteacherteacherindextsx)).
- **`Artisan / Contributor` Card**: Switches active role to Contributor (or prompts Login via [US-02](./US-02-auth.wireframe.md)) and opens **Contributions List** (`/(contributor)/contribute` -> see [US-07](./US-07-contributor.wireframe.md#1-contributions-list-appsmobileappcontributorcontributeindextsx)).
- **Hidden / Mobile Gestures**:
  - **Horizontal swipe from left edge (iOS)** / **Android hardware Back**: Navigates back to **Welcome Screen**.
  - **Vertical scroll**: Scrolls role cards on small phone screens.
