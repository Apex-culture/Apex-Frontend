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

## 2. Saved Villages (`(explorer)/profile/saved.tsx`) & History (`history.tsx`)
- Uses `StateContainer` (supporting `loading`, `empty`, `error`, `loaded`) + `VillageListItem` list.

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

## 4. Settings (`account/settings.tsx`) & Support (`account/support.tsx`)
- Display preferences, app version info, and non-commercial `consent_verified` policy.
