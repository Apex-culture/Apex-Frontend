import { requestData } from '../http/httpClient';

export const AI_PROMPT_MAX_LENGTH = 1200;

export interface AiItinerarySlotDto {
  day?: number;
  slotType?: 'travel' | 'checkin' | 'visit' | 'dining' | 'custom';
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
  latitude?: number | null;
  longitude?: number | null;
  openingHours?: string | null;
  visitDurationMinutes?: number | null;
  estimatedCost?: string | number | null;
}

export interface AiRouteStopDto {
  order: number;
  name: string;
  province: string;
  villageSlug: string;
  distanceFromPrevKm: number | null;
}

export interface TripIntakePayload {
  departureLocation?: string;
  departureLat?: number;
  departureLng?: number;
  destinationProvinces?: string[];
  durationDays?: number;
  startTime?: string;
  endTime?: string;
  participantsCount?: number;
  budget?: string;
  transportMode?: string;
  intercityTransport?: string;
  localTransport?: string;
  budgetStrategy?: 'shorten_days' | 'budget_optimize' | 'show_deficit';
  diningPreference?: string;
  restPreference?: string;
  activityInterests?: string[];
  desiredVillageIds?: string[];
  desiredPlaces?: string[];
}

export interface BudgetWarningDto {
  isInsufficient: boolean;
  estimatedMinVnd: number;
  userBudgetVnd: number | null;
  deficitVnd: number;
  suggestedDays: number;
  message: string;
  costSavingTips?: string[];
}

export interface AiChatResponseDto {
  reply: string;
  mode: 'gemini' | 'mock';
  matched: boolean;
  itinerary: AiItinerarySlotDto[];
  villages: AiVillageRefDto[];
  suggestedVillages: AiVillageRefDto[];
  routeOrder?: AiRouteStopDto[];
  routeSummary?: string;
  budgetWarning?: BudgetWarningDto | null;
  savedTripId?: string | null;
  preferences: {
    region: 'NORTH' | 'CENTRAL' | 'SOUTH' | null;
    durationLabel: string;
    budgetText: string | null;
    departureLocation?: string | null;
    transportMode?: string | null;
    intercityTransport?: string | null;
    localTransport?: string | null;
    participantsCount?: number | null;
  };
}

export interface SendAiChatPayload {
  content: string;
  villageId?: string;
  sessionId?: string;
  intake?: TripIntakePayload;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export type NearbyPlaceType = 'hotel' | 'restaurant';

export interface NearbyPlaceItemDto {
  id: string;
  type: NearbyPlaceType;
  name: string;
  address: string;
  distanceText: string;
  priceRange: string;
  highlight: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface NearbyPlacesResponseDto {
  type: NearbyPlaceType;
  province: string;
  villageName: string | null;
  mode: 'gemini' | 'mock';
  items: NearbyPlaceItemDto[];
}

export interface GetNearbyPlacesPayload {
  type: NearbyPlaceType;
  province: string;
  villageName?: string;
  budget?: string;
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

  getNearbyPlaces(
    payload: GetNearbyPlacesPayload,
  ): Promise<NearbyPlacesResponseDto> {
    return requestData<NearbyPlacesResponseDto>({
      url: '/ai-trip-planner/nearby-places',
      method: 'POST',
      data: payload,
    });
  },
};
