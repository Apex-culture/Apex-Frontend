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
