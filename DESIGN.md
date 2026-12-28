# DESIGN.md — Apex (Vietnamese Craft Villages) Design System & AI Agent Guidelines

> **Brand:** Apex – Vietnamese Craft Villages (*Trải nghiệm văn hóa Việt*)  
> **Tagline:** *Connecting the past, sharing traditional values*  
> **Visual Concept:** **Imperial Jade & Gold** combined with **Editorial Cultural Storytelling** (Dó paper, watercolor landscape, rustic yet modern and welcoming for young adults aged 18–30).

This document is the **Single Source of Truth** for UI design when engineers or AI Agents create new screens, edit UI, or add features in `Apex-Frontend` (`apps/mobile` and `apps/web-admin`).

---

## 0. Non-Commercial Positioning & Digital Ethics (REQUIRED)

- Artisans are **Keepers and Storytellers of Cultural Heritage**, NOT sellers.
- **Strictly forbidden** across the entire MVP UI: shopping cart (`cart`), *"Buy Now"* buttons, retail price tables, promo codes, and payment gateways.
- Every artisan profile and craft process story **must** clearly show `attribution_name`, the origin village, and the consent badge (`consent_verified = true`).
- Young explorers (18–30) must be able to browse Home, Map, Village Detail, Artisan Profile, Library/Glossary, and try Quizzes **without mandatory login**.

---

## 1. Color System & Color Ratio (60 – 30 – 10 Rule)

All colors must be imported from `@apex/shared` (`packages/shared/src/theme/colors.ts`). **Do not hardcode colors.**

### 1.1. Standard Screen Color Ratio
- **60% — Warm Dó Paper Background (Canvas & Surface):** soft, heritage feel that avoids harsh glare.
- **30% — Imperial Jade & Forest Green (Brand & Typography):** guides visual focus, primary CTAs, and high-contrast text.
- **10% — Antique Gold & Terracotta (Heritage Accents):** badges, cloud/mountain outlines, title tags, and craft highlights.

### 1.2. Detailed Color Palette & Usage Rules

| Token (`colors.*`) | HEX | Standard Role | Forbidden / Notes |
| :--- | :--- | :--- | :--- |
| `brand.jadeGreen` | `#17634B` | Primary CTA button, active tab, main map pin, accent icon, progress bar, correct Quiz answer | Do not use as a full-screen background for long pages |
| `brand.deepGreen` | `#183F32` | Serif headings (`Playfair Display`), bold accent text, pressed/hover states, logo wordmark | Ensure WCAG contrast >= 4.5:1 on cream background |
| `surface.cream` | `#FAF6E9` | **Main canvas background** of the entire app | **FORBIDDEN** to use pure white `#FFFFFF` as canvas |
| `surface.white` | `#FFFDF5` | Elevated cards, search input, Quiz options, Bottom Tab Bar, secondary buttons | Always pair with `border.subtle` `#E6DEC5` or soft shadow |
| `surface.parchment` | `#F3EBD3` | Quote blocks, Quiz explanation box, skeleton loading | Used for soft layering without heavy borders |
| `brand.gold` | `#D6B85A` | Cloud/mountain outlines, badges, Quiz trophy, star/pin icons, gold CTA on dark photos | Do not place white text on this gold background (use `#183F32`) |
| `brand.goldSoft` | `#F6EBC9` | Pill tag background (*"Nghệ nhân ưu tú"*, *"Nghề truyền thống"*, *"Chỉ đường"*, *"40+ năm kinh nghiệm"*) | Always pair with `#183F32` text |
| `brand.brown` | `#A96F4C` | Warm craft accent (pottery/wood/terracotta), secondary tags, mild warnings | Use sparingly (< 5% of screen area) |
| `text.primary` | `#1F2937` | Long-form body text (bios, village history, glossary definitions) | High contrast for teachers presenting in class |
| `text.secondary` | `#5C6660` | Subtitles, locations, captions, search placeholders | Do not use for long primary content |
| `border.subtle` | `#E6DEC5` | Thin `1px` card border on `#FAF6E9` background | Do not use cold gray borders like `#CCCCCC` |
| `semantic.error` | `#C0392B` | Notification badge (`🔔 2`), error alerts, wrong Quiz answer | Use only for errors or critical alerts |

---

## 2. Typography & Hierarchy — Social-App Standard (Facebook / Instagram Scale)

> **Cross-platform Social-App Font Stack:**
> - **UI & Reading Sans-Serif (`SANS_FONT`):** `Inter` (Web) / native `System` SF Pro (iOS) / `Roboto` (Android) — crisp, familiar legibility matching Facebook & Instagram mobile apps.
> - **Heritage Display Serif (`SERIF_FONT`):** `"Playfair Display", "Noto Serif", "Times New Roman", serif` — used selectively for Brand Wordmark, Hero titles, and Screen/Section headings. **NEVER** fall back to `Georgia`, to avoid broken Vietnamese diacritics (e.g., `"gôˊm"`).
> - **Minimum Legibility Rule:** Readable body text must be **15–16px** (line-height `1.45×–1.5×`). Metadata, timestamps, and locations must be **>= 13px**. Reserve **12px** strictly for compact badges/pills (`micro`); avoid `< 12px` for any readable copy.

| Level | Token (`typography.sizes.*`) | Font Family | Size / LineHeight | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display** | `display` | `Playfair Display` | `30px / 38px` | `700 Bold` | Onboarding display, Hero Banner headline (*"Tinh hoa nghề Việt"*) |
| **H1** | `h1` | `Playfair Display` | `26px / 34px` | `700 Bold` | Screen titles (*"Bản đồ làng nghề"*, Village Name, Artisan Name) |
| **H2** | `h2` | `Playfair Display` | `21px / 28px` | `700 Bold` | Section headers (*"Danh mục nổi bật"*, *"Làng nghề tiêu biểu"*) |
| **H3** | `h3` | `Inter / System` | `17px / 23px` | `700 Bold` | Village card title, Social feed post title, author name |
| **Body** | `body` | `Inter / System` | `16px / 24px` | `400 Regular` | Main reading body, social post content, village overview, quiz options |
| **Body Small** | `bodySm` | `Inter / System` | `15px / 21px` | `400 Regular` | Secondary descriptions, comments, search input placeholder |
| **Button** | `button` | `Inter / System` | `15–16px / 20px` | `600 SemiBold` | All primary (`16px`) and secondary (`15px`) pill buttons |
| **Label** | `label` | `Inter / System` | `14px / 19px` | `600 SemiBold` | Filter chips, category labels, social action labels, location chips |
| **Caption** | `caption` | `Inter / System` | `13px / 18px` | `500 Medium` | Locations, timestamps, post stats, citation sources |
| **Micro** | `micro` | `Inter / System` | `12px / 16px` | `600 SemiBold` | Category badges, pin labels, notification counts only |

---

## 3. Decor Assets Usage & Layering (`apps/mobile/assets/heritage/`)

All assets are managed in `apps/mobile/src/constants/heritageAssets.ts`.

### 3.1. Asset Assignment
| Asset Key | File in `assets/heritage/` | Used On Screens | Placement & Sizing |
| :--- | :--- | :--- | :--- |
| `topClouds` | `ai-top-clouds.jpg` | Onboarding, Home, Profile, Auth, Quiz, Lists | Top edge (`top: 0`), height `88–110px`, blend with `multiply` (Web) / `opacity: 0.85` (Native) |
| `bottomWave` | `ai-bottom-wave.jpg` | Onboarding, Quiz, Artisan Detail, Auth, Support | Bottom edge (`bottom: 0`), height `88–110px`, gold clouds on left + jade mountain waves on right |
| `onboardingPottery` | `ai-onboarding-pottery.jpg` | Onboarding (`app/index.tsx`) | Center hero image, soft rounded corners or faded edge into `#FAF6E9` |
| `vietnamMap` | `ai-vietnam-map.jpg` | Craft Map (`app/(tabs)/map.tsx`) | Interactive whole-Vietnam watercolor map canvas |
| `REGION_MAP_ASSETS` | `maps/map-region-*.jpg` | Craft Map (`app/(tabs)/map.tsx`) | Regional watercolor maps (`Miền Bắc`, `Miền Trung`, `Miền Nam`) |
| `PROVINCE_MAP_ASSETS` | `maps/map-province-*.jpg` | Craft Map (`app/(tabs)/map.tsx`) | Detailed province watercolor maps (`Hà Nội`, `Bắc Ninh`, `Đà Nẵng`, `Quảng Nam`, `Đồng Tháp`) |
| `CATEGORY_ASSETS` | `items/item-*.jpg` | Home (`app/(tabs)/index.tsx`) | Illustrated craft category cards (`Gốm`, `Mộc`, `Dệt`, `Tranh`, `Đá`) |

*(When adding new decor assets like `decor-jade-hills-gold`, `decor-ai-misty-mountains`, `decor-cloud-cluster`, or `decor-village-gate`, place them in `assets/heritage/` and register a new key in `heritageAssets.ts`.)*

### 3.2. Anti-Clutter Layering Rules
1. **Standard `zIndex` layers (`layout.zIndex`):**
   - `canvas (0)`: Cream background `#FAF6E9`.
   - `decor (1)`: Cloud/mountain decor — **always set `pointerEvents="none"`** so it never blocks touch events.
   - `content (10)`: Main scrollable content (Cards, Text, Forms).
   - `floating (20)`: Floating headers, Map Preview Card, Bottom Tab Bar.
   - `modal (30)`: Sign-in modal, confirmation dialogs.
2. **Decor density limit:** Each screen may use at most **1 top decor + 1 bottom decor**. Never place background illustrations behind long paragraphs.
3. **Safe Area:** Keep at least `16px–20px` padding from screen edges (`layout.screenPadding = 16`). On screens with `BottomHeritageWaves`, set scroll `paddingBottom` to at least `104px` so bottom CTA buttons are never covered.
4. **Real Photos (Villages & Artisans):**
   - Rounded corners `16px` (cards) or `20px` (hero banners).
   - Warm forest shadow `rgba(24, 63, 50, 0.07)` (`shadows.soft`); never use pure black `#000000` shadows.
   - When placing white text or gold buttons over banner photos (e.g. Hero *"Tinh hoa nghề Việt"*): always add a dark scrim `rgba(24, 63, 50, 0.52)` for >= 4.5:1 text contrast.

---

## 4. Iconography — Standard Apex Icons (`ApexIcon` — Outline & Filled)

All system icons use `ApexIcon` (`apps/mobile/src/components/ui/ApexIcon.tsx`) with uniform `strokeWidth = 1.9`, `strokeLinecap="round"`, `variant: 'outline' | 'filled'`, and `tile?: boolean` (inside a `#FFFDF5` rounded square with soft shadow).

- **15 Core System Icons:**
  - Row 1: `home`, `mapPin`, `search`, `bell`, `heart`
  - Row 2: `bookOpen`, `trophy` *(default `#D6B85A`)*, `playBadge`, `camera`, `user`
  - Row 3: `settings`, `calendar`, `helpCircle`, `share` *(supports both `filled` & `outline`)*, `star` *(default `#D6B85A`)*
- **5 Craft Category Icons (`CraftCategorySvg`):** `Gốm`, `Mộc`, `Dệt`, `Tranh`, `Đá`.

---

## 5. Core Components & UI Patterns

All standard components live in `apps/mobile/src/components/ui/`:

1. **Buttons (`PrimaryButton` / `SecondaryButton` / `GoldPillButton`):**
   - **Primary Button:** `#17634B` background, `#FFFDF5` text, `9999` pill radius, `48px` height, soft jade shadow.
   - **Secondary Button:** `#FFFDF5` background, `1.25px #D6B85A` (or `#E6DEC5`) border, `#183F32` text, `9999` pill radius.
   - **Gold Pill Button:** `#D6B85A` background, `#183F32` SemiBold text (used for *"Khám phá ->"* on dark banners or *"Chỉ đường"*).
2. **Search Bar (`SearchBar`):** `46px` height, `#FFFDF5` background, `1px #E6DEC5` border, `9999` pill radius, left `search` icon, quick-clear button when non-empty.
3. **Location Chip (`LocationChip`):** `#FFFDF5` pill, `1px #D6B85A` border, `#183F32` text, gold `mapPin` `#D6B85A`.
4. **Category Icon Chips (`CategoryIconChip`):** `54px` circle (`#F6EBC9` / `#FFFDF5`) with thin border + `#17634B` outline icon + label below.
5. **Village Cards (`CraftVillageCard` & `VillageListItem`):**
   - **Grid Card (Home):** `#FFFDF5` background, `#E6DEC5` border, `16px` radius, `112px` top image, bold title + location with pin.
   - **Horizontal List Card (*"Hội An — Quảng Nam >"*):** `#FFFDF5` background, `#E6DEC5` border, `16px` radius, left thumbnail `72×56px` (`12px` radius), `#183F32` title, `#5C6660` subtitle, right `>` arrow `#17634B`.
6. **Heritage Pill Badge (`HeritagePillBadge`):** `#F6EBC9` pill, `#D6B85A` star icon, `#183F32` SemiBold text.
7. **Timeline (`HeritageTimeline`):** `2px #17634B` vertical line, `#17634B` dots (current milestone highlighted `#D6B85A`), bold milestone title + short description.
8. **Process Stepper (`CraftProcessStepper`):** Horizontal row of `12px`-rounded square photo cards connected by `#17634B` `→` arrows, centered step label below.
9. **Quiz Option Card (`QuizOptionCard`) & Progress Bar (`HeritageProgressBar`):**
   - Option: `#FFFDF5` background, `#E6DEC5` border, `14px` radius; when selected, turns `#17634B` with `#FFFDF5` text and white check icon on the right.
   - Progress Bar: `#FFFDF5` pill container with thin border, `#17634B` fill bar, bold `#17634B` `%` or `Câu X/Y` label.
10. **Notification Bell Button (`NotificationBellButton`):** `42px` round `#FFFDF5` button with soft shadow, `#183F32` `bell` icon, `#C0392B` unread dot badge at top-right.
11. **Bottom Tab Bar:** 5 floating capsule tabs (`Trang chủ`, `Bản đồ`, `Bảng tin`, `Khám phá`, `Cá nhân`), `#FFFDF5` translucent capsule, `#E6DEC5` border, `#17634B` active pill.
12. **Social Map Card (`app/(tabs)/map.tsx`):** Circular photo-bubble markers (`44×44px`) with live community post count badge + 2-tier floating preview card (top: thumbnail, title, category pill, location, social proof stack; bottom: full-width single-line 4-action bar `Save`, `Feed`, `Đường đi`, `Chi tiết →` — never wrap CTA buttons onto 2 lines).
13. **4 Required UI States (`StateContainer`):** Every screen must support `Loaded`, `Loading` (`#F3EBD3` skeleton), `Empty` (friendly icon + message + back/clear filter CTA), and `Error` (clear message + *"Thử lại"* button).

---

## 6. New Screen Checklist & UI Troubleshooting

### 6.1. 6-Step New Screen Checklist
- [ ] Wrap screen in `HeritageScreen` (handles `#FAF6E9` background, safe area, and 4 UI states).
- [ ] Use `ApexHeader` with the right variant (brand for Home, page with Back + Playfair title for sub-pages, overlay for edge-to-edge Hero).
- [ ] Attach at most 1 `TopCloudsOverlay` and/or 1 `BottomHeritageWaves` (never overlap reading text).
- [ ] Import 100% of colors, font sizes, radii, and shadows from `@apex/shared`.
- [ ] Use `ApexIcon` consistently (do not mix icon sets with mismatched stroke weights).
- [ ] Check non-commercial rules: no e-commerce elements, and clear attribution / citations.

### 6.2. Common UI Troubleshooting
| Symptom | Common Cause | Standard Apex Fix |
| :--- | :--- | :--- |
| UI looks "cold" or off-tone | Using `#FFFFFF` as screen background or `#000000` shadows | Switch background to `colors.surface.cream` (`#FAF6E9`), cards to `colors.surface.white` (`#FFFDF5`), shadows to `shadows.soft` |
| Text hard to read over clouds/waves | Text placed directly on decor or missing bottom padding | Keep decor at `zIndex: 1`, add `paddingBottom >= 104`, or wrap content in a `#FFFDF5` card with `#E6DEC5` border |
| Broken Vietnamese diacritics (`gôˊm`) | Falling back to `Georgia` on Web/iOS | Use `SERIF_FONT` (`Playfair Display` + `Noto Serif`) |
| Screen looks cluttered | Too many images/decors placed too close | Keep `paddingHorizontal: 16`, section gap `20px–24px`, max 2 decors per screen |
| CTA button lost on banner photo | Missing dark scrim behind text/button | Add `colors.overlay.bannerScrim` overlay before rendering text & `GoldPillButton` |

---

## 7. Micro-Interaction & Motion System (`ApexAnimations`)

All standard mobile micro-interactions live in `apps/mobile/src/components/ui/ApexAnimations.tsx` (re-exported via `@/components/ui`) and `Buttons.tsx`. They are built with cross-platform React Native `Animated` + `StyleSheet` and tuned to **Imperial Jade (`#17634B`) · Antique Gold (`#D6B85A`) · Warm Dó Paper (`#FAF6E9`)**.

### 7.1. Standard Animated Components Catalog

| Component | Effect & Behavior | Standard Screen Placement |
| :--- | :--- | :--- |
| `PrimaryButton` / `GoldPillButton` | 3D tactile bottom lip (`borderBottomWidth: 4`) + spring press feedback | Global primary & gold CTAs |
| `AnimatedLikePill` | Heart pop spring + vertical sliding counter (`68 → 69`) | Social Feed (`SocialFeedSection`) & Post Detail |
| `ApexAiGlowButton` | Pulsing gold-jade aura + sparkle icon for AI flows | AI Itinerary & discovery CTAs |
| `BackToTopPill` | Floating jade circle that smoothly expands to `"Lên đầu trang"` pill | Feed (`feed.tsx`), Home, long lists |
| `HeritageThemeSwitch` | Animated Day/Night scenic or Cosmic jade orb toggle (`variant="scenic" \| "cosmic"`) | Dark Mode toggle in Settings (`settings.tsx`) |
| `OverlapStatCard` | Top gold/jade accent strip slides smoothly behind stat card on press/hover | Profile (`profile.tsx`) & Achievements |
| `HeritageWheelLoader` | Rotating terracotta & antique-gold craft wheel loader | Initial loading / AI generation states |
| `HeritageShimmerBlock` | Warm Dó-paper (`#F3EBD3`) pulsing skeleton block | Feed & Village card loading skeletons |
| `BookmarkPopButton` | Bookmark bounce + expanding gold sparkle ring | Craft Map Social Card (`map.tsx`), Village Detail |
| `PulsePinRing` | Radar ripple ring around the active Social Photo-Pin | Craft Map (`map.tsx`) active marker |
| `HeritageFlipCard` | Interactive 180° 3D Y-axis flip card for trivia & heritage badges | Learning Packs & Achievements |
| `HeritageToastBanner` | Slide-down deep-green toast pill with gold checkmark | Save village, post created, copy link |
| `SocialSpeedDialFab` | Floating `+` button rotating 45° to reveal 3 quick social shortcuts | Community Feed (`feed.tsx`) |
| `NeobrutalistButton` | Crisp `#183F32` 2px border + 4px hard offset shadow snapping on press | Featured editorial CTAs & highlights |
| `Tilt3DButton` | Gold-bordered interactive highlight button with hover/press lift | Web / Tablet featured cards |
| `HeritageRangeSlider` | Recessed parchment groove + gold metallic knob slider (`km` / `VNĐ`) | Distance / budget filters |

### 7.2. Auth Form Input Focus Rule (No Browser Orange Outline)
- Always suppress the default browser focus outline globally in `apps/mobile/app/+html.tsx` (`input:focus, textarea:focus, select:focus { outline: none !important; }`).
- Auth inputs (`login.tsx`, `register.tsx`, `forgot-password.tsx`) use **Jade Glow Ring**: idle `#F8F4E8` with `1.5px` `#E6DEC5` border (`borderRadius: 16`, `height: 50`), transitioning on focus to `#FFFFFF` fill, `#17634B` border, soft jade halo (`rgba(23, 99, 75, 0.13)`), and jade left icon.

### 7.3. Open-Source Animation Credits (MIT License)
Micro-interactions in `ApexAnimations.tsx` and `Buttons.tsx` incorporate designs adapted from [Uiverse.io](https://uiverse.io) under the MIT License: `Galahhad`, `carlosepcc`, `vinodjangid07`, `3HugaDa3`, `satyamchaudharydev`, `Priyanshu02020`, `Nawsome`, `Spacious74`, `vaibhavchandranv`, `MuhammadHasann`, and `Stavros2410`.
