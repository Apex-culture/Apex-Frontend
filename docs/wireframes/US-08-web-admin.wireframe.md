# US-08: Web Admin CMS — Content Management

## 1. Admin Login (`apps/web-admin/src/app/login/page.tsx`)
- Administrator sign-in form styled with Parchment Cream & Imperial Jade tokens.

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

## 3. Villages (`villages/page.tsx`) & Artisans (`artisans/page.tsx`)
- CRUD data tables, region/category filtering, and `consent_verified` status checks.

## 4. Content Moderation (`moderation/page.tsx`)
- Approve or reject contributor submissions enforced by `publishGuard` (`consent_verified`).

## 5. Quiz Management (`quizzes/page.tsx`)
- Create and edit multiple-choice question banks linked to each craft village.
