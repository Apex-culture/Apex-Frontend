import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import {
  AI_PROMPT_MAX_LENGTH,
  AiPlannerService,
  type AiChatResponseDto,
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
const TRANSPORT_OPTIONS = [
  'Xe máy',
  'Ô tô',
  'Xe khách',
  'Tàu hỏa / Máy bay',
  'Xe đạp / Đi bộ',
] as const;

const DEFAULT_HERO_IMG =
  'https://res.cloudinary.com/czu1wgln/image/upload/v1798599335/apex/seed/seed-18-796f7a082d.jpg';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface VillageChoice {
  id: string;
  slug: string;
  name: string;
  image?: string;
}

interface HistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

export default function AiPlannerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    villageId?: string;
    villageName?: string;
    villageSlug?: string;
    villageImage?: string;
  }>();
  const { villages: mockVillages, requireAuth } = useMobileStore();

  const [step, setStep] = useState<'form' | 'result'>('form');
  const [villageOptions, setVillageOptions] = useState<VillageChoice[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);

  // Form state (Left screen)
  const [selectedVillage, setSelectedVillage] = useState<VillageChoice>({
    id: params.villageId || '',
    slug: params.villageSlug || mockVillages[0]?.slug || 'lang-gom-thanh-ha',
    name: params.villageName || mockVillages[0]?.name || 'Làng gốm Thanh Hà',
    image: params.villageImage || mockVillages[0]?.hero_image || DEFAULT_HERO_IMG,
  });
  const [duration, setDuration] = useState<(typeof DURATION_OPTIONS)[number]>('1 ngày');
  const [customDuration, setCustomDuration] = useState('');
  const [budget, setBudget] = useState<(typeof BUDGET_OPTIONS)[number]>('≤ 500.000đ');
  const [customBudget, setCustomBudget] = useState('');
  const [interests, setInterests] = useState<string[]>([
    'Làm thủ công',
    'Tìm hiểu văn hóa',
  ]);
  const [customInterest, setCustomInterest] = useState('');
  const [departureLocation, setDepartureLocation] = useState('TP.HCM');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('17:00');
  const [participantsCount, setParticipantsCount] = useState(2);
  const [transportMode, setTransportMode] = useState<string>('Xe máy');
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
  const [savedItineraryId, setSavedItineraryId] = useState<string | null>(null);
  const [lastUserPrompt, setLastUserPrompt] = useState('');
  const [resultData, setResultData] = useState<AiChatResponseDto | null>(null);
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
              coverImageUrl?: string | null;
              thumbnailUrl?: string | null;
            };
            return {
              id: v.id || '',
              slug: v.slug || '',
              name: v.name || '',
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
      image: v.hero_image || DEFAULT_HERO_IMG,
    }));
  }, [villageOptions, mockVillages]);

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
          intake: overrideIntake,
          history: prevHistory.slice(-4),
        });

        setResultData(res);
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

    const intakePayload = {
      departureLocation: departureLocation.trim() || undefined,
      startTime: startTime.trim() || undefined,
      endTime: endTime.trim() || undefined,
      participantsCount,
      budget: finalBudget === 'Linh hoạt' ? 'Linh hoạt' : finalBudget,
      transportMode,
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
    const prompt = `Lên lịch trình tối ưu lộ trình${departStr} đi ${selectedVillage.name} (${finalDuration}, ${startTime}-${endTime}, ${participantsCount} người, phương tiện ${transportMode})${budgetStr}${interestStr}.`;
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

  const handleSaveItinerary = () => {
    if (!resultData || isSaving) return;
    requireAuth(
      'Đăng nhập để lưu lịch trình yêu thích vào mục Lịch trình của tôi.',
      async () => {
        if (savedItineraryId) {
          router.push('/profile/itineraries' as never);
          return;
        }
        setIsSaving(true);
        try {
          const parsedBudget = Number(
            (customBudget.trim() || budget).replace(/[^\d]/g, ''),
          );
          const created = await ItineraryService.save({
            title: `Lịch trình ${resultData.villages[0]?.name || selectedVillage.name} (${customDuration.trim() || duration})`,
            description: resultData.reply,
            region: resultData.villages[0]?.region ?? undefined,
            durationDays: (customDuration.trim() || duration).includes('3')
              ? 3
              : (customDuration.trim() || duration).includes('2')
                ? 2
                : 1,
            estimatedBudget:
              Number.isFinite(parsedBudget) && parsedBudget > 0
                ? parsedBudget
                : undefined,
            scheduleData: resultData.itinerary,
          });
          setSavedItineraryId(created.id);
          showToast('Đã lưu vào Lịch trình của tôi!');
        } catch {
          showToast('Không thể lưu lịch trình. Vui lòng thử lại.');
        } finally {
          setIsSaving(false);
        }
      },
    );
  };

  const handleShare = async () => {
    if (!resultData) return;
    const shareText = [
      `Lịch trình ${selectedVillage.name} (${duration})`,
      ...resultData.itinerary.map(
        (s) => `• ${s.label} (${s.timeRange}): ${s.activity}`,
      ),
    ].join('\n');

    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.writeText
    ) {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch {
        // Ignore clipboard errors gracefully
      }
    }
    showToast('Đã sao chép lịch trình');
  };

  const activeHeroImage = selectedVillage.image || DEFAULT_HERO_IMG;
  const activeEstimatedCost =
    resultData?.villages?.[0]?.estimatedCost !== null &&
    resultData?.villages?.[0]?.estimatedCost !== undefined
      ? `~${Number(resultData.villages[0].estimatedCost).toLocaleString('vi-VN')}đ`
      : budget === 'Linh hoạt'
      ? 'Linh hoạt'
      : budget.replace('≤ ', '~');

  // =========================================================================
  // STEP 1: FORM CHỌN SỞ THÍCH (HÌNH BÊN TRÁI)
  // =========================================================================
  if (step === 'form') {
    return (
      <HeritageMobileCanvas showTopClouds showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <ScrollView contentContainerStyle={styles.formScroll}>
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
              {/* Điểm đến */}
              <Pressable
                accessibilityRole="button"
                onPress={() => setPickerVisible(true)}
                style={styles.formRow}
              >
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="location-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>Điểm đến</Text>
                </View>
                <View style={styles.rowRight}>
                  <Text style={styles.rowValue} numberOfLines={1}>
                    {selectedVillage.name}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={17}
                    color={colors.text.secondary}
                  />
                </View>
              </Pressable>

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
                  {DEPARTURE_PRESETS.map((city) => {
                    const active = departureLocation.trim() === city;
                    return (
                      <Pressable
                        key={city}
                        onPress={() => setDepartureLocation(city)}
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
                  onChangeText={setDepartureLocation}
                  placeholder="Nhập điểm xuất phát (vd: Quận 1 TP.HCM, Hoàn Kiếm...)"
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

              {/* Phương tiện di chuyển */}
              <View style={styles.formBlock}>
                <View style={styles.rowLeft}>
                  <Ionicons
                    name="car-outline"
                    size={19}
                    color={colors.brand.deepGreen}
                  />
                  <Text style={styles.rowLabel}>Phương tiện di chuyển</Text>
                </View>
                <View style={styles.chipWrap}>
                  {TRANSPORT_OPTIONS.map((mode) => {
                    const active = transportMode === mode;
                    return (
                      <Pressable
                        key={mode}
                        onPress={() => setTransportMode(mode)}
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
                {availableVillages.filter((v) => UUID_REGEX.test(v.id)).length >
                  1 && (
                  <View style={styles.chipWrap}>
                    {availableVillages
                      .filter(
                        (v) =>
                          UUID_REGEX.test(v.id) &&
                          v.id !== selectedVillage.id,
                      )
                      .slice(0, 5)
                      .map((v) => {
                        const active = extraVillageIds.includes(v.id);
                        return (
                          <Pressable
                            key={v.id}
                            onPress={() => toggleExtraVillage(v.id)}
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
                                + {v.name}
                              </Text>
                            </View>
                          </Pressable>
                        );
                      })}
                  </View>
                )}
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
              accessibilityLabel="Quay lại chọn lại sở thích"
              onPress={() => setStep('form')}
              style={styles.backBtn}
            >
              <Ionicons
                name="chevron-back"
                size={22}
                color={colors.brand.deepGreen}
              />
            </Pressable>
            <View style={styles.headerTitleRow}>
              <Ionicons name="sparkles" size={18} color={colors.brand.gold} />
              <Text style={styles.resultHeaderTitle}>Trợ lý AI Làng nghề</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.resultScroll}
            keyboardShouldPersistTaps="handled"
          >
            {/* User Prompt Bubble */}
            {lastUserPrompt ? (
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
                <View style={styles.aiReplyBubble}>
                  <Ionicons
                    name="sparkles"
                    size={16}
                    color={colors.brand.gold}
                  />
                  <Text style={styles.aiReplyText}>{resultData.reply}</Text>
                </View>

                <View style={styles.itineraryCard}>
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
                    {resultData.routeSummary ? (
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
                    <Text style={styles.cardHeading}>Lịch trình chi tiết</Text>

                    <View style={styles.timeline}>
                      {resultData.itinerary.map((slot, idx) => (
                        <View
                          key={`${slot.period}-${idx}`}
                          style={styles.timelineItem}
                        >
                          <View style={styles.timelineRail}>
                            <View style={styles.timelineDot} />
                            {idx < resultData.itinerary.length - 1 && (
                              <View style={styles.timelineLine} />
                            )}
                          </View>

                          <View style={styles.timelineContent}>
                            <View style={styles.timeBadge}>
                              <Text style={styles.timeBadgeText}>
                                {slot.timeRange}
                              </Text>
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
                          </View>
                        </View>
                      ))}
                    </View>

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
                    <View style={styles.actionRow}>
                      <Pressable
                        onPress={() => router.push('/(tabs)/map')}
                        style={styles.actionSlot}
                      >
                        <View style={styles.actionBtnOutline}>
                          <Ionicons
                            name="map-outline"
                            size={15}
                            color={colors.brand.deepGreen}
                          />
                          <Text style={styles.actionBtnOutlineText}>
                            Xem bản đồ
                          </Text>
                        </View>
                      </Pressable>

                      <Pressable
                        disabled={isSaving}
                        onPress={handleSaveItinerary}
                        style={styles.actionSlot}
                      >
                        <View style={styles.actionBtnPrimary}>
                          <Ionicons
                            name={
                              savedItineraryId ? 'bookmark' : 'bookmark-outline'
                            }
                            size={15}
                            color={colors.surface.white}
                          />
                          <Text style={styles.actionBtnPrimaryText}>
                            {isSaving
                              ? 'Đang lưu...'
                              : savedItineraryId
                                ? 'Đã lưu ✓'
                                : 'Lưu lịch trình'}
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
                            size={15}
                            color={colors.brand.deepGreen}
                          />
                          <Text style={styles.actionBtnOutlineText}>
                            Chia sẻ
                          </Text>
                        </View>
                      </Pressable>
                    </View>
                  </View>
                </View>

                {/* Quick Refinement Chips (AV-22) */}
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
                      prompt:
                        'Thêm 1 hoạt động trải nghiệm văn hóa vào lịch trình',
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
                      onPress={() => handleRefine(chip.prompt)}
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
              </>
            )}
          </ScrollView>

          {/* Bottom Refinement Composer (AV-22) */}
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
    height: 38,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: '#D8CEAF',
    backgroundColor: colors.surface.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 8,
  },
  actionBtnOutlineText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  actionBtnPrimary: {
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 8,
  },
  actionBtnPrimaryText: {
    fontSize: 11.5,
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
});
