import type { Artisan, Village } from '@apex/shared';

/**
 * Làm sạch HTML tags, ký tự markdown và ký tự đặc biệt để bộ đọc TTS phát âm tự nhiên.
 */
export function cleanSpeechText(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, ' ') // HTML tags
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // Markdown images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // Markdown links -> keep label
    .replace(/[`*_~>#]/g, ' ') // Markdown formatting chars
    .replace(/[•·|]/g, ', ')
    .replace(/\s*\n+\s*/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\.{2,}/g, '.')
    .trim();
}

/**
 * Tổng hợp kịch bản thuyết minh tiếng Việt tự nhiên từ dữ liệu chi tiết làng nghề.
 */
export function buildVillageAudioScript(
  village: Village,
  artisans: Artisan[] = []
): string {
  const parts: string[] = [];

  const name = cleanSpeechText(village.name);
  const district = cleanSpeechText(village.district);
  const province = cleanSpeechText(village.province);
  const region = cleanSpeechText(village.region);

  parts.push(
    `Chào mừng bạn đến với ${name}, tọa lạc tại ${district}, ${province}, thuộc ${region}.`
  );

  const category = cleanSpeechText(village.category);
  const age = cleanSpeechText(village.heritage_age);
  if (category || age) {
    parts.push(
      `Đây là làng nghề ${category ? `thủ công truyền thống về ${category}` : 'truyền thống'}${
        age ? ` với bề dày lịch sử ${age}` : ''
      }.`
    );
  }

  const overview = cleanSpeechText(village.overview || village.short_description);
  if (overview) {
    parts.push(overview);
  }

  const meaning = cleanSpeechText(village.cultural_meaning);
  if (meaning) {
    parts.push(`Về giá trị văn hóa: ${meaning}`);
  }

  if (Array.isArray(village.craft_steps) && village.craft_steps.length > 0) {
    const sortedSteps = [...village.craft_steps].sort(
      (a, b) => a.step_order - b.step_order
    );
    const stepNames = sortedSteps
      .map((s) => cleanSpeechText(s.title || s.short_label))
      .filter(Boolean);
    if (stepNames.length > 0) {
      parts.push(
        `Quy trình chế tác gồm ${stepNames.length} công đoạn tiêu biểu: ${stepNames.join(', ')}.`
      );
    }
  }

  if (artisans.length > 0) {
    const featured = artisans
      .slice(0, 2)
      .map((a) => {
        const artisanName = cleanSpeechText(a.attribution_name);
        const title = cleanSpeechText(a.honorific_title);
        return `${title ? `${title} ` : ''}${artisanName}${
          a.years_of_craft ? ` với ${a.years_of_craft} năm gắn bó` : ''
        }`;
      })
      .filter(Boolean);
    if (featured.length > 0) {
      parts.push(`Nghệ nhân tiêu biểu giữ lửa cho làng nghề gồm: ${featured.join('; ')}.`);
    }
  }

  parts.push(
    'Mời bạn tiếp tục khám phá từng công đoạn chế tác và thử sức với bài trắc nghiệm di sản.'
  );

  return parts.join(' ').replace(/\s{2,}/g, ' ').trim();
}
