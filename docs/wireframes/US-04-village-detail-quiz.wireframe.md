# US-04: Chi tiết Làng nghề, Nghệ nhân & Quiz

## 1. Danh sách Làng nghề (`apps/mobile/app/(public)/villages/index.tsx`)
- Hiển thị danh sách làng nghề với tìm kiếm không dấu & bộ lọc theo loại hình nghề.

## 2. Chi tiết Làng nghề (`apps/mobile/app/(public)/villages/[slug]/index.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Bát Tràng       [♥]] |
|  +---------------------------------+  |
|  | Hero Image + LocationChip 📍    |  |
|  +---------------------------------+  |
|  [HeritagePillBadge: Nghề truyền thống]|
|                                       |
|  Hành trình làng nghề                 |
|  [HeritageTimeline]                   |
|   ● Thế kỷ XIV: Hình thành...         |
|   ● Thế kỷ XVII: Hưng thịnh...        |
|                                       |
|  Quy trình chế tác                    |
|  [CraftProcessStepper]                |
|  [Chọn đất] -> [Chuốt] -> [Nung]      |
|                                       |
|  [PrimaryButton: Thử thách Quiz >]    |
+---------------------------------------+
```

## 3. Quiz Khám phá (`apps/mobile/app/(public)/villages/[slug]/quiz.tsx`)
- Đạt `>= 80%` để nhận huy hiệu hoàn thành.

```text
+---------------------------------------+
|  [ApexHeader: <  Quiz: Bát Tràng   ]  |
|  [HeritageProgressBar: Câu 2/5  40%]  |
|                                       |
|  Câu hỏi: Nguyên liệu chính tạo men   |
|  ngọc Bát Tràng là gì?                |
|                                       |
|  [QuizOptionCard: A. Đáp án 1     ]   |
|  [QuizOptionCard: B. Đáp án 2 (✓) ]   |
|  [QuizOptionCard: C. Đáp án 3     ]   |
|  [QuizOptionCard: D. Đáp án 4     ]   |
|                                       |
|  [PrimaryButton: Câu tiếp theo >]     |
+---------------------------------------+
```

## 4. Hồ sơ Nghệ nhân (`apps/mobile/app/(public)/artisans/[id].tsx`)
- Hiển thị chân dung nghệ nhân, [GoldTagBadge: Nghệ nhân ưu tú], tiểu sử và trích dẫn nghề.

## 5. Bài học chuyên sâu (`apps/mobile/app/(public)/learning/[slug].tsx`)
- Nội dung học tập chi tiết kèm `ProgressBar` tiến độ đọc.
