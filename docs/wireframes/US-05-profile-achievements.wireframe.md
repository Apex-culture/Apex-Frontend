# US-05: Profile, Saved, History & Achievements

## 1. Profile (`apps/mobile/app/(tabs)/profile.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: Profile]                |
|  +---------------------------------+  |
|  | [Avatar] Nguyen Manh            |  |
|  |          Explorer               |  |
|  +---------------------------------+  |
|                                       |
|  Menu                                 |
|  [ ♥  Saved Villages             > ]  |
|  [ 🕒 Exploration History        > ]  |
|  [ 🏆 Achievements & Badges      > ]  |
|  [ ⚙  Account Settings           > ]  |
|  [ ❓ Support & About            > ]  |
|                                       |
|  [SecondaryButton: Sign Out]          |
+---------------------------------------+
```

### Behaviors & Gestures
- **If Guest (not signed in)**: Shows prompt card with **`Sign In`** button (-> [US-02 Login](./US-02-auth.wireframe.md#1-login-appsmobileappauthlogintsx)) and **`Demo Login`** button.
- **`Saved Villages >`**: Navigates to **Saved Villages** (`/(explorer)/profile/saved` -> Section 2).
- **`Exploration History >`**: Navigates to **Exploration History** (`/(explorer)/profile/history` -> Section 2).
- **`Achievements & Badges >`**: Navigates to **Achievements** (`/(explorer)/profile/achievements` -> Section 3).
- **`Account Settings >`**: Navigates to **Settings** (`/(explorer)/account/settings` -> Section 4).
- **`Support & About >`**: Navigates to **Support** (`/(explorer)/account/support` -> Section 4).
- **`SecondaryButton: Sign Out`**: Clears session (`signOut()`) and switches to Guest mode or navigates to **Role Selection** ([US-01](./US-01-onboarding.wireframe.md#2-role-selection-screen-appsmobileapprole-selecttsx)).
- **Hidden / Mobile Gestures**: Tab switching via Bottom Tab Bar; vertical scroll on smaller screens.

---

## 2. Saved Villages (`(explorer)/profile/saved.tsx`) & History (`history.tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns (`router.back()`) to **Profile** (`/(tabs)/profile`).
  - **`StateContainer`**: Shows `Loading`, `Empty` (with CTA **"Explore Villages"** -> [US-03 Home](./US-03-explorer-discovery.wireframe.md#1-home-appsmobileapptabsindextsx)), `Error` (with **"Retry"** button), or `Loaded` list.
  - **`VillageListItem`**: Tapping opens **Village Detail** ([US-04](./US-04-village-detail-quiz.wireframe.md#2-village-detail-appsmobileapppublicvillagesslugindextsx)).

---

## 3. Achievements & Badges (`(explorer)/profile/achievements.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Achievements      ]  |
|  [HeritageProgressBar: 60%         ]  |
|                                       |
|  +---------+  +---------+ +---------+ |
|  |Hexagon  |  |Hexagon  | |Hexagon  | |
|  |Frame 🏆 |  |Frame 🌟 | |Frame 🔒 | |
|  |Unlocked |  |Unlocked | |Locked   | |
|  +---------+  +---------+ +---------+ |
+---------------------------------------+
```

### Behaviors & Gestures
- **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Profile**.
- **Badge Tile (`HexagonFrame`)**: Unlocked badges show gold fill (`#F6EBC9`); locked badges show muted border + hint on how to unlock (e.g. score `>= 80%` on a village quiz -> [US-04 Quiz](./US-04-village-detail-quiz.wireframe.md#3-discovery-quiz-appsmobileapppublicvillagesslugquiztsx)).

---

## 4. Settings (`account/settings.tsx`) & Support (`account/support.tsx`)
- **Behaviors & Gestures**:
  - **Header Back (`<`)** / **Swipe-back (iOS)** / **Android hardware Back**: Returns to **Profile**.
  - **Role Switch / Demo Controls** (in Settings): Switches between Explorer, Teacher ([US-06](./US-06-teacher.wireframe.md)), and Contributor ([US-07](./US-07-contributor.wireframe.md)).
  - **Support Feedback Form** (in Support): Submits non-commercial feedback and shows confirmation alert.
