export interface SavedItineraryDto {
  id: string;
  userId: string;
  sessionId?: string | null;
  title: string;
  description?: string | null;
  region?: 'NORTH' | 'CENTRAL' | 'SOUTH' | null;
  durationDays?: number | null;
  estimatedBudget?: string | number | null;
  scheduleData?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface NormalizedScheduleDay {
  dayLabel: string;
  date?: string;
  activities: string[];
}

function parseLocalDate(raw: unknown): Date | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]) - 1;
    const day = Number(ymdMatch[3]);
    const parsed = new Date(year, month, day);
    if (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month &&
      parsed.getDate() === day
    ) {
      return parsed;
    }
  }

  const fallback = new Date(trimmed);
  if (Number.isNaN(fallback.getTime())) return null;
  return new Date(
    fallback.getFullYear(),
    fallback.getMonth(),
    fallback.getDate(),
  );
}

export function resolveItineraryCompletionDate(
  itinerary: Pick<SavedItineraryDto, 'scheduleData' | 'durationDays'>,
): Date | null {
  const data = itinerary.scheduleData;
  if (!data || typeof data !== 'object') return null;

  const explicitEnd =
    parseLocalDate(data.endDate) ??
    parseLocalDate(data.completionDate) ??
    parseLocalDate(data.completedAt) ??
    parseLocalDate(data.toDate);
  if (explicitEnd) return explicitEnd;

  if (Array.isArray(data.days) && data.days.length > 0) {
    const lastDay = data.days[data.days.length - 1];
    if (lastDay && typeof lastDay === 'object') {
      const lastDate = parseLocalDate(
        (lastDay as Record<string, unknown>).date,
      );
      if (lastDate) return lastDate;
    }
  }

  const startDate = parseLocalDate(data.startDate);
  if (startDate) {
    const days =
      typeof itinerary.durationDays === 'number' && itinerary.durationDays > 0
        ? itinerary.durationDays
        : 1;
    return new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + days - 1,
    );
  }

  return null;
}

export function isItineraryExpired(
  itinerary: Pick<SavedItineraryDto, 'scheduleData' | 'durationDays'>,
  referenceDate: Date = new Date(),
): boolean {
  const completionDate = resolveItineraryCompletionDate(itinerary);
  if (!completionDate) return false;

  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );

  return completionDate.getTime() < todayStart.getTime();
}

export function formatItineraryDate(date: Date | null): string {
  if (!date) return 'Chưa xác định';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatItineraryRegion(
  region?: SavedItineraryDto['region'],
): string {
  if (region === 'NORTH') return 'Miền Bắc';
  if (region === 'CENTRAL') return 'Miền Trung';
  if (region === 'SOUTH') return 'Miền Nam';
  return 'Việt Nam';
}

export function formatItineraryBudget(
  budget?: string | number | null,
): string | null {
  if (budget === null || budget === undefined || budget === '') return null;
  const num = Number(budget);
  if (!Number.isFinite(num) || num <= 0) return null;
  return `~${num.toLocaleString('vi-VN')}đ`;
}

export function extractScheduleDays(
  scheduleData: unknown,
): NormalizedScheduleDay[] {
  if (!scheduleData || typeof scheduleData !== 'object') return [];
  const record = scheduleData as Record<string, unknown>;
  if (!Array.isArray(record.days)) return [];

  return record.days.map((item, index) => {
    if (!item || typeof item !== 'object') {
      return {
        dayLabel: `Ngày ${index + 1}`,
        activities: [String(item ?? '')].filter(Boolean),
      };
    }
    const dayObj = item as Record<string, unknown>;
    const rawTitle =
      typeof dayObj.title === 'string' && dayObj.title.trim()
        ? dayObj.title.trim()
        : `Ngày ${index + 1}`;
    const dateStr =
      typeof dayObj.date === 'string' ? dayObj.date.trim() : undefined;

    const rawActivities = Array.isArray(dayObj.activities)
      ? dayObj.activities
      : Array.isArray(dayObj.items)
        ? dayObj.items
        : [];

    const activities = rawActivities
      .map((act) => {
        if (typeof act === 'string') return act.trim();
        if (act && typeof act === 'object') {
          const a = act as Record<string, unknown>;
          const time = typeof a.time === 'string' ? `${a.time.trim()} · ` : '';
          const name =
            (typeof a.title === 'string' && a.title) ||
            (typeof a.activity === 'string' && a.activity) ||
            (typeof a.name === 'string' && a.name) ||
            '';
          return `${time}${name}`.trim();
        }
        return '';
      })
      .filter(Boolean);

    return {
      dayLabel: rawTitle,
      date: dateStr,
      activities,
    };
  });
}
