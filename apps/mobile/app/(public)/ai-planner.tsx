import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ExpoLinking from 'expo-linking';
import * as Location from 'expo-location';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import {
  RealCraftMap,
  type RealCraftMapHandle,
  type RealMapVillagePin,
} from '@/components/map/RealCraftMap';
import {
  AI_PROMPT_MAX_LENGTH,
  AiPlannerService,
  type AiChatResponseDto,
  type AiItinerarySlotDto,
  type AiRouteStopDto,
  type NearbyPlaceItemDto,
  type NearbyPlaceType,
} from '@/services/api/aiPlanner.service';
import { VillageService } from '@/services/api/village.service';
import { ItineraryService } from '@/services/api/itinerary.service';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

const DURATION_OPTIONS = [
  'Nửa ngày',
  '1 ngày',
  '2 ngày',
  '3 ngày',
  '4 ngày',
  'Cuối tuần',
] as const;
const BUDGET_OPTIONS = [
  '≤ 200.000đ',
  '≤ 300.000đ',
  '≤ 500.000đ',
  '≤ 1.000.000đ',
  '≤ 2.000.000đ',
  'Tiết kiệm',
  'Linh hoạt',
] as const;
const INTEREST_OPTIONS = [
  'Làm thủ công',
  'Tìm hiểu văn hóa',
  'Ẩm thực',
  'Mua quà lưu niệm',
  'Chụp ảnh check-in',
  'Lịch sử làng nghề',
  'Gặp gỡ nghệ nhân',
  'Đi cùng gia đình',
] as const;

const DEPARTURE_PRESETS = ['TP.HCM', 'Hà Nội', 'Đà Nẵng', 'Hội An'] as const;
const INTERCITY_TRANSPORT_OPTIONS = [
  'Không cần (đang ở gần)',
  'Máy bay',
  'Tàu hỏa',
  'Xe khách',
  'Ô tô cá nhân',
] as const;
const LOCAL_TRANSPORT_OPTIONS = [
  'Thuê xe máy',
  'Thuê ô tô tự lái',
  'Taxi / Grab',
  'Xe buýt / Đi bộ',
] as const;
const BUDGET_STRATEGY_OPTIONS = [
  { key: 'shorten_days', label: 'Rút ngắn số ngày cho vừa ngân sách' },
  { key: 'budget_optimize', label: 'Giữ nguyên ngày, tối ưu tiết kiệm' },
  { key: 'show_deficit', label: 'Giữ nguyên lịch, báo số tiền thiếu' },
] as const;

const CITY_COORD_MAP: Record<string, { lat: number; lng: number }> = {
  'tp hcm': { lat: 10.7769, lng: 106.7009 },
  'ho chi minh': { lat: 10.7769, lng: 106.7009 },
  'ha noi': { lat: 21.0285, lng: 105.8542 },
  'da nang': { lat: 16.0544, lng: 108.2022 },
  'hoi an': { lat: 15.8801, lng: 108.338 },
  'quang nam': { lat: 15.8801, lng: 108.338 },
  'bac ninh': { lat: 21.1861, lng: 106.0763 },
  'dong thap': { lat: 10.4938, lng: 105.6882 },
  'ninh thuan': { lat: 11.5646, lng: 108.9886 },
  'vinh long': { lat: 10.2537, lng: 105.9722 },
  'dong nai': { lat: 10.9574, lng: 106.8427 },
  'binh duong': { lat: 10.9804, lng: 106.6519 },
  'thua thien hue': { lat: 16.4637, lng: 107.5909 },
  'hue': { lat: 16.4637, lng: 107.5909 },
};

function normalizeProvinceKey(name?: string | null): string {
  if (!name) return '';
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/^(thanh pho|tp\.?|tinh)\s+/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function lookupCityCoords(name?: string | null): { lat: number; lng: number } | null {
  const key = normalizeProvinceKey(name);
  if (!key) return null;
  if (CITY_COORD_MAP[key]) return CITY_COORD_MAP[key];
  const matched = Object.keys(CITY_COORD_MAP).find(
    (k) => key.includes(k) || k.includes(key),
  );
  return matched ? CITY_COORD_MAP[matched] : null;
}

const SLOT_TYPE_BADGE: Record<string, string> = {
  travel: 'Di chuyển',
  checkin: 'Check-in KS',
  visit: 'Tham quan',
  dining: 'Ăn uống',
  custom: 'Hoạt động thêm',
};

function shiftTimeRange(timeRange: string, deltaMinutes: number): string {
  const match = timeRange.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!match) return timeRange;
  const shiftHm = (hStr: string, mStr: string) => {
    const total = Math.min(23 * 60 + 55, Math.max(0, Number(hStr) * 60 + Number(mStr) + deltaMinutes));
    const hh = String(Math.floor(total / 60)).padStart(2, '0');
    const mm = String(total % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  };
  return `${shiftHm(match[1], match[2])} – ${shiftHm(match[3], match[4])}`;
}

const DEFAULT_HERO_IMG =
  'https://res.cloudinary.com/czu1wgln/image/upload/v1798599335/apex/seed/seed-18-796f7a082d.jpg';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseClientBudgetVnd(text: string): number | null {
  const clean = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
  const match = clean.match(/(\d+(?:[.,]\d+)?)/);
  if (!match) return null;
  const num = Number(match[1].replace(/,/g, '.'));
  if (!Number.isFinite(num) || num <= 0) return null;
  if (clean.includes('trieu') || clean.includes('tr')) {
    return Math.round(num * 1_000_000);
  }
  if (clean.includes('k') || clean.includes('nghin') || clean.includes('ngan')) {
    return Math.round(num * 1_000);
  }
  const digits = text.replace(/[^\d]/g, '');
  const intVal = Number(digits);
  if (Number.isFinite(intVal) && intVal >= 10000) return intVal;
  return Math.round(num * (num < 100 ? 1_000_000 : 1_000));
}

function parseClientDurationDays(text: string): number {
  if (text.includes('Nửa ngày')) return 1;
  if (text.includes('Cuối tuần')) return 2;
  const match = text.match(/(\d+)/);
  if (match) {
    const n = Number(match[1]);
    if (Number.isFinite(n) && n >= 1) return n;
  }
  return 1;
}

interface VillageChoice {
  id: string;
  slug: string;
  name: string;
  province?: string;
  image?: string;
}

interface HistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

export default function AiPlannerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    itineraryId?: string;
    readonly?: string;
    villageId?: string;
    villageName?: string;
    villageSlug?: string;
    villageImage?: string;
    villageProvince?: string;
  }>();
  const isReadOnly = params.readonly === '1';
  const { villages: mockVillages, requireAuth } = useMobileStore();

  const [step, setStep] = useState<'form' | 'result'>('form');
  const [villageOptions, setVillageOptions] = useState<VillageChoice[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);

  // Form state (Left screen)
  const [selectedVillage, setSelectedVillage] = useState<VillageChoice>({
    id: params.villageId || '',
    slug: params.villageSlug || mockVillages[0]?.slug || 'lang-gom-thanh-ha',
    name: params.villageName || mockVillages[0]?.name || 'Làng gốm Thanh Hà',
    province: params.villageProvince || mockVillages[0]?.province,
    image: params.villageImage || mockVillages[0]?.hero_image || DEFAULT_HERO_IMG,
  });
  const [selectedProvinces, setSelectedProvinces] = useState<string[]>(
    params.villageProvince ? [params.villageProvince] : [],
  );
  const [duration, setDuration] = useState<(typeof DURATION_OPTIONS)[number]>('1 ngày');
  const [customDuration, setCustomDuration] = useState('');
  const [budget, setBudget] = useState<(typeof BUDGET_OPTIONS)[number]>('≤ 500.000đ');
  const [customBudget, setCustomBudget] = useState('');
  const [budgetStrategy, setBudgetStrategy] = useState<
    'shorten_days' | 'budget_optimize' | 'show_deficit'
  >('budget_optimize');
  const [interests, setInterests] = useState<string[]>([
    'Làm thủ công',
    'Tìm hiểu văn hóa',
  ]);
  const [customInterest, setCustomInterest] = useState('');
  const [departureLocation, setDepartureLocation] = useState('TP.HCM');
  const [departureLat, setDepartureLat] = useState<number | null>(null);
  const [departureLng, setDepartureLng] = useState<number | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [participantsCount, setParticipantsCount] = useState(2);
  const [intercityTransport, setIntercityTransport] = useState<string>(
    'Không cần (đang ở gần)',
  );
  const [localTransport, setLocalTransport] = useState<string>('Thuê xe máy');
  const [diningPreference, setDiningPreference] = useState('');
  const [restPreference, setRestPreference] = useState('');
  const [extraVillageIds, setExtraVillageIds] = useState<string[]>(
    params.villageId && UUID_REGEX.test(params.villageId)
      ? [params.villageId]
      : [],
  );
  const [desiredPlacesText, setDesiredPlacesText] = useState('');

  // Result / refinement state (Right screen — AV-22)
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const savingLockRef = useRef(false);
  const [savedItineraryId, setSavedItineraryId] = useState<string | null>(null);
  const [savedCostDisplay, setSavedCostDisplay] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [lastUserPrompt, setLastUserPrompt] = useState('');
  const [resultData, setResultData] = useState<AiChatResponseDto | null>(null);
  const [customRouteOrder, setCustomRouteOrder] = useState<AiRouteStopDto[]>(
    [],
  );
  const [routeReordered, setRouteReordered] = useState(false);
  const [orderedItinerary, setOrderedItinerary] = useState<
    AiItinerarySlotDto[]
  >([]);
  const [nearbyModalType, setNearbyModalType] =
    useState<NearbyPlaceType | null>(null);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [nearbyError, setNearbyError] = useState<string | null>(null);
  const [nearbyItems, setNearbyItems] = useState<NearbyPlaceItemDto[]>([]);
  const [replacingSlotIdx, setReplacingSlotIdx] = useState<number | null>(null);
  const [selectedHotels, setSelectedHotels] = useState<NearbyPlaceItemDto[]>(
    [],
  );
  const [selectedRestaurants, setSelectedRestaurants] = useState<
    NearbyPlaceItemDto[]
  >([]);
  const [capturingImage, setCapturingImage] = useState(false);
  const nearbyCacheRef = useRef<Record<string, NearbyPlaceItemDto[]>>({});
  const lastIntakeRef = useRef<
    Parameters<typeof AiPlannerService.chat>[0]['intake'] | undefined
  >(undefined);
  const itineraryCardRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const [routeMapVisible, setRouteMapVisible] = useState(false);
  const [selectedMapPinId, setSelectedMapPinId] = useState<string | null>(null);
  const routeMapRef = useRef<RealCraftMapHandle | null>(null);
  const [addActivityVisible, setAddActivityVisible] = useState(false);
  const [newActTitle, setNewActTitle] = useState('');
  const [newActTime, setNewActTime] = useState('15:30 – 16:30');
  const [newActDetail, setNewActDetail] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [refineInput, setRefineInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => {
    if (!params.itineraryId) return;
    let active = true;
    setIsLoading(true);
    setStep('result');
    ItineraryService.getPublicById(params.itineraryId)
      .then((shared) => {
        if (!active || !shared) return;
        const schedule = shared.scheduleData as {
          days?: Array<{ day?: number; slots?: AiItinerarySlotDto[] }>;
          routeOrder?: AiRouteStopDto[];
          routeSummary?: string;
          selectedHotels?: NearbyPlaceItemDto[];
          selectedRestaurants?: NearbyPlaceItemDto[];
          totalCostDisplay?: string;
        };
        const flatSlots: AiItinerarySlotDto[] = Array.isArray(schedule?.days)
          ? schedule.days.flatMap((d) =>
              Array.isArray(d.slots)
                ? d.slots.map((s) => ({ ...s, day: s.day ?? d.day ?? 1 }))
                : [],
            )
          : [];
        setSavedItineraryId(shared.id);
        setSavedCostDisplay(
          schedule?.totalCostDisplay ||
            (shared.estimatedBudget
              ? `~${Number(shared.estimatedBudget).toLocaleString('vi-VN')}đ`
              : null),
        );
        setLastUserPrompt(shared.title);
        setCustomRouteOrder(schedule?.routeOrder ?? []);
        setOrderedItinerary(flatSlots);
        setSelectedHotels(schedule?.selectedHotels ?? []);
        setSelectedRestaurants(schedule?.selectedRestaurants ?? []);
        setResultData({
          reply: shared.description || shared.title,
          mode: 'mock',
          matched: true,
          itinerary: flatSlots,
          villages: [],
          suggestedVillages: [],
          routeOrder: schedule?.routeOrder ?? [],
          routeSummary: schedule?.routeSummary ?? '',
          preferences: {
            region: shared.region ?? null,
            durationLabel: `${shared.durationDays ?? 1} ngày`,
            budgetText: shared.estimatedBudget
              ? `${Number(shared.estimatedBudget).toLocaleString('vi-VN')}đ`
              : null,
          },
        });
      })
      .catch(() => {
        if (active) setErrorMsg('Không tìm thấy lịch trình được chia sẻ.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params.itineraryId]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    VillageService.getCraftVillages()
      .then((list) => {
        if (!active || !Array.isArray(list) || list.length === 0) return;
        const mapped: VillageChoice[] = list
          .map((item) => {
            const v = item as {
              id?: string;
              slug?: string;
              name?: string;
              province?: string;
              coverImageUrl?: string | null;
              thumbnailUrl?: string | null;
            };
            return {
              id: v.id || '',
              slug: v.slug || '',
              name: v.name || '',
              province: v.province || '',
              image: v.coverImageUrl || v.thumbnailUrl || DEFAULT_HERO_IMG,
            };
          })
          .filter((v) => Boolean(v.slug && v.name));
        if (mapped.length > 0) {
          setVillageOptions(mapped);
          if (!params.villageName) {
            setSelectedVillage(mapped[0]);
          }
        }
      })
      .catch(() => {
        // Fallback to mock villages
      });
    return () => {
      active = false;
    };
  }, [params.villageName]);

  const availableVillages = useMemo<VillageChoice[]>(() => {
    if (villageOptions.length > 0) return villageOptions;
    return mockVillages.map((v) => ({
      id: v.id,
      slug: v.slug,
      name: v.name,
      province: v.province,
      image: v.hero_image || DEFAULT_HERO_IMG,
    }));
  }, [villageOptions, mockVillages]);

  const availableProvinces = useMemo<string[]>(() => {
    const set = new Set<string>();
    availableVillages.forEach((v) => {
      if (v.province?.trim()) set.add(v.province.trim());
    });
    return Array.from(set);
  }, [availableVillages]);

  const filteredVillagesByProvince = useMemo<VillageChoice[]>(() => {
    const withUuid = availableVillages.filter((v) => UUID_REGEX.test(v.id));
    if (selectedProvinces.length === 0) return withUuid;
    return withUuid.filter(
      (v) => v.province && selectedProvinces.includes(v.province),
    );
  }, [availableVillages, selectedProvinces]);

  const budgetWarningPreview = useMemo(() => {
    const finalBudget = customBudget.trim() || budget;
    if (finalBudget === 'Linh hoạt' || finalBudget === 'Tiết kiệm') return null;
    const budgetVnd = parseClientBudgetVnd(finalBudget);
    if (!budgetVnd) return null;
    const days = parseClientDurationDays(customDuration.trim() || duration);
    const intercityMin =
      intercityTransport === 'Máy bay'
        ? 2_200_000
        : intercityTransport === 'Tàu hỏa'
          ? 900_000
          : intercityTransport === 'Xe khách'
            ? 500_000
            : 0;
    const estimatedMin = (days * 450_000 + intercityMin) * participantsCount;
    if (budgetVnd >= estimatedMin) return null;
    const tips: string[] = [];
    if (intercityTransport === 'Máy bay') {
      tips.push('Đổi Máy bay → Tàu hỏa / Xe khách (giảm ~1.2–1.7tr/người)');
    }
    if (localTransport === 'Taxi / Grab' || localTransport === 'Thuê ô tô tự lái') {
      tips.push('Đổi Taxi/Ô tô → Thuê xe máy (~120k/ngày) hoặc xe buýt');
    }
    tips.push('Chọn nhà nghỉ/homestay bình dân (250k–350k/đêm) & quán cơm bình dân (35k–60k/phần)');
    return {
      estimatedMin,
      deficit: estimatedMin - budgetVnd,
      tips,
    };
  }, [
    budget,
    customBudget,
    customDuration,
    duration,
    intercityTransport,
    localTransport,
    participantsCount,
  ]);

  const handleAutoSqueezeBudget = () => {
    if (intercityTransport === 'Máy bay') {
      setIntercityTransport('Xe khách');
    }
    if (
      localTransport === 'Taxi / Grab' ||
      localTransport === 'Thuê ô tô tự lái'
    ) {
      setLocalTransport('Thuê xe máy');
    }
    setBudgetStrategy('budget_optimize');
    showToast('Đã chuyển sang phương án tiết kiệm để ép ngân sách!');
  };

  const toggleProvince = (prov: string) => {
    setSelectedProvinces((prev) =>
      prev.includes(prov) ? prev.filter((x) => x !== prov) : [...prev, prov],
    );
  };

  const handleUseCurrentLocation = async () => {
    setLocatingGps(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showToast('Chưa được cấp quyền vị trí. Vui lòng bật GPS hoặc nhập tay.');
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = pos.coords;
      setDepartureLat(latitude);
      setDepartureLng(longitude);

      try {
        const places = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });
        const first = places[0];
        if (first) {
          const parts = [
            first.district || first.subregion,
            first.city || first.region,
          ].filter(Boolean);
          const label = parts.join(', ');
          if (label) {
            setDepartureLocation(label);
            showToast(`Đã lấy vị trí: ${label}`);
            return;
          }
        }
      } catch {
        // Fallback to Nominatim on web / devices without native geocoder
      }

      try {
        const resp = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=vi`,
        );
        if (resp.ok) {
          const json = (await resp.json()) as {
            address?: {
              city?: string;
              town?: string;
              province?: string;
              state?: string;
            };
          };
          const city =
            json.address?.city ||
            json.address?.town ||
            json.address?.province ||
            json.address?.state;
          if (city) {
            setDepartureLocation(city);
            showToast(`Đã lấy vị trí: ${city}`);
            return;
          }
        }
      } catch {
        // Fallback to coordinates label
      }

      setDepartureLocation(
        `Vị trí hiện tại (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`,
      );
      showToast('Đã lấy tọa độ GPS hiện tại');
    } catch {
      showToast('Không lấy được vị trí GPS. Vui lòng bật định vị hoặc nhập tay.');
    } finally {
      setLocatingGps(false);
    }
  };

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const requestItinerary = useCallback(
    async (
      promptText: string,
      prevHistory: HistoryEntry[],
      overrideIntake?: Parameters<typeof AiPlannerService.chat>[0]['intake'],
    ) => {
      const trimmed = promptText.trim();
      if (!trimmed || isLoading) return;

      if (overrideIntake) {
        lastIntakeRef.current = overrideIntake;
      }
      const effectiveIntake = overrideIntake ?? lastIntakeRef.current;

      setErrorMsg(null);
      setIsLoading(true);
      setLastUserPrompt(trimmed);
      setStep('result');

      try {
        const res = await AiPlannerService.chat({
          content: trimmed,
          villageId: UUID_REGEX.test(selectedVillage.id)
            ? selectedVillage.id
            : undefined,
          intake: effectiveIntake,
          history: prevHistory.slice(-4),
        });

        setResultData(res);
        setCustomRouteOrder(res.routeOrder ?? []);
        setOrderedItinerary(res.itinerary ?? []);
        setRouteReordered(false);
        setSavedItineraryId(null);
        const summaryText = res.itinerary.length
          ? `${res.reply}\n${res.itinerary.map((s) => `${s.label} (${s.timeRange}): ${s.activity}`).join(' | ')}`
          : res.reply;
        setHistory([
          ...prevHistory.slice(-2),
          { role: 'user', content: trimmed },
          { role: 'assistant', content: summaryText },
        ]);
        setTimeout(() => {
          scrollRef.current?.scrollTo({ y: 0, animated: true });
        }, 120);
      } catch {
        setErrorMsg('Không thể tạo lịch trình lúc này. Vui lòng thử lại.');
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, selectedVillage.id],
  );

  const toggleExtraVillage = (id: string) => {
    setExtraVillageIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const moveRouteStop = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= customRouteOrder.length) return;
    setCustomRouteOrder((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next.map((stop, idx) => ({ ...stop, order: idx + 1 }));
    });
    setRouteReordered(true);
  };

  const moveItinerarySlot = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= orderedItinerary.length) return;
    setOrderedItinerary((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const openNearbyModal = async (
    type: NearbyPlaceType,
    forceRefresh = false,
    slotIdx: number | null = null,
  ) => {
    const primaryVillage = resultData?.villages[0];
    const province =
      primaryVillage?.province ||
      selectedProvinces[0] ||
      selectedVillage.province ||
      'Việt Nam';
    const villageName = primaryVillage?.name || selectedVillage.name;
    const finalBudget = customBudget.trim() || budget;
    const cacheKey = `${type}::${province}::${villageName}::${finalBudget}`;

    setReplacingSlotIdx(slotIdx);
    setNearbyModalType(type);
    setNearbyError(null);

    if (!forceRefresh && nearbyCacheRef.current[cacheKey]) {
      setNearbyLoading(false);
      setNearbyItems(nearbyCacheRef.current[cacheKey]);
      return;
    }

    setNearbyLoading(true);
    setNearbyItems([]);

    try {
      const res = await AiPlannerService.getNearbyPlaces({
        type,
        province,
        villageName,
        budget: finalBudget === 'Linh hoạt' ? undefined : finalBudget,
      });
      nearbyCacheRef.current[cacheKey] = res.items;
      setNearbyItems(res.items);
    } catch {
      setNearbyError(
        'Không thể tải danh sách gợi ý lúc này. Vui lòng thử lại.',
      );
    } finally {
      setNearbyLoading(false);
    }
  };

  const routeMapPins = useMemo<RealMapVillagePin[]>(() => {
    const pins: RealMapVillagePin[] = [];
    const depCoords =
      departureLat !== null && departureLng !== null
        ? { lat: departureLat, lng: departureLng }
        : lookupCityCoords(departureLocation);
    if (depCoords) {
      pins.push({
        id: 'route-departure',
        slug: 'departure',
        name: `Xuất phát: ${departureLocation.trim() || 'Điểm đi'}`,
        category: 'Điểm xuất phát',
        province: departureLocation.trim() || 'Xuất phát',
        district: '',
        region: 'Miền Trung',
        lat: depCoords.lat,
        lng: depCoords.lng,
        heroImage: DEFAULT_HERO_IMG,
        isVerified: true,
      });
    }

    const resultVillages = resultData?.villages ?? [];
    const primaryProvince =
      resultVillages[0]?.province ||
      selectedProvinces[0] ||
      selectedVillage.province ||
      '';
    const fallbackNearbyCoords = lookupCityCoords(primaryProvince);
    const addedKeys = new Set<string>();
    let villageIdx = 0;

    // Build route pins in exact chronological order of orderedItinerary
    orderedItinerary.forEach((slot, idx) => {
      if (slot.villageSlug && !addedKeys.has(`v:${slot.villageSlug}`)) {
        addedKeys.add(`v:${slot.villageSlug}`);
        const matched = resultVillages.find(
          (v) => v.slug === slot.villageSlug,
        );
        const fallbackMock = mockVillages.find(
          (v) => v.slug === slot.villageSlug,
        );
        const stopName =
          matched?.name ?? fallbackMock?.name ?? slot.label;
        const stopProvince =
          matched?.province ?? fallbackMock?.province ?? primaryProvince;
        const fallbackCity = lookupCityCoords(stopProvince);
        const rawLat =
          matched?.latitude ?? fallbackMock?.lat ?? fallbackCity?.lat ?? null;
        const rawLng =
          matched?.longitude ??
          fallbackMock?.lng ??
          fallbackCity?.lng ??
          null;
        if (rawLat !== null && rawLng !== null) {
          villageIdx += 1;
          const offset =
            matched?.latitude == null && fallbackMock?.lat == null
              ? villageIdx * 0.012
              : 0;
          pins.push({
            id: matched?.id ?? `${slot.villageSlug}-${idx}`,
            slug: slot.villageSlug,
            name: `Điểm ${villageIdx}: ${stopName}`,
            category: `Chặng ${villageIdx}`,
            province: stopProvince,
            district: '',
            region: 'Miền Trung',
            lat: Number(rawLat) + offset,
            lng: Number(rawLng) + offset,
            heroImage: fallbackMock?.hero_image || DEFAULT_HERO_IMG,
            isVerified: true,
          });
        }
        return;
      }

      if (slot.slotType === 'dining') {
        const rest = selectedRestaurants.find((r) =>
          slot.label.includes(r.name),
        );
        if (rest && !addedKeys.has(`r:${rest.name}`)) {
          addedKeys.add(`r:${rest.name}`);
          const lat =
            rest.latitude ??
            (fallbackNearbyCoords
              ? fallbackNearbyCoords.lat - (idx + 1) * 0.006
              : null);
          const lng =
            rest.longitude ??
            (fallbackNearbyCoords
              ? fallbackNearbyCoords.lng + (idx + 1) * 0.006
              : null);
          if (lat !== null && lng !== null) {
            pins.push({
              id: `rest-pin-${idx}-${rest.name}`,
              slug: `rest-${idx}`,
              name: `Quán ăn: ${rest.name}`,
              category: 'Quán ăn',
              province: primaryProvince,
              district: '',
              region: 'Miền Trung',
              lat: Number(lat),
              lng: Number(lng),
              heroImage: DEFAULT_HERO_IMG,
              isVerified: true,
            });
          }
        }
        return;
      }

      if (slot.slotType === 'checkin') {
        const hotel = selectedHotels.find((h) => slot.label.includes(h.name));
        if (hotel && !addedKeys.has(`h:${hotel.name}`)) {
          addedKeys.add(`h:${hotel.name}`);
          const lat =
            hotel.latitude ??
            (fallbackNearbyCoords
              ? fallbackNearbyCoords.lat + (idx + 1) * 0.006
              : null);
          const lng =
            hotel.longitude ??
            (fallbackNearbyCoords
              ? fallbackNearbyCoords.lng - (idx + 1) * 0.006
              : null);
          if (lat !== null && lng !== null) {
            pins.push({
              id: `hotel-pin-${idx}-${hotel.name}`,
              slug: `hotel-${idx}`,
              name: `Khách sạn: ${hotel.name}`,
              category: 'Khách sạn',
              province: primaryProvince,
              district: '',
              region: 'Miền Trung',
              lat: Number(lat),
              lng: Number(lng),
              heroImage: DEFAULT_HERO_IMG,
              isVerified: true,
            });
          }
        }
      }
    });

    // Ensure any customRouteOrder village not yet in orderedItinerary is also included
    customRouteOrder.forEach((stop, idx) => {
      if (addedKeys.has(`v:${stop.villageSlug}`)) return;
      addedKeys.add(`v:${stop.villageSlug}`);
      const matched = resultVillages.find((v) => v.slug === stop.villageSlug);
      const fallbackMock = mockVillages.find(
        (v) => v.slug === stop.villageSlug,
      );
      const fallbackCity = lookupCityCoords(stop.province);
      const rawLat =
        matched?.latitude ?? fallbackMock?.lat ?? fallbackCity?.lat ?? null;
      const rawLng =
        matched?.longitude ?? fallbackMock?.lng ?? fallbackCity?.lng ?? null;
      if (rawLat !== null && rawLng !== null) {
        villageIdx += 1;
        pins.push({
          id: matched?.id ?? `${stop.villageSlug}-${idx}`,
          slug: stop.villageSlug,
          name: `Điểm ${villageIdx}: ${stop.name}`,
          category: `Chặng ${villageIdx}`,
          province: stop.province,
          district: '',
          region: 'Miền Trung',
          lat: Number(rawLat),
          lng: Number(rawLng),
          heroImage: fallbackMock?.hero_image || DEFAULT_HERO_IMG,
          isVerified: true,
        });
      }
    });

    return pins;
  }, [
    customRouteOrder,
    departureLat,
    departureLng,
    departureLocation,
    mockVillages,
    orderedItinerary,
    resultData?.villages,
    selectedHotels,
    selectedProvinces,
    selectedRestaurants,
    selectedVillage.province,
  ]);

  const handleOpenGoogleMaps = async () => {
    if (routeMapPins.length === 0) {
      showToast('Chưa có tọa độ để mở Google Maps.');
      return;
    }
    const origin = `${routeMapPins[0].lat},${routeMapPins[0].lng}`;
    const lastPin = routeMapPins[routeMapPins.length - 1];
    const destination = `${lastPin.lat},${lastPin.lng}`;
    const waypoints = routeMapPins
      .slice(1, -1)
      .slice(0, 8)
      .map((p) => `${p.lat},${p.lng}`)
      .join('|');
    const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}${waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : ''}&travelmode=driving`;
    try {
      await Linking.openURL(url);
    } catch {
      showToast('Không thể mở Google Maps trên thiết bị này.');
    }
  };

  const handleSaveItineraryImage = async () => {
    if (capturingImage || !resultData) return;
    setCapturingImage(true);
    try {
      const title =
        resultData.villages.map((v) => v.name).join(' & ') ||
        selectedVillage.name;
      const escapeHtml = (s: string) =>
        s
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      const rowsHtml = orderedItinerary
        .map(
          (slot, idx) => `
          <div style="border-left:3px solid #17634B;padding:8px 12px;margin-bottom:10px;background:#FFFDF5;border-radius:6px;">
            <div style="font-size:12px;font-weight:700;color:#B45309;">${idx + 1}. ${escapeHtml(slot.timeRange)}</div>
            <div style="font-size:14px;font-weight:700;color:#183F32;margin:2px 0;">${escapeHtml(slot.label)}</div>
            <div style="font-size:12.5px;color:#374151;line-height:1.45;">${escapeHtml(slot.activity)}</div>
          </div>`,
        )
        .join('');

      const html = `
        <html>
          <body style="font-family:sans-serif;padding:24px;color:#183F32;">
            <h1 style="margin:0 0 6px;font-size:20px;">Lộ trình Apex: ${escapeHtml(title)}</h1>
            <p style="margin:0 0 12px;font-size:13px;color:#4B5563;">${escapeHtml(resultData.routeSummary || '')}</p>
            <p style="margin:0 0 16px;font-size:13px;font-weight:700;">Tổng chi phí dự kiến: ${escapeHtml(activeEstimatedCost)}</p>
            ${rowsHtml}
          </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        showToast('Đã mở cửa sổ lưu PDF lộ trình!');
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          UTI: 'com.adobe.pdf',
          dialogTitle: 'Lưu hoặc chia sẻ PDF toàn bộ lộ trình',
        });
        return;
      }
      showToast('Đã tạo file PDF lộ trình!');
    } catch {
      showToast('Không thể xuất PDF lúc này. Hãy dùng nút Xuất text!');
    } finally {
      setCapturingImage(false);
    }
  };

  const handleShareItineraryText = async () => {
    const title = `Lộ trình ${resultData?.villages.map((v) => v.name).join(' & ') || selectedVillage.name}`;
    const lines = [
      title,
      resultData?.routeSummary ? `Tuyến đường: ${resultData.routeSummary}` : '',
      '',
      ...orderedItinerary.map(
        (s, i) => `${i + 1}. [${s.timeRange}] ${s.label}\n   ${s.activity}`,
      ),
    ].filter(Boolean);
    try {
      await Share.share({
        title,
        message: lines.join('\n'),
      });
    } catch {
      showToast('Không thể chia sẻ lịch trình lúc này.');
    }
  };

  const removeItinerarySlot = (index: number) => {
    const target = orderedItinerary[index];
    setOrderedItinerary((prev) => prev.filter((_, idx) => idx !== index));
    if (target?.slotType === 'checkin') {
      setSelectedHotels([]);
    } else if (target?.slotType === 'dining') {
      setSelectedRestaurants((prev) =>
        prev.filter((r) => !target.label.includes(r.name)),
      );
    }
    showToast('Đã xóa khối khỏi lịch trình');
  };

  const applyNearbyPlaceToItinerary = (item: NearbyPlaceItemDto) => {
    if (item.type === 'hotel') {
      // Only 1 hotel at a time on the itinerary
      setSelectedHotels([item]);
    } else {
      setSelectedRestaurants((prev) =>
        prev.some((x) => x.name === item.name) ? prev : [...prev, item],
      );
    }

    setOrderedItinerary((prev) => {
      if (item.type === 'hotel') {
        const targetIdx =
          replacingSlotIdx !== null
            ? replacingSlotIdx
            : prev.findIndex((s) => s.slotType === 'checkin');
        const dayNum = targetIdx >= 0 ? (prev[targetIdx]?.day ?? 1) : 1;
        const newSlot: AiItinerarySlotDto = {
          day: dayNum,
          slotType: 'checkin',
          period: 'noon',
          label: `Ngày ${dayNum} · Check-in KS: ${item.name}`,
          timeRange:
            targetIdx >= 0 ? prev[targetIdx].timeRange : '14:00 – 14:45',
          activity: `Di chuyển tới ${item.name} (${item.address} · ${item.distanceText}). Giá tham khảo: ${item.priceRange}. ${item.highlight}. (Lưu ý: giờ check-in tiêu chuẩn từ 14:00).`,
        };
        if (targetIdx >= 0) {
          return prev.map((s, idx) => (idx === targetIdx ? newSlot : s));
        }
        const insertAt = Math.min(3, prev.length);
        return [
          ...prev.slice(0, insertAt),
          newSlot,
          ...prev
            .slice(insertAt)
            .map((s) => ({ ...s, timeRange: shiftTimeRange(s.timeRange, 30) })),
        ];
      }

      // Restaurant: swap target slot, or replace first generic dining slot so it doesn't duplicate
      const targetIdx =
        replacingSlotIdx !== null
          ? replacingSlotIdx
          : prev.findIndex(
              (s) =>
                s.slotType === 'dining' && !s.label.includes('Ăn uống: '),
            );
      const dayNum = targetIdx >= 0 ? (prev[targetIdx]?.day ?? 1) : 1;
      const newSlot: AiItinerarySlotDto = {
        day: dayNum,
        slotType: 'dining',
        period: 'noon',
        label: `Ngày ${dayNum} · Ăn uống: ${item.name}`,
        timeRange:
          targetIdx >= 0 ? prev[targetIdx].timeRange : '12:00 – 13:15',
        activity: `Di chuyển tới ${item.name} (${item.address} · ${item.distanceText}). Giá tham khảo: ${item.priceRange}. ${item.highlight}.`,
      };
      if (targetIdx >= 0) {
        return prev.map((s, idx) => (idx === targetIdx ? newSlot : s));
      }
      const insertAt = Math.min(2, prev.length);
      return [
        ...prev.slice(0, insertAt),
        newSlot,
        ...prev
          .slice(insertAt)
          .map((s) => ({ ...s, timeRange: shiftTimeRange(s.timeRange, 30) })),
      ];
    });

    setReplacingSlotIdx(null);
    setNearbyModalType(null);
    showToast(
      item.type === 'hotel'
        ? `Đã chọn khách sạn ${item.name}`
        : `Đã lưu quán ${item.name} vào lịch trình`,
    );
  };

  const handleAddCustomActivityBlock = () => {
    const title = newActTitle.trim();
    if (!title) {
      showToast('Vui lòng nhập tên hoạt động.');
      return;
    }
    const newSlot: AiItinerarySlotDto = {
      day: 1,
      slotType: 'custom',
      period: 'afternoon',
      label: title,
      timeRange: newActTime.trim() || '15:30 – 16:30',
      activity:
        newActDetail.trim() ||
        `Hoạt động tự chọn: ${title}. Có thể dùng nút ↑↓ để sắp xếp vị trí phù hợp.`,
    };
    setOrderedItinerary((prev) => [...prev, newSlot]);
    setNewActTitle('');
    setNewActDetail('');
    setAddActivityVisible(false);
    showToast('Đã thêm khối hoạt động mới vào lịch trình');
  };

  const handleGenerateFromForm = () => {
    const finalDuration = customDuration.trim() || duration;
    const finalBudget = customBudget.trim() || budget;
    const allInterests = [
      ...interests,
      ...(customInterest.trim() ? [customInterest.trim()] : []),
    ];
    const desiredIds = Array.from(
      new Set(
        [
          UUID_REGEX.test(selectedVillage.id) ? selectedVillage.id : '',
          ...extraVillageIds,
        ].filter((id) => UUID_REGEX.test(id)),
      ),
    );
    const desiredPlaces = desiredPlacesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const durationDays = parseClientDurationDays(finalDuration);
    const intakePayload = {
      departureLocation: departureLocation.trim() || undefined,
      departureLat: departureLat ?? undefined,
      departureLng: departureLng ?? undefined,
      destinationProvinces:
        selectedProvinces.length > 0 ? selectedProvinces : undefined,
      durationDays,
      startTime: startTime.trim() || undefined,
      endTime: endTime.trim() || undefined,
      participantsCount,
      budget: finalBudget === 'Linh hoạt' ? 'Linh hoạt' : finalBudget,
      transportMode: `${intercityTransport} + ${localTransport}`,
      intercityTransport,
      localTransport,
      budgetStrategy: budgetWarningPreview ? budgetStrategy : undefined,
      diningPreference: diningPreference.trim() || undefined,
      restPreference: restPreference.trim() || undefined,
      activityInterests: allInterests.length > 0 ? allInterests : undefined,
      desiredVillageIds: desiredIds.length > 0 ? desiredIds : undefined,
      desiredPlaces: desiredPlaces.length > 0 ? desiredPlaces : undefined,
    };

    const interestStr =
      allInterests.length > 0
        ? `, ưu tiên: ${allInterests.join(', ')}`
        : '';
    const budgetStr =
      finalBudget === 'Linh hoạt'
        ? ', ngân sách linh hoạt'
        : `, ngân sách ${finalBudget.replace('≤ ', '')}`;
    const departStr = departureLocation.trim()
      ? ` từ ${departureLocation.trim()}`
      : '';
    const prompt = `Lên lịch trình tối ưu lộ trình${departStr} đi ${selectedProvinces.length > 0 ? selectedProvinces.join(', ') : selectedVillage.name} (${finalDuration}, ${startTime}-${endTime}, ${participantsCount} người, đến bằng ${intercityTransport}, di chuyển tại chỗ ${localTransport})${budgetStr}${interestStr}.`;
    setSelectedHotels([]);
    setSelectedRestaurants([]);
    setHistory([]);
    void requestItinerary(prompt, [], intakePayload);
  };

  const handleRefine = (customText?: string) => {
    const text = (customText ?? refineInput).trim();
    if (!text) return;
    if (text.length > AI_PROMPT_MAX_LENGTH) {
      showToast(`Yêu cầu tối đa ${AI_PROMPT_MAX_LENGTH} ký tự.`);
      return;
    }
    setRefineInput('');
    requestItinerary(text, history);
  };

  const estimatedTotalCostVnd = useMemo(() => {
    const days = parseClientDurationDays(customDuration.trim() || duration);
    const participants = Math.max(1, participantsCount);
    const intercityPerPerson =
      intercityTransport === 'Máy bay'
        ? 2_200_000
        : intercityTransport === 'Tàu hỏa'
          ? 900_000
          : intercityTransport === 'Xe khách'
            ? 500_000
            : intercityTransport === 'Ô tô cá nhân'
              ? 350_000
              : 0;
    const localPerDay =
      localTransport === 'Thuê ô tô tự lái'
        ? 800_000
        : localTransport === 'Taxi / Grab'
          ? 350_000
          : localTransport === 'Thuê xe máy'
            ? 150_000
            : 50_000;

    const parseRangeMid = (rangeText?: string): number | null => {
      if (!rangeText) return null;
      const matches = rangeText.match(/\d[\d.,]*/g);
      if (!matches || matches.length === 0) return null;
      const nums = matches
        .map((m) => Number(m.replace(/[^\d]/g, '')))
        .filter((n) => Number.isFinite(n) && n >= 10_000);
      if (nums.length === 0) return null;
      return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
    };

    const hotelNightPrice =
      parseRangeMid(selectedHotels[0]?.priceRange) ?? 350_000;
    const nights = Math.max(0, days - 1);
    const hotelTotal = hotelNightPrice * nights;

    const restMealPrice =
      selectedRestaurants.length > 0
        ? Math.round(
            selectedRestaurants.reduce(
              (sum, r) => sum + (parseRangeMid(r.priceRange) ?? 75_000),
              0,
            ) / selectedRestaurants.length,
          )
        : 120_000;
    const diningTotal = restMealPrice * participants * days;

    const villagesTotal =
      (resultData?.villages ?? []).reduce(
        (sum, v) =>
          sum + (v.estimatedCost ? Number(v.estimatedCost) || 80_000 : 80_000),
        0,
      ) * participants;

    return (
      intercityPerPerson * participants +
      localPerDay * days +
      hotelTotal +
      diningTotal +
      villagesTotal
    );
  }, [
    customDuration,
    duration,
    intercityTransport,
    localTransport,
    participantsCount,
    resultData?.villages,
    selectedHotels,
    selectedRestaurants,
  ]);

  const handleSaveItinerary = () => {
    if (!resultData || isSaving || savingLockRef.current) return;
    requireAuth(
      'Đăng nhập để lưu lịch trình yêu thích vào Trang cá nhân.',
      async () => {
        if (savedItineraryId) {
          router.push('/(tabs)/profile');
          return;
        }
        if (savingLockRef.current) return;
        savingLockRef.current = true;
        setIsSaving(true);
        try {
          const days = parseClientDurationDays(
            customDuration.trim() || duration,
          );
          const parsedBudget =
            parseClientBudgetVnd(customBudget.trim() || budget) ??
            estimatedTotalCostVnd;

          const dayMap = new Map<number, typeof orderedItinerary>();
          orderedItinerary.forEach((slot) => {
            const d = slot.day ?? 1;
            const list = dayMap.get(d) ?? [];
            list.push(slot);
            dayMap.set(d, list);
          });
          const groupedDays = Array.from(dayMap.entries())
            .sort((a, b) => a[0] - b[0])
            .map(([day, slots]) => ({
              day,
              title: `Ngày ${day}`,
              activities: slots.map((s) => `${s.timeRange}: ${s.label} — ${s.activity}`),
              slots,
            }));

          const created = await ItineraryService.save({
            existingId: resultData.savedTripId ?? undefined,
            title: `Lịch trình ${resultData.villages.map((v) => v.name).slice(0, 2).join(' & ') || selectedVillage.name} (${days} ngày)`,
            description: resultData.reply,
            region: resultData.villages[0]?.region ?? undefined,
            durationDays: days,
            estimatedBudget: estimatedTotalCostVnd,
            scheduleData: {
              days: groupedDays,
              routeOrder: customRouteOrder,
              routeSummary: resultData.routeSummary ?? '',
              selectedHotels,
              selectedRestaurants,
              totalCostDisplay: activeEstimatedCost,
            },
          });
          setSavedItineraryId(created.id);
          showToast('Đã lưu lịch trình vào Trang cá nhân → Lịch trình!');
        } catch {
          showToast('Không thể lưu lịch trình. Vui lòng thử lại.');
        } finally {
          savingLockRef.current = false;
          setIsSaving(false);
        }
      },
    );
  };

  const handleRemoveSavedItinerary = async () => {
    const targetId = savedItineraryId || params.itineraryId;
    if (!targetId || isRemoving) return;
    setIsRemoving(true);
    try {
      await ItineraryService.remove(targetId);
      setSavedItineraryId(null);
      showToast('Đã bỏ lưu lịch trình khỏi Trang cá nhân');
      setTimeout(() => safeBack(router), 400);
    } catch {
      showToast('Không thể bỏ lưu lịch trình lúc này.');
    } finally {
      setIsRemoving(false);
    }
  };

  const handleShare = async () => {
    if (!resultData) return;
    const activeId = savedItineraryId || resultData.savedTripId;
    if (!activeId) {
      showToast('Hãy bấm "Lưu lịch trình" trước để lấy liên kết chia sẻ.');
      return;
    }
    const shareUrl = ExpoLinking.createURL('/ai-planner', {
      queryParams: { itineraryId: activeId, readonly: '1' },
    });

    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.writeText
    ) {
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        // Ignore clipboard errors gracefully
      }
    }
    try {
      await Share.share({
        title: 'Chia sẻ lịch trình Apex',
        message: shareUrl,
        url: shareUrl,
      });
    } catch {
      showToast('Đã sao chép liên kết chia sẻ');
    }
  };

  const activeHeroImage = selectedVillage.image || DEFAULT_HERO_IMG;
  const activeEstimatedCost =
    isReadOnly && savedCostDisplay
      ? savedCostDisplay
      : `~${estimatedTotalCostVnd.toLocaleString('vi-VN')}đ`;

  // =========================================================================
  // STEP 1: FORM CHỌN SỞ THÍCH (HÌNH BÊN TRÁI)
  // =========================================================================
  if (step === 'form') {
    return (
      <HeritageMobileCanvas showTopClouds showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 84 : 24}
          >
            <ScrollView
              contentContainerStyle={[styles.formScroll, { paddingBottom: 140 }]}
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets
            >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quay lại"
              onPress={() => safeBack(router)}
              style={styles.backBtn}
            >
              <Ionicons
                name="chevron-back"
                size={22}
                color={colors.brand.deepGreen}
              />
            </Pressable>

            <View style={styles.formHeroText}>
              <Text style={styles.formTitle}>Trợ lý AI Làng nghề ✨</Text>
              <Text style={styles.formSubtitle}>
                Lên lịch khám phá – Trải nghiệm văn hóa – Kết nối di sản Việt
              </Text>
            </View>

            <View style={styles.formBannerWrap}>
              <Image
                source={{ uri: activeHeroImage }}
                style={styles.formBannerImg}
              />
              <View style={styles.formBannerScrim} />
              <View style={styles.greetingBubble}>
                <Ionicons
                  name="sparkles"
                  size={16}
                  color={colors.brand.gold}
                />
                <Text style={styles.greetingText}>
                  Bạn muốn khám phá{' '}
                  <Text style={{ fontWeight: '700' }}>
                    {selectedVillage.name}
                  </Text>{' '}
                  như thế nào? Mình sẽ lên lịch trình chuẩn từ dữ liệu thật!
                </Text>
              </View>
            </View>

            <Text style={styles.sectionHeading}>Tạo lịch trình nhanh</Text>

            <View style={styles.formCard}>
              {/* 1. Lọc Tỉnh/Thành phố -> Chọn nhiều Làng nghề (đưa lên đầu) */}
              <View style={styles.formBlock}>
                <View style={styles.filterHeaderRow}>
                  <View style={styles.rowLeft}>
                    <Ionicons
                      name="map-outline"
                      size={19}
                      color={colors.brand.deepGreen}
                    />
                    <Text style={styles.rowLabel}>
                      Chọn Tỉnh/Thành & Làng nghề
                    </Text>
                  </View>
                  <View style={styles.selectedCountBadge}>
                    <Text style={styles.selectedCountText}>
                      Đã chọn{' '}
                      {
                        Array.from(
                          new Set(
                            [
                              UUID_REGEX.test(selectedVillage.id)
                                ? selectedVillage.id
                                : '',
                              ...extraVillageIds,
                            ].filter(Boolean),
                          ),
                        ).length
                      }
                    </Text>
                  </View>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.provinceTabRow}
                >
                  <Pressable onPress={() => setSelectedProvinces([])}>
                    <View
                      style={[
                        styles.selectPill,
                        selectedProvinces.length === 0 &&
                          styles.selectPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectPillText,
                          selectedProvinces.length === 0 &&
                            styles.selectPillTextActive,
                        ]}
                      >
                        Tất cả ({availableVillages.filter((v) => UUID_REGEX.test(v.id)).length})
                      </Text>
                    </View>
                  </Pressable>
                  {availableProvinces.map((prov) => {
                    const active = selectedProvinces.includes(prov);
                    return (
                      <Pressable
                        key={prov}
                        onPress={() => toggleProvince(prov)}
                      >
                        <View
                          style={[
                            styles.selectPill,
                            active && styles.selectPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectPillText,
                              active && styles.selectPillTextActive,
                            ]}
                          >
                            {prov}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                {filteredVillagesByProvince.length > 0 ? (
                  <ScrollView
                    style={styles.villageMultiList}
                    nestedScrollEnabled
                    showsVerticalScrollIndicator
                  >
                    <View style={{ gap: 8 }}>
                      {filteredVillagesByProvince.map((v) => {
                        const active =
                          extraVillageIds.includes(v.id) ||
                          v.id === selectedVillage.id;
                        return (
                          <Pressable
                            key={v.id}
                            onPress={() => {
                              if (v.id === selectedVillage.id && extraVillageIds.length > 0) {
                                const nextPrimary = availableVillages.find(
                                  (x) => extraVillageIds.includes(x.id) && x.id !== v.id,
                                );
                                if (nextPrimary) setSelectedVillage(nextPrimary);
                              } else if (!UUID_REGEX.test(selectedVillage.id)) {
                                setSelectedVillage(v);
                              }
                              toggleExtraVillage(v.id);
                            }}
                            style={[
                              styles.villageSelectRow,
                              active && styles.villageSelectRowActive,
                            ]}
                          >
                            <Image
                              source={{ uri: v.image || DEFAULT_HERO_IMG }}
                              style={styles.villageSelectThumb}
                            />
                            <View style={{ flex: 1 }}>
                              <Text
                                style={styles.villageSelectName}
                                numberOfLines={1}
                              >
                                {v.name}
                              </Text>
                              {v.province ? (
                                <Text style={styles.villageSelectProv}>
                                  {v.province}
                                </Text>
                              ) : null}
                            </View>
                            <Ionicons
                              name={active ? 'checkbox' : 'square-outline'}
                              size={22}
                              color={
                                active
                                  ? colors.brand.jadeGreen
                                  : colors.text.secondary
                              }
                            />
                          </Pressable>
                        );
                      })}
                    </View>
                  </ScrollView>
                ) : (
                  <Text style={styles.emptyFilterHint}>
                    Không có làng nghề nào ở tỉnh/thành đã chọn.
                  </Text>
                )}
              </View>

              <View style={styles.divider} />

              {/* Thời lượng */}
              <View style={styles.formBlock}>
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="calendar-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>Thời lượng</Text>
                </View>
                <View style={styles.chipWrap}>
                  {DURATION_OPTIONS.map((opt) => {
                    const active = !customDuration.trim() && duration === opt;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => {
                          setDuration(opt);
                          setCustomDuration('');
                        }}
                      >
                        <View
                          style={[
                            styles.selectPill,
                            active && styles.selectPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectPillText,
                              active && styles.selectPillTextActive,
                            ]}
                          >
                            {opt}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
                <TextInput
                  value={customDuration}
                  onChangeText={setCustomDuration}
                  placeholder="Hoặc tự nhập thời lượng (vd: 1.5 ngày, sáng chủ nhật...)"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.formInput}
                />
              </View>

              <View style={styles.divider} />

              {/* Ngân sách dự kiến */}
              <View style={styles.formBlock}>
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="wallet-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>Ngân sách (dự kiến)</Text>
                </View>
                <View style={styles.chipWrap}>
                  {BUDGET_OPTIONS.map((opt) => {
                    const active = !customBudget.trim() && budget === opt;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => {
                          setBudget(opt);
                          setCustomBudget('');
                        }}
                      >
                        <View
                          style={[
                            styles.selectPill,
                            active && styles.selectPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectPillText,
                              active && styles.selectPillTextActive,
                            ]}
                          >
                            {opt}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
                <TextInput
                  value={customBudget}
                  onChangeText={setCustomBudget}
                  placeholder="Hoặc tự nhập số tiền (vd: 400.000đ, 750k...)"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.formInput}
                />
                {budgetWarningPreview && (
                  <View style={styles.budgetWarnCard}>
                    <View style={styles.rowLeft}>
                      <Ionicons
                        name="alert-circle"
                        size={18}
                        color="#B45309"
                      />
                      <Text style={styles.budgetWarnTitle}>
                        Ngân sách hiện thiếu khoảng{' '}
                        {budgetWarningPreview.deficit.toLocaleString('vi-VN')}đ
                        so với mức tối thiểu (~
                        {budgetWarningPreview.estimatedMin.toLocaleString(
                          'vi-VN',
                        )}
                        đ)
                      </Text>
                    </View>
                    <Text style={styles.budgetWarnSub}>
                      Gợi ý cắt giảm để ép ngân sách:
                    </Text>
                    {budgetWarningPreview.tips.map((tip, i) => (
                      <Text key={i} style={styles.budgetTipText}>
                        • {tip}
                      </Text>
                    ))}
                    <Pressable
                      onPress={handleAutoSqueezeBudget}
                      style={styles.squeezeBtn}
                    >
                      <Ionicons
                        name="flash-outline"
                        size={14}
                        color={colors.surface.white}
                      />
                      <Text style={styles.squeezeBtnText}>
                        Ép ngân sách tự động (đổi phương tiện tiết kiệm)
                      </Text>
                    </Pressable>
                    <View style={styles.chipWrap}>
                      {BUDGET_STRATEGY_OPTIONS.map((opt) => {
                        const active = budgetStrategy === opt.key;
                        return (
                          <Pressable
                            key={opt.key}
                            onPress={() => setBudgetStrategy(opt.key)}
                          >
                            <View
                              style={[
                                styles.selectPill,
                                active && styles.selectPillActive,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.selectPillText,
                                  active && styles.selectPillTextActive,
                                ]}
                              >
                                {opt.label}
                              </Text>
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>

              <View style={styles.divider} />

              {/* Sở thích trải nghiệm */}
              <View style={styles.formBlock}>
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="heart-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>Sở thích trải nghiệm</Text>
                </View>
                <View style={styles.chipWrap}>
                  {INTEREST_OPTIONS.map((opt) => {
                    const active = interests.includes(opt);
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => toggleInterest(opt)}
                      >
                        <View
                          style={[
                            styles.selectPill,
                            active && styles.selectPillActive,
                          ]}
                        >
                          {active && (
                            <Ionicons
                              name="checkmark"
                              size={13}
                              color={colors.surface.white}
                            />
                          )}
                          <Text
                            style={[
                              styles.selectPillText,
                              active && styles.selectPillTextActive,
                            ]}
                          >
                            {opt}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
                <TextInput
                  value={customInterest}
                  onChangeText={setCustomInterest}
                  placeholder="Hoặc tự nhập thêm sở thích (vd: xem lò bầu cổ, đạp xe...)"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.formInput}
                />
              </View>

              <View style={styles.divider} />

              {/* Điểm xuất phát */}
              <View style={styles.formBlock}>
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="navigate-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>Điểm xuất phát</Text>
                </View>
                <View style={styles.chipWrap}>
                  <Pressable
                    onPress={() => void handleUseCurrentLocation()}
                    disabled={locatingGps}
                  >
                    <View
                      style={[
                        styles.selectPill,
                        departureLat !== null && styles.selectPillActive,
                      ]}
                    >
                      <Ionicons
                        name="locate-outline"
                        size={14}
                        color={
                          departureLat !== null
                            ? colors.surface.white
                            : colors.brand.jadeGreen
                        }
                      />
                      <Text
                        style={[
                          styles.selectPillText,
                          departureLat !== null && styles.selectPillTextActive,
                        ]}
                      >
                        {locatingGps ? 'Đang định vị...' : 'Lấy vị trí hiện tại'}
                      </Text>
                    </View>
                  </Pressable>
                  {DEPARTURE_PRESETS.map((city) => {
                    const active = departureLocation.trim() === city;
                    return (
                      <Pressable
                        key={city}
                        onPress={() => {
                          setDepartureLocation(city);
                          setDepartureLat(null);
                          setDepartureLng(null);
                        }}
                      >
                        <View
                          style={[
                            styles.selectPill,
                            active && styles.selectPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectPillText,
                              active && styles.selectPillTextActive,
                            ]}
                          >
                            {city}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
                <TextInput
                  value={departureLocation}
                  onChangeText={(text) => {
                    setDepartureLocation(text);
                    setDepartureLat(null);
                    setDepartureLng(null);
                  }}
                  placeholder="Nhập địa chỉ xuất phát (vd: Quận 1 TP.HCM, Hoàn Kiếm...)"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.formInput}
                />
              </View>

              <View style={styles.divider} />

              {/* Thời gian bắt đầu - kết thúc & Số người */}
              <View style={styles.formBlock}>
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="time-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>
                    Khung giờ & Số người tham gia
                  </Text>
                </View>
                <View style={styles.inlineInputsRow}>
                  <TextInput
                    value={startTime}
                    onChangeText={setStartTime}
                    placeholder="Bắt đầu (08:00)"
                    placeholderTextColor={colors.text.secondary}
                    style={[styles.formInput, { flex: 1 }]}
                  />
                  <TextInput
                    value={endTime}
                    onChangeText={setEndTime}
                    placeholder="Kết thúc (17:00)"
                    placeholderTextColor={colors.text.secondary}
                    style={[styles.formInput, { flex: 1 }]}
                  />
                </View>
                <View style={styles.stepperRow}>
                  <Text style={styles.stepperLabel}>
                    Số người tham gia:
                  </Text>
                  <View style={styles.stepperControls}>
                    <Pressable
                      onPress={() =>
                        setParticipantsCount((c) => Math.max(1, c - 1))
                      }
                      style={styles.stepperBtn}
                    >
                      <Ionicons
                        name="remove"
                        size={16}
                        color={colors.brand.deepGreen}
                      />
                    </Pressable>
                    <Text style={styles.stepperValue}>
                      {participantsCount}
                    </Text>
                    <Pressable
                      onPress={() =>
                        setParticipantsCount((c) => Math.min(50, c + 1))
                      }
                      style={styles.stepperBtn}
                    >
                      <Ionicons
                        name="add"
                        size={16}
                        color={colors.brand.deepGreen}
                      />
                    </Pressable>
                  </View>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Phương tiện di chuyển (2 chặng) */}
              <View style={styles.formBlock}>
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="airplane-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>
                    Phương tiện đến tỉnh/vùng đích
                  </Text>
                </View>
                <View style={styles.chipWrap}>
                  {INTERCITY_TRANSPORT_OPTIONS.map((mode) => {
                    const active = intercityTransport === mode;
                    return (
                      <Pressable
                        key={mode}
                        onPress={() => setIntercityTransport(mode)}
                      >
                        <View
                          style={[
                            styles.selectPill,
                            active && styles.selectPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectPillText,
                              active && styles.selectPillTextActive,
                            ]}
                          >
                            {mode}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={[styles.rowLeft, { marginTop: 6 }]}>
                  <Ionicons
                    name="bicycle-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>
                    Phương tiện di chuyển tại nơi đến
                  </Text>
                </View>
                <View style={styles.chipWrap}>
                  {LOCAL_TRANSPORT_OPTIONS.map((mode) => {
                    const active = localTransport === mode;
                    return (
                      <Pressable
                        key={mode}
                        onPress={() => setLocalTransport(mode)}
                      >
                        <View
                          style={[
                            styles.selectPill,
                            active && styles.selectPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.selectPillText,
                              active && styles.selectPillTextActive,
                            ]}
                          >
                            {mode}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.divider} />

              {/* Nhu cầu ăn uống, nghỉ ngơi & Địa điểm kết hợp */}
              <View style={styles.formBlock}>
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="restaurant-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>
                    Ăn uống, nghỉ ngơi & điểm kết hợp
                  </Text>
                </View>
                <TextInput
                  value={diningPreference}
                  onChangeText={setDiningPreference}
                  placeholder="Nhu cầu ăn uống (vd: món địa phương, chay, quán bình dân...)"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.formInput}
                />
                <TextInput
                  value={restPreference}
                  onChangeText={setRestPreference}
                  placeholder="Nhu cầu nghỉ ngơi (vd: nghỉ trưa 1 tiếng, homestay gần làng...)"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.formInput}
                />
                <TextInput
                  value={desiredPlacesText}
                  onChangeText={setDesiredPlacesText}
                  placeholder="Địa điểm khác muốn ghé (cách nhau dấu phẩy)"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.formInput}
                />
              </View>
            </View>

            {/* Primary CTA */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Lên lịch trình với AI"
              onPress={handleGenerateFromForm}
            >
              <View style={styles.primaryCta}>
                <Ionicons
                  name="sparkles"
                  size={18}
                  color={colors.brand.gold}
                />
                <Text style={styles.primaryCtaText}>Lên lịch trình với AI</Text>
              </View>
            </Pressable>
          </ScrollView>
          </KeyboardAvoidingView>

          {/* Village Picker Modal */}
          <Modal
            visible={pickerVisible}
            transparent
            animationType="fade"
            onRequestClose={() => setPickerVisible(false)}
          >
            <View style={styles.modalBackdrop}>
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>Chọn làng nghề điểm đến</Text>
                <ScrollView style={{ maxHeight: 300 }}>
                  {availableVillages.map((v) => {
                    const active = v.slug === selectedVillage.slug;
                    return (
                      <Pressable
                        key={v.slug}
                        onPress={() => {
                          setSelectedVillage(v);
                          setPickerVisible(false);
                        }}
                        style={[
                          styles.pickerItem,
                          active && styles.pickerItemActive,
                        ]}
                      >
                        <Ionicons
                          name="location"
                          size={16}
                          color={
                            active
                              ? colors.brand.jadeGreen
                              : colors.text.secondary
                          }
                        />
                        <Text
                          style={[
                            styles.pickerItemText,
                            active && { fontWeight: '700' },
                          ]}
                        >
                          {v.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
                <Pressable onPress={() => setPickerVisible(false)}>
                  <View style={styles.modalCloseBtn}>
                    <Text style={styles.modalCloseText}>Đóng</Text>
                  </View>
                </Pressable>
              </View>
            </View>
          </Modal>
        </SafeAreaView>
      </HeritageMobileCanvas>
    );
  }

  // =========================================================================
  // STEP 2: KẾT QUẢ LỊCH TRÌNH CHI TIẾT (HÌNH BÊN PHẢI)
  // =========================================================================
  return (
    <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Header */}
          <View style={styles.resultHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isReadOnly ? 'Quay lại' : 'Quay lại chọn lại sở thích'
              }
              onPress={() => (isReadOnly ? safeBack(router) : setStep('form'))}
              style={styles.backBtn}
            >
              <Ionicons
                name="chevron-back"
                size={22}
                color={colors.brand.deepGreen}
              />
            </Pressable>
            <View style={styles.headerTitleRow}>
              <Ionicons
                name={isReadOnly ? 'calendar-outline' : 'sparkles'}
                size={18}
                color={colors.brand.gold}
              />
              <Text style={styles.resultHeaderTitle}>
                {isReadOnly ? 'Chi tiết lịch trình' : 'Trợ lý AI Làng nghề'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đóng và thoát ra màn hình chính"
              onPress={() =>
                router.replace(isReadOnly ? '/(tabs)/profile' : '/(tabs)')
              }
              style={styles.backBtn}
            >
              <Ionicons
                name="close"
                size={22}
                color={colors.brand.deepGreen}
              />
            </Pressable>
          </View>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.resultScroll}
            keyboardShouldPersistTaps="handled"
          >
            {/* User Prompt Bubble */}
            {!isReadOnly && lastUserPrompt ? (
              <View style={styles.userBubble}>
                <Text style={styles.userBubbleText}>{lastUserPrompt}</Text>
              </View>
            ) : null}

            {/* Loading State */}
            {isLoading && (
              <View style={styles.loadingCard}>
                <ActivityIndicator
                  size="small"
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.loadingText}>
                  AI đang lập lịch trình từ dữ liệu thật của làng nghề...
                </Text>
              </View>
            )}

            {/* Error State */}
            {!isLoading && errorMsg && (
              <View style={styles.errorCard}>
                <Text style={styles.errorText}>{errorMsg}</Text>
                <Pressable
                  onPress={() => requestItinerary(lastUserPrompt, history)}
                >
                  <View style={styles.retryBtn}>
                    <Text style={styles.retryBtnText}>Thử lại</Text>
                  </View>
                </Pressable>
              </View>
            )}

            {/* Result Card */}
            {!isLoading && resultData && (
              <>
                {!isReadOnly && (
                  <View style={styles.aiReplyBubble}>
                    <Ionicons
                      name="sparkles"
                      size={16}
                      color={colors.brand.gold}
                    />
                    <Text style={styles.aiReplyText}>{resultData.reply}</Text>
                  </View>
                )}

                <View
                  ref={itineraryCardRef}
                  collapsable={false}
                  style={styles.itineraryCard}
                >
                  {/* Village Hero Strip */}
                  <View style={styles.cardHero}>
                    <Image
                      source={{ uri: activeHeroImage }}
                      style={styles.cardHeroImg}
                    />
                    <View style={styles.cardHeroScrim} />
                    <View style={styles.cardHeroContent}>
                      <Ionicons
                        name="location"
                        size={16}
                        color={colors.brand.gold}
                      />
                      <Text style={styles.cardHeroTitle} numberOfLines={2}>
                        {resultData.villages[0]?.name || selectedVillage.name}
                      </Text>
                    </View>
                  </View>

                  {/* 3-Stat Summary Bar */}
                  <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                      <Ionicons
                        name="calendar-outline"
                        size={16}
                        color={colors.brand.deepGreen}
                      />
                      <Text style={styles.statValue}>
                        {resultData.preferences.durationLabel || duration}
                      </Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statBox}>
                      <Ionicons
                        name="cash-outline"
                        size={16}
                        color={colors.brand.deepGreen}
                      />
                      <Text style={styles.statValue}>{activeEstimatedCost}</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statBox}>
                      <Ionicons
                        name="list-outline"
                        size={16}
                        color={colors.brand.deepGreen}
                      />
                      <Text style={styles.statValue}>
                        {resultData.itinerary.length} hoạt động
                      </Text>
                    </View>
                  </View>

                  {/* Detailed Timeline */}
                  <View style={styles.cardBody}>
                    {resultData.budgetWarning?.isInsufficient ? (
                      <View style={styles.budgetWarnCard}>
                        <View style={styles.rowLeft}>
                          <Ionicons
                            name="alert-circle"
                            size={18}
                            color="#B45309"
                          />
                          <Text style={styles.budgetWarnTitle}>
                            {resultData.budgetWarning.message}
                          </Text>
                        </View>
                        {resultData.budgetWarning.costSavingTips?.map(
                          (tip, idx) => (
                            <Text key={idx} style={styles.budgetTipText}>
                              • {tip}
                            </Text>
                          ),
                        )}
                      </View>
                    ) : null}

                    {resultData.savedTripId ? (
                      <View style={styles.savedTripBadge}>
                        <Ionicons
                          name="checkmark-circle"
                          size={15}
                          color={colors.brand.jadeGreen}
                        />
                        <Text style={styles.savedTripBadgeText}>
                          Đã lưu vào bảng dữ liệu chuyến đi của bạn
                        </Text>
                      </View>
                    ) : null}

                    {!isReadOnly && customRouteOrder.length > 0 ? (
                      <View style={styles.reorderCard}>
                        <View style={styles.reorderHeader}>
                          <Ionicons
                            name="swap-vertical-outline"
                            size={16}
                            color={colors.brand.jadeGreen}
                          />
                          <Text style={styles.routeBannerText}>
                            Thứ tự điểm đến (chạm ↑↓ để đổi chỗ đi trước/sau):
                          </Text>
                        </View>
                        {customRouteOrder.map((stop, idx) => (
                          <View
                            key={`${stop.villageSlug}-${idx}`}
                            style={styles.reorderStopRow}
                          >
                            <Ionicons
                              name="reorder-three-outline"
                              size={18}
                              color={colors.text.secondary}
                            />
                            <Text
                              style={styles.reorderStopText}
                              numberOfLines={1}
                            >
                              {idx + 1}. {stop.name}
                              {stop.distanceFromPrevKm !== null
                                ? ` (~${stop.distanceFromPrevKm} km)`
                                : ''}
                            </Text>
                            <View style={styles.reorderBtns}>
                              <Pressable
                                onPress={() => moveRouteStop(idx, -1)}
                                disabled={idx === 0}
                                style={[
                                  styles.reorderIconBtn,
                                  idx === 0 && { opacity: 0.35 },
                                ]}
                              >
                                <Ionicons
                                  name="arrow-up"
                                  size={14}
                                  color={colors.brand.deepGreen}
                                />
                              </Pressable>
                              <Pressable
                                onPress={() => moveRouteStop(idx, 1)}
                                disabled={idx === customRouteOrder.length - 1}
                                style={[
                                  styles.reorderIconBtn,
                                  idx === customRouteOrder.length - 1 && {
                                    opacity: 0.35,
                                  },
                                ]}
                              >
                                <Ionicons
                                  name="arrow-down"
                                  size={14}
                                  color={colors.brand.deepGreen}
                                />
                              </Pressable>
                            </View>
                          </View>
                        ))}
                        {routeReordered && (
                          <Pressable
                            onPress={() =>
                              requestItinerary(
                                `Sắp xếp lại lịch trình theo đúng thứ tự mới: ${customRouteOrder.map((s) => s.name).join(' → ')}`,
                                history,
                              )
                            }
                            style={styles.reoptimizeBtn}
                          >
                            <Text style={styles.reoptimizeBtnText}>
                              Cập nhật lịch theo thứ tự mới
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    ) : resultData.routeSummary ? (
                      <View style={styles.routeBanner}>
                        <Ionicons
                          name="map-outline"
                          size={16}
                          color={colors.brand.jadeGreen}
                        />
                        <Text style={styles.routeBannerText}>
                          Tuyến tối ưu: {resultData.routeSummary}
                        </Text>
                      </View>
                    ) : null}

                    <Text style={styles.cardHeading}>
                      {isReadOnly
                        ? 'Lịch trình chi tiết'
                        : 'Lịch trình chi tiết (đổi thứ tự khối bằng ↑↓)'}
                    </Text>

                    <View style={styles.timeline}>
                      {orderedItinerary.map((slot, idx) => (
                        <View
                          key={`${slot.period}-${idx}`}
                          style={styles.timelineItem}
                        >
                          <View style={styles.timelineRail}>
                            <View style={styles.timelineDot} />
                            {idx < orderedItinerary.length - 1 && (
                              <View style={styles.timelineLine} />
                            )}
                          </View>

                          <View style={styles.timelineContent}>
                            <View style={styles.slotHeaderRow}>
                              <View style={styles.slotBadgesWrap}>
                                <View style={styles.timeBadge}>
                                  <Text style={styles.timeBadgeText}>
                                    {slot.timeRange}
                                  </Text>
                                </View>
                                {slot.slotType && SLOT_TYPE_BADGE[slot.slotType] ? (
                                  <View style={styles.slotTypeBadge}>
                                    <Text style={styles.slotTypeBadgeText}>
                                      {SLOT_TYPE_BADGE[slot.slotType]}
                                    </Text>
                                  </View>
                                ) : null}
                              </View>
                              {!isReadOnly && (
                                <View style={styles.reorderBtns}>
                                  <Pressable
                                    onPress={() => moveItinerarySlot(idx, -1)}
                                    disabled={idx === 0}
                                    style={[
                                      styles.reorderIconBtn,
                                      idx === 0 && { opacity: 0.35 },
                                    ]}
                                  >
                                    <Ionicons
                                      name="arrow-up"
                                      size={13}
                                      color={colors.brand.deepGreen}
                                    />
                                  </Pressable>
                                  <Pressable
                                    onPress={() => moveItinerarySlot(idx, 1)}
                                    disabled={idx === orderedItinerary.length - 1}
                                    style={[
                                      styles.reorderIconBtn,
                                      idx === orderedItinerary.length - 1 && {
                                        opacity: 0.35,
                                      },
                                    ]}
                                  >
                                    <Ionicons
                                      name="arrow-down"
                                      size={13}
                                      color={colors.brand.deepGreen}
                                    />
                                  </Pressable>
                                </View>
                              )}
                            </View>
                            <Text style={styles.slotLabel}>{slot.label}</Text>
                            <Text style={styles.slotActivity}>
                              {slot.activity}
                            </Text>
                            {slot.villageSlug && (
                              <Pressable
                                onPress={() =>
                                  router.push(`/villages/${slot.villageSlug}`)
                                }
                              >
                                <Text style={styles.villageLink}>
                                  Xem làng nghề →
                                </Text>
                              </Pressable>
                            )}
                            {!isReadOnly &&
                              (slot.slotType === 'dining' ||
                                slot.slotType === 'checkin') && (
                              <View style={styles.slotQuickEditRow}>
                                <Pressable
                                  onPress={() =>
                                    void openNearbyModal(
                                      slot.slotType === 'checkin'
                                        ? 'hotel'
                                        : 'restaurant',
                                      false,
                                      idx,
                                    )
                                  }
                                  style={styles.slotSwapBtn}
                                >
                                  <Text style={styles.slotSwapBtnText}>
                                    {slot.slotType === 'checkin'
                                      ? 'Đổi khách sạn khác'
                                      : 'Đổi quán ăn khác'}
                                  </Text>
                                </Pressable>
                                <Pressable
                                  onPress={() => removeItinerarySlot(idx)}
                                  style={styles.slotDeleteBtn}
                                >
                                  <Text style={styles.slotDeleteBtnText}>
                                    Xóa
                                  </Text>
                                </Pressable>
                              </View>
                            )}
                          </View>
                        </View>
                      ))}
                    </View>

                    {/* On-demand AI Hotel & Restaurant suggestions */}
                    {!isReadOnly && (
                      <View style={styles.nearbyActionRow}>
                        <Pressable
                          style={styles.nearbyActionBtn}
                          onPress={() => void openNearbyModal('hotel')}
                        >
                          <Ionicons
                            name="bed-outline"
                            size={16}
                            color={colors.brand.deepGreen}
                          />
                          <Text style={styles.nearbyActionText}>
                            Khách sạn AI gợi ý & giá
                          </Text>
                        </Pressable>
                        <Pressable
                          style={styles.nearbyActionBtn}
                          onPress={() => void openNearbyModal('restaurant')}
                        >
                          <Ionicons
                            name="restaurant-outline"
                            size={16}
                            color={colors.brand.deepGreen}
                          />
                          <Text style={styles.nearbyActionText}>
                            Quán ăn AI gợi ý & giá
                          </Text>
                        </Pressable>
                      </View>
                    )}

                    {/* Cost Summary Bar */}
                    <View style={styles.costBar}>
                      <View style={styles.rowLeft}>
                        <Ionicons
                          name="wallet-outline"
                          size={18}
                          color={colors.brand.deepGreen}
                        />
                        <Text style={styles.costLabel}>
                          Tổng chi phí dự kiến
                        </Text>
                      </View>
                      <Text style={styles.costValue}>
                        {activeEstimatedCost}
                      </Text>
                    </View>

                    {/* 3 Action Buttons */}
                    {/* Balanced Action Buttons: 2 + 2 + Primary CTA */}
                    <View style={{ gap: 8 }}>
                      <View style={styles.actionRow}>
                        <Pressable
                          onPress={() => {
                            setSelectedMapPinId(routeMapPins[0]?.id ?? null);
                            setRouteMapVisible(true);
                          }}
                          style={styles.actionSlot}
                        >
                          <View style={styles.actionBtnOutline}>
                            <Ionicons
                              name="map-outline"
                              size={16}
                              color={colors.brand.deepGreen}
                            />
                            <Text style={styles.actionBtnOutlineText} numberOfLines={1}>
                              Xem bản đồ
                            </Text>
                          </View>
                        </Pressable>

                        <Pressable
                          disabled={capturingImage}
                          onPress={() => void handleSaveItineraryImage()}
                          style={styles.actionSlot}
                        >
                          <View style={styles.actionBtnOutline}>
                            <Ionicons
                              name="camera-outline"
                              size={16}
                              color={colors.brand.deepGreen}
                            />
                            <Text style={styles.actionBtnOutlineText} numberOfLines={1}>
                              {capturingImage ? 'Đang xuất...' : 'Xuất PDF'}
                            </Text>
                          </View>
                        </Pressable>
                      </View>

                      <View style={styles.actionRow}>
                        <Pressable
                          onPress={() => void handleShareItineraryText()}
                          style={styles.actionSlot}
                        >
                          <View style={styles.actionBtnOutline}>
                            <Ionicons
                              name="document-text-outline"
                              size={16}
                              color={colors.brand.deepGreen}
                            />
                            <Text style={styles.actionBtnOutlineText} numberOfLines={1}>
                              Xuất text
                            </Text>
                          </View>
                        </Pressable>

                        <Pressable
                          onPress={handleShare}
                          style={styles.actionSlot}
                        >
                          <View style={styles.actionBtnOutline}>
                            <Ionicons
                              name="share-social-outline"
                              size={16}
                              color={colors.brand.deepGreen}
                            />
                            <Text style={styles.actionBtnOutlineText} numberOfLines={1}>
                              Sao chép
                            </Text>
                          </View>
                        </Pressable>
                      </View>

                      {!isReadOnly ? (
                        <Pressable
                          disabled={isSaving}
                          onPress={handleSaveItinerary}
                        >
                          <View style={[styles.actionBtnPrimary, { height: 44 }]}>
                            <Ionicons
                              name={
                                savedItineraryId ? 'bookmark' : 'bookmark-outline'
                              }
                              size={17}
                              color={colors.surface.white}
                            />
                            <Text style={styles.actionBtnPrimaryText} numberOfLines={1}>
                              {isSaving
                                ? 'Đang lưu...'
                                : savedItineraryId
                                  ? 'Đã lưu ✓ (Xem trong Cá nhân)'
                                  : 'Lưu lịch trình vào Cá nhân'}
                            </Text>
                          </View>
                        </Pressable>
                      ) : (
                        <Pressable
                          disabled={isRemoving}
                          onPress={() => void handleRemoveSavedItinerary()}
                        >
                          <View
                            style={[
                              styles.actionBtnOutline,
                              {
                                height: 44,
                                borderColor: '#FCA5A5',
                                backgroundColor: '#FEF2F2',
                              },
                            ]}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={17}
                              color="#B91C1C"
                            />
                            <Text
                              style={[
                                styles.actionBtnOutlineText,
                                { color: '#B91C1C' },
                              ]}
                              numberOfLines={1}
                            >
                              {isRemoving
                                ? 'Đang bỏ lưu...'
                                : 'Bỏ lưu lịch trình'}
                            </Text>
                          </View>
                        </Pressable>
                      )}
                    </View>
                  </View>
                </View>

                {/* Quick Refinement Chips (AV-22) */}
                {!isReadOnly && (
                  <View style={styles.refineChipRow}>
                    {[
                      {
                        label: 'Giảm chi phí',
                        icon: 'refresh-outline' as const,
                        prompt: 'Chỉnh lịch trình để giảm chi phí tối đa',
                      },
                      {
                        label: 'Thêm hoạt động',
                        icon: 'add-outline' as const,
                        prompt: '__OPEN_ADD_ACTIVITY_MODAL__',
                      },
                      {
                        label: 'Đổi thời gian',
                        icon: 'calendar-outline' as const,
                        prompt:
                          'Đổi lịch trình sang chỉ đi buổi chiều từ 13:30 đến 17:00',
                      },
                    ].map((chip) => (
                      <Pressable
                        key={chip.label}
                        disabled={isLoading}
                        onPress={() => {
                          if (chip.prompt === '__OPEN_ADD_ACTIVITY_MODAL__') {
                            setAddActivityVisible(true);
                            return;
                          }
                          handleRefine(chip.prompt);
                        }}
                      >
                        <View style={styles.refineChip}>
                          <Ionicons
                            name={chip.icon}
                            size={13}
                            color={colors.brand.deepGreen}
                          />
                          <Text style={styles.refineChipText}>{chip.label}</Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                )}
              </>
            )}
          </ScrollView>

          {/* Bottom Refinement Composer (AV-22) */}
          {!isReadOnly && (
            <View style={styles.composerWrap}>
            <View style={styles.composerBar}>
              <TextInput
                value={refineInput}
                onChangeText={setRefineInput}
                placeholder="Bạn muốn điều chỉnh gì không?"
                placeholderTextColor={colors.text.secondary}
                maxLength={AI_PROMPT_MAX_LENGTH}
                style={styles.input}
                onSubmitEditing={() => handleRefine()}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Gửi yêu cầu điều chỉnh"
                disabled={isLoading || refineInput.trim().length === 0}
                onPress={() => handleRefine()}
              >
                <View
                  style={[
                    styles.sendBtn,
                    (isLoading || refineInput.trim().length === 0) && {
                      opacity: 0.45,
                    },
                  ]}
                >
                  <Ionicons
                    name="send"
                    size={16}
                    color={colors.surface.white}
                  />
                </View>
              </Pressable>
            </View>
          </View>
          )}

          {toastMsg && (
            <View style={styles.toast} pointerEvents="none">
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={colors.brand.gold}
              />
              <Text style={styles.toastText}>{toastMsg}</Text>
            </View>
          )}
        </KeyboardAvoidingView>

        {/* Nearby Hotel / Restaurant Modal */}
        <Modal
          visible={nearbyModalType !== null}
          transparent
          animationType="slide"
          onRequestClose={() => setNearbyModalType(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.filterHeaderRow}>
                <Text style={[styles.modalTitle, { flex: 1 }]}>
                  {nearbyModalType === 'hotel'
                    ? 'Khách sạn AI gợi ý & giá'
                    : 'Quán ăn AI gợi ý & giá'}
                </Text>
                <Pressable
                  onPress={() =>
                    nearbyModalType && void openNearbyModal(nearbyModalType, true)
                  }
                  style={styles.refreshMiniBtn}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={16}
                    color={colors.brand.jadeGreen}
                  />
                  <Text style={styles.refreshMiniText}>Làm mới</Text>
                </Pressable>
              </View>

              {nearbyLoading ? (
                <View style={{ paddingVertical: 24, alignItems: 'center', gap: 8 }}>
                  <ActivityIndicator
                    size="small"
                    color={colors.brand.jadeGreen}
                  />
                  <Text style={styles.budgetWarnSub}>
                    Đang lấy danh sách & giá tham khảo ngay lúc này...
                  </Text>
                </View>
              ) : nearbyError ? (
                <View style={styles.errorCard}>
                  <Text style={styles.errorText}>{nearbyError}</Text>
                  <Pressable
                    onPress={() =>
                      nearbyModalType && void openNearbyModal(nearbyModalType)
                    }
                  >
                    <View style={styles.retryBtn}>
                      <Text style={styles.retryBtnText}>Thử lại</Text>
                    </View>
                  </Pressable>
                </View>
              ) : (
                <ScrollView style={{ maxHeight: 340 }}>
                  <View style={{ gap: 10 }}>
                    {nearbyItems.map((item) => (
                      <View key={item.id} style={styles.nearbyItemCard}>
                        <Text style={styles.nearbyItemTitle}>{item.name}</Text>
                        <Text style={styles.nearbyItemMeta}>
                          {item.address} · {item.distanceText}
                        </Text>
                        <View style={styles.nearbyPricePill}>
                          <Text style={styles.nearbyPriceText}>
                            {item.priceRange}
                          </Text>
                        </View>
                        <Text style={styles.nearbyItemHighlight}>
                          {item.highlight}
                        </Text>
                        <Pressable
                          onPress={() => applyNearbyPlaceToItinerary(item)}
                          style={styles.nearbySelectBtn}
                        >
                          <Text style={styles.nearbySelectBtnText}>
                            Chọn vào lịch trình
                          </Text>
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              )}

              <Pressable onPress={() => setNearbyModalType(null)}>
                <View style={styles.modalCloseBtn}>
                  <Text style={styles.modalCloseText}>Đóng</Text>
                </View>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Inline Route Map Modal */}
        <Modal
          visible={routeMapVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setRouteMapVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalCard, { padding: 14 }]}>
              <View style={styles.filterHeaderRow}>
                <Text style={[styles.modalTitle, { flex: 1 }]}>
                  Bản đồ lộ trình ({routeMapPins.length} điểm)
                </Text>
                <Pressable
                  onPress={() => routeMapRef.current?.resetView()}
                  style={styles.refreshMiniBtn}
                >
                  <Ionicons
                    name="scan-outline"
                    size={15}
                    color={colors.brand.jadeGreen}
                  />
                  <Text style={styles.refreshMiniText}>Toàn tuyến</Text>
                </Pressable>
              </View>

              <View style={styles.inlineMapFrame}>
                {routeMapPins.length > 0 ? (
                  <RealCraftMap
                    ref={routeMapRef}
                    villages={routeMapPins}
                    selectedId={selectedMapPinId}
                    region="Tất cả"
                    selectedProvince={null}
                    isDark={false}
                    showRouteLine
                    onSelectVillage={(id) => {
                      setSelectedMapPinId(id);
                      routeMapRef.current?.focusVillage(id);
                    }}
                  />
                ) : (
                  <View style={styles.emptyMapBox}>
                    <Text style={styles.budgetWarnSub}>
                      Chưa có tọa độ điểm đến để hiển thị bản đồ.
                    </Text>
                  </View>
                )}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.provinceTabRow}
              >
                {routeMapPins.map((pin) => {
                  const active = selectedMapPinId === pin.id;
                  return (
                    <Pressable
                      key={pin.id}
                      onPress={() => {
                        setSelectedMapPinId(pin.id);
                        routeMapRef.current?.focusVillage(pin.id);
                      }}
                    >
                      <View
                        style={[
                          styles.selectPill,
                          active && styles.selectPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.selectPillText,
                            active && styles.selectPillTextActive,
                          ]}
                        >
                          {pin.name}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.inlineInputsRow}>
                <Pressable
                  onPress={() => void handleOpenGoogleMaps()}
                  style={[
                    styles.modalCloseBtn,
                    { flex: 1, backgroundColor: '#1D4ED8', flexDirection: 'row', gap: 6 },
                  ]}
                >
                  <Ionicons
                    name="navigate-outline"
                    size={15}
                    color={colors.surface.white}
                  />
                  <Text style={styles.modalCloseText}>Lưu Google Maps</Text>
                </Pressable>
                <Pressable
                  onPress={() => setRouteMapVisible(false)}
                  style={[styles.modalCloseBtn, { flex: 1 }]}
                >
                  <Text style={styles.modalCloseText}>Đóng bản đồ</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Add New Activity Block Modal */}
        <Modal
          visible={addActivityVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setAddActivityVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Thêm khối hoạt động mới</Text>
              <TextInput
                value={newActTitle}
                onChangeText={setNewActTitle}
                placeholder="Tên hoạt động (vd: Ghé quán cà phê phố cổ)"
                placeholderTextColor={colors.text.secondary}
                style={styles.formInput}
              />
              <TextInput
                value={newActTime}
                onChangeText={setNewActTime}
                placeholder="Khung giờ (vd: 15:30 – 16:30)"
                placeholderTextColor={colors.text.secondary}
                style={styles.formInput}
              />
              <TextInput
                value={newActDetail}
                onChangeText={setNewActDetail}
                placeholder="Ghi chú chi tiết (tùy chọn)"
                placeholderTextColor={colors.text.secondary}
                style={styles.formInput}
              />
              <View style={styles.inlineInputsRow}>
                <Pressable
                  onPress={() => setAddActivityVisible(false)}
                  style={[styles.modalCloseBtn, { flex: 1, backgroundColor: colors.surface.cream }]}
                >
                  <Text style={[styles.modalCloseText, { color: colors.brand.deepGreen }]}>
                    Hủy
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleAddCustomActivityBlock}
                  style={[styles.modalCloseBtn, { flex: 1 }]}
                >
                  <Text style={styles.modalCloseText}>Thêm khối</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  formScroll: { padding: 16, paddingBottom: 40, gap: 14 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formHeroText: { alignItems: 'center', gap: 4, marginTop: 2 },
  formTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  formSubtitle: {
    fontSize: 13.5,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  formBannerWrap: {
    height: 164,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    ...SOFT_SHADOW,
  },
  formBannerImg: { width: '100%', height: '100%' },
  formBannerScrim: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(24, 63, 50, 0.42)',
  },
  greetingBubble: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    backgroundColor: 'rgba(255, 253, 245, 0.96)',
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  greetingText: {
    flex: 1,
    fontSize: 13,
    color: colors.brand.deepGreen,
    lineHeight: 18,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    marginTop: 2,
  },
  formCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 16,
    gap: 14,
    ...SOFT_SHADOW,
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  formBlock: { gap: 10 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    flexShrink: 1,
  },
  divider: { height: 1, backgroundColor: '#EFE9D6' },
  formInput: {
    borderWidth: 1,
    borderColor: '#E6DEC5',
    backgroundColor: '#FBF8EE',
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: colors.text.primary,
  },
  pillGroup: { flexDirection: 'row', gap: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.parchment,
  },
  selectPillActive: {
    backgroundColor: colors.brand.jadeGreen,
  },
  selectPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  selectPillTextActive: {
    color: colors.surface.white,
    fontWeight: '700',
  },
  primaryCta: {
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    ...SOFT_SHADOW,
  },
  primaryCtaText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  resultHeaderTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  resultScroll: { paddingHorizontal: 16, paddingBottom: 18, gap: 12 },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '86%',
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubbleText: {
    fontSize: 13.5,
    color: colors.surface.white,
    lineHeight: 19,
  },
  aiReplyBubble: {
    backgroundColor: colors.surface.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  aiReplyText: {
    flex: 1,
    fontSize: 13.5,
    color: colors.text.primary,
    lineHeight: 20,
  },
  loadingCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...SOFT_SHADOW,
  },
  loadingText: { fontSize: 13.5, color: colors.text.secondary, flex: 1 },
  errorCard: {
    backgroundColor: colors.semantic.errorBg,
    borderRadius: 16,
    padding: 14,
    gap: 8,
    alignItems: 'flex-start',
  },
  errorText: {
    fontSize: 13.5,
    color: colors.semantic.error,
    fontWeight: '600',
  },
  retryBtn: {
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  retryBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  itineraryCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    overflow: 'hidden',
    ...SOFT_SHADOW,
  },
  cardHero: { height: 112, position: 'relative' },
  cardHeroImg: { width: '100%', height: '100%' },
  cardHeroScrim: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(18, 49, 39, 0.56)',
  },
  cardHeroContent: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardHeroTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: colors.surface.white,
    fontFamily: SERIF_FONT,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBF8EE',
    borderBottomWidth: 1,
    borderBottomColor: '#EFE9D6',
    paddingVertical: 10,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  statDivider: { width: 1, height: 28, backgroundColor: '#E6DEC5' },
  statValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  cardBody: { padding: 15, gap: 12 },
  cardHeading: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  timeline: { gap: 4 },
  timelineItem: { flexDirection: 'row', gap: 10 },
  timelineRail: { alignItems: 'center', width: 14 },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.brand.gold,
    marginTop: 5,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.brand.jadeGreen,
    marginTop: 2,
    minHeight: 34,
  },
  timelineContent: { flex: 1, paddingBottom: 12, gap: 4 },
  timeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  timeBadgeText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  slotLabel: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  slotActivity: {
    fontSize: 13,
    color: colors.text.primary,
    lineHeight: 19,
  },
  villageLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
    marginTop: 2,
  },
  costBar: {
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  costLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  costValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionSlot: { flex: 1 },
  actionBtnOutline: {
    height: 42,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: '#D8CEAF',
    backgroundColor: colors.surface.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  actionBtnOutlineText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  actionBtnPrimary: {
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  actionBtnPrimaryText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  refineChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  refineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  refineChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  composerWrap: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 12,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    borderRadius: radii.pill,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 5,
    ...SOFT_SHADOW,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
    paddingVertical: 6,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toast: {
    position: 'absolute',
    bottom: 72,
    alignSelf: 'center',
    backgroundColor: colors.brand.deepGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    ...SOFT_SHADOW,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.surface.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 49, 39, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 18,
    gap: 10,
    ...SOFT_SHADOW,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: radii.md,
  },
  pickerItemActive: { backgroundColor: colors.surface.jadeTint },
  pickerItemText: { fontSize: 14, color: colors.brand.deepGreen },
  modalCloseBtn: {
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface.white,
  },
  inlineInputsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  stepperLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    minWidth: 22,
    textAlign: 'center',
  },
  routeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.brand.jadeGreen,
    padding: 10,
    marginBottom: 10,
  },
  routeBannerText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    lineHeight: 18,
  },
  provinceTabRow: {
    gap: 8,
    paddingVertical: 2,
  },
  budgetWarnCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: '#F59E0B',
    padding: 10,
    gap: 6,
    marginTop: 4,
  },
  budgetWarnTitle: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: '#92400E',
    lineHeight: 17,
  },
  budgetWarnSub: {
    fontSize: 12,
    fontWeight: '600',
    color: '#78350F',
  },
  savedTripBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.md,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 8,
  },
  savedTripBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  reorderCard: {
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 10,
    gap: 8,
    marginBottom: 12,
  },
  reorderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reorderStopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface.white,
    borderRadius: radii.sm,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  reorderStopText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  reorderBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reorderIconBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reoptimizeBtn: {
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.pill,
    paddingVertical: 8,
    alignItems: 'center',
  },
  reoptimizeBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  slotHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nearbyActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    marginBottom: 4,
  },
  nearbyActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surface.parchment,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  nearbyActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  nearbyItemCard: {
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
    gap: 6,
  },
  nearbyItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  nearbyItemMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  nearbyPricePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  nearbyPriceText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  nearbyItemHighlight: {
    fontSize: 12.5,
    color: colors.brand.deepGreen,
    lineHeight: 18,
  },
  nearbySelectBtn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 2,
  },
  nearbySelectBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.surface.white,
  },
  filterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  selectedCountBadge: {
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  selectedCountText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  villageMultiList: {
    maxHeight: 220,
    marginTop: 4,
  },
  villageSelectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 8,
  },
  villageSelectRowActive: {
    backgroundColor: colors.surface.jadeTint,
    borderColor: colors.brand.jadeGreen,
  },
  villageSelectThumb: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.surface.parchment,
  },
  villageSelectName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  villageSelectProv: {
    fontSize: 11.5,
    color: colors.text.secondary,
  },
  emptyFilterHint: {
    fontSize: 12.5,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  budgetTipText: {
    fontSize: 12,
    color: '#78350F',
    lineHeight: 17,
  },
  squeezeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#D97706',
    borderRadius: radii.pill,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 2,
  },
  squeezeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.surface.white,
  },
  refreshMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  refreshMiniText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  inlineMapFrame: {
    height: 300,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.cream,
  },
  emptyMapBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  slotBadgesWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
  },
  slotTypeBadge: {
    backgroundColor: colors.surface.parchment,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.brand.gold,
  },
  slotTypeBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  slotQuickEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  slotSwapBtn: {
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  slotSwapBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  slotDeleteBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  slotDeleteBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#B91C1C',
  },
});
