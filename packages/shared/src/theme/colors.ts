/**
 * Apex — Trải nghiệm văn hóa Việt
 * Bảng màu trích xuất chính xác từ UI Kit (Concept 01 - Imperial Jade & Gold)
 * Quy tắc 60-30-10: 60% Parchment Cream (#FAF6E9), 30% Jade/Forest (#17634B/#183F32), 10% Gold/Terracotta (#D6B85A/#A96F4C)
 */
export const colors = {
  brand: {
    jadeGreen: '#17634B',      // Primary CTA, active tab, map pins, quiz correct, progress bar
    jadePressed: '#124F3C',    // Pressed / hover state for Deep Jade buttons
    deepGreen: '#183F32',      // Serif titles, logo wordmark, botanical wave
    gold: '#D6B85A',           // Gold pills, badges, trophy, cloud outlines
    goldPressed: '#C5A548',    // Pressed / hover state for Gold buttons
    goldSoft: '#F6EBC9',       // Soft gold tag fill ("Nghệ nhân ưu tú", "Nghề truyền thống", "Chỉ đường")
    brown: '#A96F4C',          // Warm terracotta / wooden craft accent
  },
  surface: {
    cream: '#FAF6E9',          // Main Dó paper canvas background (60%)
    parchment: '#F3EBD3',      // Tinted quote / explanation / banner / skeleton surface
    white: '#FFFDF5',          // Elevated card, search input, quiz option, bottom bar
    jadeTint: '#E6F1EC',       // Soft jade highlight tint
  },
  text: {
    primary: '#1F2937',        // High-contrast body text (WCAG >= 4.5:1)
    heading: '#183F32',        // Deep Green headings
    secondary: '#5C6660',      // Muted sage subtitles & captions
    onPrimary: '#FFFDF5',      // Text on Jade Green buttons
    onGold: '#183F32',         // Text on Gold pill buttons
  },
  border: {
    subtle: '#E6DEC5',         // Hairline parchment card border
    gold: '#D6B85A',           // Accent gold border (1.25px - 1.5px)
    jade: '#17634B',           // Active/selected border
  },
  overlay: {
    bannerScrim: 'rgba(24, 63, 50, 0.54)',     // Dark jade scrim over hero banners
    bannerScrimStrong: 'rgba(24, 63, 50, 0.72)',
    modalBackdrop: 'rgba(24, 63, 50, 0.42)',
    floatingControl: 'rgba(255, 253, 245, 0.92)',
  },
  semantic: {
    success: '#17634B',
    successBg: '#E6F1EC',
    warning: '#C2820A',
    warningBg: '#FDF3DC',
    error: '#C0392B',
    errorBg: '#FCEAEA',
    info: '#245A73',
    infoBg: '#E7F2F7',
  },
} as const;

export type ApexColors = typeof colors;
