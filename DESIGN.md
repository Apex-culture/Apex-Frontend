# DESIGN.md — Apex (Vietnamese Craft Villages) Design System & AI Agent Guidelines

> **Thương hiệu:** Apex – Làng nghề Việt Nam (*Trải nghiệm văn hóa Việt*)  
> **Khẩu hiệu:** *Kết nối quá khứ, lan tỏa giá trị truyền thống*  
> **Concept thẩm mỹ:** **Imperial Jade & Gold** kết hợp **Editorial Cultural Storytelling** (giấy dó, màu nước sơn thủy, mộc mạc nhưng hiện đại và gần gũi với thế hệ trẻ 18–30 tuổi).

Tài liệu này là **nguồn sự thật duy nhất (Single Source of Truth)** về giao diện cho mọi kỹ sư và AI Agent khi thiết kế màn hình mới, chỉnh sửa UI hoặc mở rộng tính năng trên `Apex-Frontend` (`apps/mobile` và `apps/web-admin`).

---

## 0. Định vị phi thương mại & Đạo đức số hóa (BẮT BUỘC)

- Nghệ nhân là **Người nắm giữ và truyền tải di sản văn hóa**, KHÔNG phải người bán hàng.
- **CẤM tuyệt đối** trên toàn bộ giao diện MVP: giỏ hàng (`cart`), nút *"Mua ngay"*, bảng giá bán lẻ, mã giảm giá, cổng thanh toán.
- Mọi trang hồ sơ nghệ nhân và câu chuyện quy trình **bắt buộc** hiển thị rõ nhãn ghi công `attribution_name`, làng nghề gốc và huy hiệu xác thực đồng thuận (`consent_verified = true`).
- Người trẻ (18–30) phải khám phá được Trang chủ, Bản đồ, Chi tiết làng nghề, Chân dung nghệ nhân, Thư viện/Từ điển và làm thử Quiz **mà không bắt buộc đăng nhập**.

---

## 1. Color System & Quy tắc phối màu (60 – 30 – 10 Rule)

Tất cả mã màu phải được import từ `@apex/shared` (`packages/shared/src/theme/colors.ts`), **không hardcode màu tùy tiện**.

### 1.1. Tỷ lệ phân bổ màu chuẩn trên mỗi màn hình
- **60% — Nền ấm giấy dó (Canvas & Surface):** tạo cảm giác di sản dịu mắt, tránh chói gắt.
- **30% — Xanh ngọc bích & Xanh rừng (Brand & Typography):** dẫn hướng mắt nhìn, CTA chính, chữ có độ tương phản cao.
- **10% — Vàng đồng & Đất nung (Heritage Accents):** huy hiệu, viền mây/núi, tag danh hiệu, điểm nhấn thủ công.

### 1.2. Bảng màu chi tiết & Quy tắc sử dụng nghiêm ngặt

| Token (`colors.*`) | Mã HEX | Vai trò chuẩn | Cấm / Lưu ý |
| :--- | :--- | :--- | :--- |
| `brand.jadeGreen` | `#17634B` | Primary CTA button, tab active, map pin chính, icon nhấn, progress bar, đáp án Quiz đúng | Không dùng làm nền phủ toàn màn hình dài |
| `brand.deepGreen` | `#183F32` | Tiêu đề Serif (`Playfair Display`), chữ nhấn đậm, trạng thái pressed/hover, logo wordmark | Đảm bảo độ tương phản WCAG >= 4.5:1 trên nền kem |
| `surface.cream` | `#FAF6E9` | **Màu nền tổng thể (canvas)** của toàn bộ ứng dụng | **CẤM** dùng trắng tinh `#FFFFFF` thay cho canvas |
| `surface.white` | `#FFFDF5` | Card nổi, ô tìm kiếm, đáp án Quiz, Bottom Tab Bar, nút phụ | Luôn đi kèm viền `border.subtle` `#E6DEC5` hoặc đổ bóng mềm |
| `surface.parchment` | `#F3EBD3` | Khối trích dẫn (quote), khung giải thích Quiz, skeleton loading | Dùng để phân lớp mềm không cần đường kẻ đậm |
| `brand.gold` | `#D6B85A` | Viền mây/núi, huy hiệu, cúp Quiz, icon sao/pin nhấn, CTA vàng trên nền ảnh tối | Không đặt chữ trắng lên nền vàng này (dùng chữ `#183F32`) |
| `brand.goldSoft` | `#F6EBC9` | Nền pill tag (*"Nghệ nhân ưu tú"*, *"Nghề truyền thống"*, *"Chỉ đường"*, *"40+ năm kinh nghiệm"*) | Luôn đi cùng chữ `#183F32` |
| `brand.brown` | `#A96F4C` | Điểm nhấn ấm (gốm/mộc/đất nung), tag phụ, cảnh báo nhẹ | Chỉ dùng tiết chế (< 5% diện tích màn hình) |
| `text.primary` | `#1F2937` | Văn bản đọc dài (tiểu sử, lịch sử làng nghề, định nghĩa từ điển) | Tương phản cao cho giáo viên trình chiếu lớp học |
| `text.secondary` | `#5C6660` | Phụ đề, địa danh, caption, placeholder tìm kiếm | Không dùng cho nội dung chính dài |
| `border.subtle` | `#E6DEC5` | Viền thẻ mảnh `1px` trên nền `#FAF6E9` | Không dùng viền xám lạnh `#CCCCCC` |
| `semantic.error` | `#C0392B` | Chấm đỏ đếm thông báo (`🔔 2`), thông báo lỗi, đáp án sai | Chỉ dùng cho trạng thái lỗi / cảnh báo quan trọng |

---

## 2. Typography & Hierarchy (Chuẩn dấu tiếng Việt)

> **Quy tắc sống còn cho tiếng Việt:** Font Serif bắt buộc khai báo `"Playfair Display", "Noto Serif", "Times New Roman", serif` — **TUYỆT ĐỐI KHÔNG** fallback sang `Georgia` để tránh lỗi tách dấu tiếng Việt (ví dụ: `"gôˊm"`).

| Cấp độ | Token (`typography.sizes.*`) | Font Family | Size / LineHeight | Weight | Ứng dụng |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display** | `display` | `Playfair Display` | `28px / 36px` | `700 Bold` | Tiêu đề Onboarding (*"Khám phá làng nghề Việt Nam"*) |
| **H1** | `h1` | `Playfair Display` | `24px / 32px` | `700 Bold` | Tên Làng nghề, Tên Nghệ nhân, *"Xin chào!"* |
| **H2** | `h2` | `Playfair Display` | `20px / 28px` | `600 SemiBold` | Tiêu đề section (*"Danh mục nổi bật"*, *"Hành trình làng nghề"*) |
| **H3** | `h3` | `Inter` | `17px / 24px` | `600 SemiBold` | Tên card làng nghề, câu hỏi Quiz, tên người dùng |
| **Body** | `body` | `Inter` | `15px / 22px` | `400 Regular` | Văn bản mô tả làng nghề, tiểu sử nghệ nhân, giải thích Quiz |
| **Button** | `button` | `Inter` | `15px / 20px` | `600 SemiBold` | Toàn bộ nút Pill chính/phụ |
| **Label** | `label` | `Inter` | `13px / 18px` | `500 Medium` | Chip lọc, tag danh hiệu, nhãn bước quy trình |
| **Caption** | `caption` | `Inter` | `12px / 16px` | `400 Regular` | Địa danh phụ, nguồn trích dẫn, nhãn tab bar |

---

## 3. Quy tắc sử dụng & phối hợp Decor Assets (`apps/mobile/assets/heritage/`)

Tất cả asset được quản lý tập trung tại `apps/mobile/src/constants/heritageAssets.ts`.

### 3.1. Phân công từng Asset
| Asset Key | File trong `assets/heritage/` | Màn hình sử dụng | Cách đặt & tỷ lệ |
| :--- | :--- | :--- | :--- |
| `topClouds` | `ai-top-clouds.jpg` | Onboarding, Home, Profile, Auth, Quiz, Danh sách | Mép trên cùng (`top: 0`), cao `88–110px`, hòa nền bằng `multiply` (Web) / `opacity: 0.85` (Native) |
| `bottomWave` | `ai-bottom-wave.jpg` | Onboarding, Quiz, Chi tiết nghệ nhân, Auth, Support | Mép dưới cùng (`bottom: 0`), cao `88–110px`, mây vàng bên trái + sóng núi ngọc bích bên phải |
| `onboardingPottery` | `ai-onboarding-pottery.jpg` | Onboarding (`app/index.tsx`) | Ảnh chính giữa màn hình, bo góc mềm hoặc fade mép vào `#FAF6E9` |
| `vietnamMap` | `ai-vietnam-map.jpg` | Bản đồ làng nghề (`app/(tabs)/map.tsx`) | Phủ khung bản đồ tương tác, đặt các ghim tọa độ theo `village.map_pos` (`x%`, `y%`) |

*(Khi bổ sung thêm các asset decor như `decor-jade-hills-gold`, `decor-ai-misty-mountains`, `decor-cloud-cluster`, `decor-village-gate`, chỉ cần đặt vào `assets/heritage/` và khai báo key mới trong `heritageAssets.ts`.)*

### 3.2. Nguyên tắc chống rối mắt (Anti-Clutter Layering Rules)
1. **Phân tầng `zIndex` chuẩn (`layout.zIndex`):**
   - `canvas (0)`: Nền kem `#FAF6E9`.
   - `decor (1)`: Lớp mây/núi trang trí — **luôn đặt `pointerEvents="none"`** để không chặn thao tác chạm.
   - `content (10)`: Nội dung cuộn chính (Card, Text, Form).
   - `floating (20)`: Header nổi, Map Preview Card, Bottom Tab Bar.
   - `modal (30)`: Modal đăng nhập, hộp thoại xác nhận.
2. **Giới hạn mật độ decor:** Mỗi màn hình chỉ dùng tối đa **1 decor trên + 1 decor dưới**. Không bao giờ đặt họa tiết nền phía sau đoạn văn bản dài.
3. **Vùng an toàn (Safe Area):** Giữ khoảng cách tối thiểu `16px–20px` từ mép màn hình (`layout.screenPadding = 16`). Với màn hình có `BottomHeritageWaves`, tăng `paddingBottom` vùng cuộn lên tối thiểu `104px` để nút CTA cuối trang không bị sóng núi che khuất.
4. **Xử lý ảnh chụp thật (Làng nghề & Nghệ nhân):**
   - Bo góc mềm `16px` (card) hoặc `20px` (hero banner).
   - Đổ bóng ấm màu xanh rừng `rgba(24, 63, 50, 0.07)` (`shadows.soft`), không dùng bóng đen thuần `#000000`.
   - Khi đặt chữ trắng hoặc nút vàng lên ảnh banner (như Hero *"Tinh hoa nghề Việt"*): bắt buộc có lớp scrim tối `rgba(24, 63, 50, 0.52)` để chữ đạt tương phản >= 4.5:1.

---

## 4. Iconography — Bộ Icon chuẩn Apex (`ApexIcon` — Outline & Filled)

Tất cả icon hệ thống dùng component `ApexIcon` (`apps/mobile/src/components/ui/ApexIcon.tsx`) với nét vẽ đồng nhất `strokeWidth = 1.9`, đầu nét bo tròn (`strokeLinecap="round"`), hỗ trợ `variant: 'outline' | 'filled'` và `tile?: boolean` (đặt trong ô vuông bo góc `#FFFDF5` đổ bóng mềm như UI Kit).

- **15 Icon hệ thống cốt lõi:**
  - Hàng 1: `home`, `mapPin`, `search`, `bell`, `heart`
  - Hàng 2: `bookOpen`, `trophy` *(mặc định `#D6B85A`)*, `playBadge`, `camera`, `user`
  - Hàng 3: `settings`, `calendar`, `helpCircle`, `share` *(hỗ trợ cả `filled` & `outline`)*, `star` *(mặc định `#D6B85A`)*
- **5 Icon danh mục nghề thủ công (`CraftCategorySvg`):** `Gốm`, `Mộc`, `Dệt`, `Tranh`, `Đá`.

---

## 5. Core Components & UI Patterns

Tất cả component chuẩn đặt tại `apps/mobile/src/components/ui/`:

1. **Buttons (`ApexButton` / `PrimaryButton` / `SecondaryButton` / `GoldPillButton`):**
   - **Button Chính:** Nền `#17634B`, chữ `#FFFDF5`, bo tròn `9999` (Pill), cao `48px`, đổ bóng mềm xanh ngọc.
   - **Button Phụ:** Nền `#FFFDF5`, viền `1.25px #D6B85A` (hoặc `#E6DEC5`), chữ `#183F32`, bo tròn `9999`.
   - **Gold Pill Button:** Nền `#D6B85A`, chữ `#183F32` SemiBold (dùng cho *"Khám phá ->"* trên banner tối hoặc *"Chỉ đường"*).
2. **Search Bar (`SearchBar`):** Cao `46px`, nền `#FFFDF5`, viền `1px #E6DEC5`, bo tròn `9999`, icon `search` bên trái, nút xóa nhanh khi có text.
3. **Location Chip (`LocationChip` — *"Thẻ 📍"*):** Pill nền `#FFFDF5`, viền `1px #D6B85A`, chữ `#183F32`, icon `mapPin` vàng `#D6B85A`.
4. **Category Icon Chips (`CategoryIconChip`):** Vòng tròn `54px` nền `#F6EBC9` / `#FFFDF5` viền mảnh + icon nét mảnh `#17634B` + nhãn bên dưới.
5. **Village Cards (`CraftVillageCard` & `VillageListItem`):**
   - **Grid Card (Trang chủ):** Nền `#FFFDF5`, viền `#E6DEC5`, bo `16px`, ảnh trên cao `112px`, tên đậm + địa danh kèm pin.
   - **Horizontal List Card (*"Hội An — Quảng Nam >"*):** Nền `#FFFDF5`, viền `#E6DEC5`, bo `16px`, thumbnail trái `72×56px` bo `12px`, tiêu đề `#183F32`, phụ đề `#5C6660`, mũi tên `>` `#17634B` bên phải.
6. **Heritage Pill Badge (`HeritagePillBadge` — *"⭐ Nghề truyền thống"*):** Pill nền `#F6EBC9`, icon sao `#D6B85A`, chữ `#183F32` SemiBold.
7. **Timeline (`HeritageTimeline` — *"Hành trình làng nghề"*):** Trục dọc `2px #17634B`, chấm tròn `#17634B` (mốc hiện tại nhấn `#D6B85A`), tiêu đề mốc in đậm + mô tả ngắn.
8. **Process Stepper (`CraftProcessStepper` — *"Quy trình chế tác"*):** Hàng ngang các thẻ ảnh vuông bo `12px` nối nhau bằng mũi tên `→` màu `#17634B`, nhãn bước căn giữa bên dưới.
9. **Quiz Option Card (`QuizOptionCard`) & Progress Bar (`HeritageProgressBar` — *"70%"*):**
   - Đáp án: Nền `#FFFDF5`, viền `#E6DEC5`, bo `14px`; khi chọn chuyển nền `#17634B`, chữ trắng `#FFFDF5`, icon check tròn trắng bên phải.
   - Progress Bar: Khung pill `#FFFDF5` viền mảnh, thanh chạy `#17634B`, nhãn `%` hoặc `Câu X/Y` màu `#17634B` đậm.
10. **Notification Bell Button (`NotificationBellButton` — *"🔔 2"*):** Nút tròn `42px` nền `#FFFDF5` đổ bóng mềm, icon `bell` `#183F32`, chấm đỏ `#C0392B` hiển thị số chưa đọc góc trên phải.
11. **Bottom Tab Bar:** 4 tab (`Trang chủ`, `Bản đồ`, `Khám phá`, `Cá nhân`), nền `#FFFDF5`, viền trên `#E6DEC5`, active `#17634B`, inactive `#5C6660`.
12. **4 Trạng thái UI bắt buộc (`StateOverlay`):** Mọi màn hình phải hỗ trợ đủ `Loaded`, `Loading` (skeleton màu `#F3EBD3`), `Empty` (icon + thông báo thân thiện + CTA quay lại/xóa lọc), `Error` (thông báo rõ + nút *"Thử lại"*).

---

## 6. Checklist Tạo Màn Hình Mới & Xử Lý Lỗi Thiết Kế

### 6.1. Checklist 6 bước khi tạo màn hình mới
- [ ] Bọc màn hình trong `HeritageScreen` (tự động set nền `#FAF6E9`, safe area và 4 trạng thái UI).
- [ ] Dùng `ApexHeader` đúng biến thể (`brand` cho Home, `page` cho màn con có nút Back + tiêu đề Playfair, `overlay` cho màn Hero tràn viền).
- [ ] Gắn tối đa 1 `TopCloudsOverlay` và/hoặc 1 `BottomHeritageWaves` (không chồng decor lên vùng đọc chữ).
- [ ] 100% màu sắc, cỡ chữ, bo góc, bóng đổ import từ `@apex/shared`.
- [ ] Dùng `ApexIcon` nhất quán (không pha trộn nhiều bộ icon lệch độ dày nét).
- [ ] Rà soát `craft-heritage-guardrails`: không có thành phần thương mại điện tử, có nguồn trích dẫn / ghi công rõ ràng.

### 6.2. Bảng xử lý lỗi UI thường gặp (Troubleshooting)
| Triệu chứng lỗi | Nguyên nhân phổ biến | Cách sửa chuẩn Apex |
| :--- | :--- | :--- |
| Giao diện bị "lạnh" hoặc lệch tone | Dùng `#FFFFFF` làm nền màn hình hoặc `#000000` làm bóng đổ | Đổi nền sang `colors.surface.cream` (`#FAF6E9`), card sang `colors.surface.white` (`#FFFDF5`), bóng sang `shadows.soft` |
| Chữ khó đọc trên họa tiết mây/núi | Đặt chữ trực tiếp lên decor hoặc thiếu padding đáy | Giữ decor ở `zIndex: 1`, thêm `paddingBottom >= 104` hoặc bọc nội dung trong card `#FFFDF5` có viền `#E6DEC5` |
| Lỗi tách dấu tiếng Việt (`gôˊm`) | Dùng font fallback `Georgia` trên Web/iOS | Dùng `SERIF_FONT` (`Playfair Display` + `Noto Serif`) |
| Màn hình rối mắt, thiếu khoảng thở | Chèn quá nhiều ảnh/decor sát nhau | Giữ `paddingHorizontal: 16`, khoảng cách giữa các section `20px–24px`, tối đa 2 decor/màn hình |
| Nút CTA trên ảnh banner bị chìm | Thiếu lớp scrim tối phủ dưới chữ/nút | Thêm overlay `colors.overlay.bannerScrim` trước khi render text & `GoldPillButton` |
