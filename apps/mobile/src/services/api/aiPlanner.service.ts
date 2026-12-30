import { requestData } from '../http/httpClient';

export const AI_PROMPT_MAX_LENGTH = 500;

export interface AiItinerarySlotDto {
  period: 'morning' | 'noon' | 'afternoon';
  label: string;
  timeRange: string;
  activity: string;
  villageSlug?: string;
}

export interface AiVillageRefDto {
  id: string;
  slug: string;
  name: string;
  province: string;
  region: 'NORTH' | 'CENTRAL' | 'SOUTH';
  address: string;
  openingHours?: string | null;
  visitDurationMinutes?: number | null;
  estimatedCost?: string | number | null;
}

export interface AiChatResponseDto {
  reply: string;
  mode: 'gemini' | 'mock';
  matched: boolean;
  itinerary: AiItinerarySlotDto[];
  villages: AiVillageRefDto[];
  suggestedVillages: AiVillageRefDto[];
  preferences: {
    region: 'NORTH' | 'CENTRAL' | 'SOUTH' | null;
    durationLabel: string;
    budgetText: string | null;
  };
}

export interface SendAiChatPayload {
  content: string;
  villageId?: string;
  sessionId?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export const AI_QUICK_PROMPTS = [
  'Lên lịch trình 1 ngày tham quan Làng chiếu Định Yên',
  'Gợi ý 2 làng nghề ở miền Trung cho dịp cuối tuần',
  'Lên lịch trình nửa ngày Làng gốm Bát Tràng ngân sách 300k',
] as const;

export const AiPlannerService = {
  chat(payload: SendAiChatPayload): Promise<AiChatResponseDto> {
    return requestData<AiChatResponseDto>({
      url: '/ai-trip-planner/chat',
      method: 'POST',
      data: payload,
    });
  },
};
