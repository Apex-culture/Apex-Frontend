# US-08: Web Admin CMS — Content Management

## 1. Admin Login (`apps/web-admin/src/app/login/page.tsx`)
- **Behaviors**:
  - **`Sign In` Button**: Validates admin credentials; on success, redirects to **Overview Dashboard** (`/` -> Section 2 below). Shows inline error banner on invalid credentials.

---

## 2. Overview Dashboard (`apps/web-admin/src/app/page.tsx`)
```text
+-------------------------------------------------------------------+
| [Sidebar]        | [Topbar: System Overview]                      |
| - Overview       | +-----------+ +-----------+ +---------------+  |
| - Villages       | | 6 Villages| | Artisans  | | Pending Review|  |
| - Artisans       | +-----------+ +-----------+ +---------------+  |
| - Moderation     |                                                |
| - Quizzes        | [Recent Moderation Activity Table]             |
+------------------+------------------------------------------------+
```

### Behaviors
- **Sidebar Links**: Navigates between **Overview** (`/`), **Villages** (`/villages`), **Artisans** (`/artisans`), **Moderation** (`/moderation`), and **Quizzes** (`/quizzes`).
- **Summary Stat Cards**: Clicking **Villages**, **Artisans**, or **Pending Review** navigates directly to the corresponding management page.
- **Sign Out Button** (Sidebar/Topbar): Clears admin session and redirects to **Admin Login** (`/login`).

---

## 3. Villages (`villages/page.tsx`) & Artisans (`artisans/page.tsx`)
- **Behaviors**:
  - **Search & Filter Controls**: Filters table rows by region, craft category, or `consent_verified` status.
  - **`+ Add` / `Edit` Button**: Opens create/edit form modal or drawer; saving updates the table state.
  - **Browser Back**: Returns to previous CMS route.

---

## 4. Content Moderation (`moderation/page.tsx`)
- **Behaviors**:
  - **Status Tabs (`All`, `Pending`, `Approved`, `Rejected`)**: Filters contributor submissions (from [US-07](./US-07-contributor.wireframe.md)).
  - **`Approve` Button**: Runs `publishGuard` check (`consent_verified === true`); if valid, marks submission `Approved`; if `consent_verified` is false, blocks publish and shows warning.
  - **`Reject` Button**: Marks submission `Rejected` with optional reason.

---

## 5. Quiz Management (`quizzes/page.tsx`)
- **Behaviors**:
  - **Village Filter**: Filters quiz questions by craft village.
  - **`Add Question` / `Edit` / `Delete` Buttons**: Updates the question bank and correct answer index used by Mobile Quiz ([US-04](./US-04-village-detail-quiz.wireframe.md#3-discovery-quiz-appsmobileapppublicvillagesslugquiztsx)).
