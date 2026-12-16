# US-06: Giáo viên — Học liệu & Trích dẫn

## 1. Bảng điều khiển Giáo viên (`apps/mobile/app/(teacher)/teacher/index.tsx`)
```text
+---------------------------------------+
|  [ApexHeader: <  Góc Giáo viên     ]  |
|  [HeritagePillBadge: Học liệu chuẩn]  |
|                                       |
|  Chủ đề giảng dạy                     |
|  [VillageListItem: Gốm Bát Tràng > ]  |
|  [VillageListItem: Lụa Vạn Phúc  > ]  |
|                                       |
|  [SecondaryButton: Nguồn trích dẫn ]  |
+---------------------------------------+
```

## 2. Lớp học / Giáo án (`apps/mobile/app/(teacher)/teacher/classroom/[slug].tsx`)
- Hiển thị mục tiêu bài học, câu hỏi thảo luận trên lớp và bộ quiz kiểm tra kiến thức học sinh.

## 3. Nguồn trích dẫn học thuật (`apps/mobile/app/(teacher)/teacher/citations.tsx`)
- Liệt kê tài liệu tham khảo, nguồn tư liệu gốc đã xác minh (`consent_verified`) phục vụ giảng dạy.
