/**
 * Apex — Trải nghiệm văn hóa Việt
 * Bảng màu trích xuất chính xác từ UI Kit (Concept 01 - Imperial Jade & Gold)
 */
export const colors = {
  brand: {
    jadeGreen: '#17634B',      // Primary CTA, active tab, map pins, quiz correct
    deepGreen: '#183F32',      // Serif titles, logo wordmark, botanical wave
    gold: '#D6B85A',           // Gold pills, badges, trophy, cloud outlines
    goldSoft: '#F6EBC9',       // Soft gold tag fill ("Nghệ nhân ưu tú", "Chỉ đường")
    brown: '#A96F4C',          // Warm terracotta / wooden craft accent
  },
  surface: {
    cream: '#FAF6E9',          // Main Dó paper canvas background
    parchment: '#F3EBD3',      // Tinted quote / explanation / banner surface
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
    gold: '#D6B85A',           // Accent gold border (1.5px)
    jade: '#17634B',           // Active/selected border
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
