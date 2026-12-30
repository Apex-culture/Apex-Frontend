import { describe, expect, it } from 'vitest';
import {
  isItineraryExpired,
  resolveItineraryCompletionDate,
} from '../itineraryValidation';

describe('itinerary.service expiration validation', () => {
  const today = new Date(2026, 11, 29, 14, 30, 0); // 2026-12-29

  it('marks itinerary as expired when endDate is before today', () => {
    const expired = isItineraryExpired(
      {
        durationDays: 2,
        scheduleData: { startDate: '2026-12-26', endDate: '2026-12-28' },
      },
      today,
    );
    expect(expired).toBe(true);
  });

  it('keeps itinerary active when endDate is today', () => {
    const expired = isItineraryExpired(
      {
        durationDays: 2,
        scheduleData: { startDate: '2026-12-28', endDate: '2026-12-29' },
      },
      today,
    );
    expect(expired).toBe(false);
  });

  it('keeps itinerary active when endDate is in the future', () => {
    const expired = isItineraryExpired(
      {
        durationDays: 2,
        scheduleData: { startDate: '2026-12-30', endDate: '2026-12-31' },
      },
      today,
    );
    expect(expired).toBe(false);
  });

  it('derives completion date from startDate and durationDays when endDate is omitted', () => {
    const resolved = resolveItineraryCompletionDate({
      durationDays: 3,
      scheduleData: { startDate: '2026-12-25' },
    });
    expect(resolved?.getFullYear()).toBe(2026);
    expect(resolved?.getMonth()).toBe(11);
    expect(resolved?.getDate()).toBe(27);
    expect(
      isItineraryExpired(
        {
          durationDays: 3,
          scheduleData: { startDate: '2026-12-25' },
        },
        today,
      ),
    ).toBe(true);
  });

  it('uses last day date in scheduleData.days when endDate is omitted', () => {
    const expired = isItineraryExpired(
      {
        durationDays: 2,
        scheduleData: {
          days: [{ date: '2026-12-27' }, { date: '2026-12-28' }],
        },
      },
      today,
    );
    expect(expired).toBe(true);
  });

  it('does not mark itinerary expired when no completion date exists', () => {
    const expired = isItineraryExpired(
      {
        durationDays: 2,
        scheduleData: {},
      },
      today,
    );
    expect(expired).toBe(false);
  });
});
