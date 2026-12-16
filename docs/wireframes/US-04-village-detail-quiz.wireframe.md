# US-04: Village Detail, Artisans & Quiz

## 1. Villages Directory (`apps/mobile/app/(public)/villages/index.tsx`)
- Lists all craft villages with accent-insensitive Vietnamese search and craft category filters.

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

## 4. Artisan Profile (`apps/mobile/app/(public)/artisans/[id].tsx`)
- Displays artisan portrait, [GoldTagBadge: Meritorious Artisan], biography, and craft quote.

## 5. Deep-Dive Learning (`apps/mobile/app/(public)/learning/[slug].tsx`)
- Detailed cultural lesson with reading `ProgressBar`.
