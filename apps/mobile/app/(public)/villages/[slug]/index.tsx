import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import * as Clipboard from 'expo-clipboard';
import * as ExpoLinking from 'expo-linking';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
  GoldPillButton,
  PrimaryButton,
  SecondaryButton,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { PostService } from '@/services/api/post.service';
import {
  VillageService,
  type CraftVillageDetailDto,
  type TaggedCommunityPostDto,
} from '@/services/api/village.service';
import { safeBack } from '@/utils/navigation';

const REGION_LABEL: Record<string, string> = {
  NORTH: 'Miền Bắc',
  CENTRAL: 'Miền Trung',
  SOUTH: 'Miền Nam',
  bac: 'Miền Bắc',
  trung: 'Miền Trung',
  nam: 'Miền Nam',
};

function formatDuration(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return 'Đang cập nhật';
  if (minutes < 60) return `${minutes} phút tham quan & trải nghiệm`;
  const hours = Math.round((minutes / 60) * 10) / 10;
  return `${hours} giờ tham quan & trải nghiệm`;
}

function formatEstimatedCost(cost?: string | number | null): string {
  if (cost === null || cost === undefined || cost === '') return 'Đang cập nhật';
  const num = Number(cost);
  if (Number.isFinite(num)) {
    return `~${num.toLocaleString('vi-VN')}đ / người (tham khảo)`;
  }
  return `${cost} (tham khảo)`;
}

function formatViewCount(count: number): string {
  return `${Math.max(0, count).toLocaleString('vi-VN')} lượt xem`;
}

export default function VillageDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const {
    villages,
    publicArtisans,
    glossary,
    user,
    isAuthenticated,
    requireAuth,
    toggleSaveVillage,
  } = useMobileStore();

  const mockVillage = villages.find((v) => v.slug === slug) ?? villages[0];

  const [apiVillage, setApiVillage] = useState<CraftVillageDetailDto | null>(null);
  const [viewCount, setViewCount] = useState<number>(1420);
  const [isSavedOverride, setIsSavedOverride] = useState<boolean | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [postsState, setPostsState] = useState<'loading' | 'loaded' | 'empty' | 'error'>(
    'loading'
  );
  const [taggedPosts, setTaggedPosts] = useState<TaggedCommunityPostDto[]>([]);

  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'process'>(
    'overview'
  );
  const [glossaryEnabled, setGlossaryEnabled] = useState(true);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);

  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [loginPromptVisible, setLoginPromptVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [shareFallbackUrl, setShareFallbackUrl] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const viewIncrementedRef = useRef<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadTaggedPosts = useCallback(async (villageId: string, _useMock = false) => {
    setPostsState('loading');
    try {
      const items = await VillageService.getTaggedPostsByVillage(villageId, 1, 10);
      setTaggedPosts(items);
      setPostsState(items.length > 0 ? 'loaded' : 'empty');
    } catch {
      setPostsState('error');
    }
  }, []);

  useEffect(() => {
    let active = true;
    const targetSlug = slug || mockVillage?.slug;
    if (!targetSlug) return;

    (async () => {
      try {
        let detail = await VillageService.getCraftVillageDetail(targetSlug).catch(
          () => null
        );
        if (!detail && !targetSlug.startsWith('lang-')) {
          detail = await VillageService.getCraftVillageDetail(
            `lang-${targetSlug}`
          ).catch(() => null);
        }
        if (!active) return;

        if (detail) {
          setApiVillage(detail);
          setViewCount(detail.viewCount ?? 0);

          if (viewIncrementedRef.current !== detail.id) {
            viewIncrementedRef.current = detail.id;
            VillageService.incrementVillageView(detail.id)
              .then((res) => {
                if (active && typeof res?.viewCount === 'number') {
                  setViewCount(res.viewCount);
                }
              })
              .catch(() => {
                // Non-blocking per US-AV3-001-003 BR-04
              });
          }

          await loadTaggedPosts(detail.id, false);
          return;
        }
      } catch {
        // Fallback to local mock data so screen renders seamlessly offline
      }

      if (!active) return;
      setApiVillage(null);
      await loadTaggedPosts(mockVillage.id, true);
    })();

    return () => {
      active = false;
    };
  }, [slug, mockVillage?.slug, mockVillage?.id, loadTaggedPosts]);

  useEffect(() => {
    if (!isAuthenticated || !apiVillage?.id) return;
    let active = true;
    void PostService.getCraftVillageBookmarkStatus(apiVillage.id)
      .then((result) => {
        if (active) setIsSavedOverride(result.is_bookmarked);
      })
      .catch(() => {
        if (active) setIsSavedOverride(null);
      });
    return () => {
      active = false;
    };
  }, [apiVillage?.id, isAuthenticated]);

  const villageId = apiVillage?.id ?? mockVillage.id;
  const villageSlug = apiVillage?.slug ?? mockVillage.slug;
  const villageName = apiVillage?.name ?? mockVillage.name;
  const coverImage =
    apiVillage?.coverImageUrl ?? apiVillage?.thumbnailUrl ?? mockVillage.hero_image;
  const isVerified = apiVillage ? apiVillage.isVerified : true;
  const addressText =
    apiVillage?.address ?? `${mockVillage.district}, ${mockVillage.province}`;
  const regionLabel =
    REGION_LABEL[apiVillage?.region ?? mockVillage.region] ?? 'Việt Nam';
  const openingHours = apiVillage?.openingHours?.trim() || '08:00 – 17:30 hằng ngày';
  const suggestedDuration = apiVillage
    ? formatDuration(apiVillage.visitDurationMinutes)
    : '2 – 3 giờ tham quan & trải nghiệm';
  const estimatedCost = apiVillage
    ? formatEstimatedCost(apiVillage.estimatedCost)
    : 'Đang cập nhật';

  const apiExperiences = apiVillage?.experiences;
  const overviewText =
    apiVillage?.description?.trim() ||
    apiVillage?.shortDescription?.trim() ||
    mockVillage.overview ||
    'Thông tin chi tiết đang được cập nhật.';
  const culturalMeaningText =
    apiVillage?.shortDescription?.trim() || mockVillage.cultural_meaning || '';
  const historyItems = useMemo(() => {
    if (mockVillage.history_timeline.length > 0) {
      return mockVillage.history_timeline;
    }
    const raw = apiVillage?.history?.trim();
    if (!raw) return [];
    return raw
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => ({
        id: `api-hist-${idx}`,
        era: `Giai đoạn ${idx + 1}`,
        title: villageName,
        description: line,
      }));
  }, [apiVillage?.history, mockVillage.history_timeline, villageName]);
  const craftSteps = useMemo(() => {
    if (apiExperiences && apiExperiences.length > 0) {
      return apiExperiences.map((exp, idx) => ({
        id: exp.id,
        short_label: exp.title,
        title: `Bước ${idx + 1}: ${exp.title}`,
        description:
          exp.description?.trim() ||
          `Trải nghiệm thực tế công đoạn ${exp.title} tại ${villageName}.`,
        media_url: exp.imageUrl || coverImage,
        attribution_name: 'Tư liệu di sản Apex Culture',
      }));
    }
    return mockVillage.craft_steps;
  }, [apiExperiences, coverImage, mockVillage.craft_steps, villageName]);
  const experienceChips = useMemo(() => {
    if (apiExperiences && apiExperiences.length > 0) {
      return apiExperiences.map((exp) => ({
        id: exp.id,
        title: exp.title,
      }));
    }
    return mockVillage.craft_steps.map((step) => ({
      id: step.id,
      title: step.short_label,
    }));
  }, [apiExperiences, mockVillage.craft_steps]);

  const isSaved =
    isSavedOverride !== null
      ? isSavedOverride
      : user.saved_village_ids.includes(villageId) ||
        user.saved_village_ids.includes(mockVillage.id);

  const villageTerms = glossary.filter((g) => g.village_id === mockVillage.id);
  const villageArtisans = publicArtisans.filter((a) => a.village_id === mockVillage.id);
  const activeTerm = villageTerms.find((t) => t.id === selectedTermId) ?? villageTerms[0];

  const handleSaveToggle = async () => {
    if (isSaving) return;

    if (!isAuthenticated) {
      setLoginPromptVisible(true);
      return;
    }

    const previousSaved = isSaved;
    setIsSaving(true);
    setIsSavedOverride(!previousSaved);

    try {
      if (apiVillage) {
        const result = await PostService.toggleBookmark('CRAFT_VILLAGE', apiVillage.id);
        setIsSavedOverride(result.is_bookmarked);
      } else {
        toggleSaveVillage(mockVillage.id);
        setIsSavedOverride(!previousSaved);
      }
      showToast(!previousSaved ? 'Đã lưu làng nghề' : 'Đã bỏ lưu làng nghề');
    } catch {
      setIsSavedOverride(previousSaved);
      showToast('Không thể cập nhật trạng thái lưu. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    const shareUrl =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? `${window.location.origin}/villages/${encodeURIComponent(villageSlug)}`
        : ExpoLinking.createURL(`/villages/${encodeURIComponent(villageSlug)}`);
    try {
      await Clipboard.setStringAsync(shareUrl);
    } catch {
      setShareFallbackUrl(shareUrl);
    }
    showToast('Đã sao chép liên kết');
  };

  return (
    <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Hero Cover Image matching mobile-village-detail.png prototype */}
          <View style={styles.heroWrap}>
            <Image source={{ uri: coverImage }} style={styles.heroImg} />
            <View style={styles.heroScrim} />

            <View style={styles.heroTopBtns}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
                onPress={() => safeBack(router)}
                style={styles.roundBtn}
              >
                <Ionicons name="chevron-back" size={22} color={colors.brand.deepGreen} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Chia sẻ liên kết làng nghề"
                onPress={handleShare}
                style={styles.roundBtn}
              >
                <Ionicons
                  name="share-social-outline"
                  size={20}
                  color={colors.brand.deepGreen}
                />
              </Pressable>
            </View>

            <View style={styles.heroOverlayBottom}>
              <View style={styles.badgeRow}>
                {isVerified && (
                  <View style={styles.verifiedBadge}>
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={colors.brand.jadeGreen}
                    />
                    <Text style={styles.verifiedBadgeText}>Đã xác thực</Text>
                  </View>
                )}
                <View style={styles.viewBadge}>
                  <Ionicons name="eye-outline" size={13} color={colors.surface.white} />
                  <Text style={styles.viewBadgeText}>{formatViewCount(viewCount)}</Text>
                </View>
              </View>

              <Text style={styles.heroTitle}>{villageName}</Text>

              <View style={styles.heroLocRow}>
                <Ionicons name="location" size={15} color={colors.brand.gold} />
                <Text style={styles.heroLocText} numberOfLines={1}>
                  {addressText} • {regionLabel}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.content}>
            {/* 2 Quick-Action Pill Buttons (US-AV3-001-002) */}
            <View style={styles.quickActionRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Lên lịch trình với AI"
                onPress={() =>
                  router.push({
                    pathname: '/ai-planner',
                    params: {
                      villageId: apiVillage?.id ?? '',
                      villageName,
                      villageSlug,
                      villageImage: coverImage,
                      villageProvince: apiVillage?.province ?? '',
                    },
                  } as never)
                }
                style={styles.quickActionSlot}
              >
                <View style={styles.aiActionBtn}>
                  <Ionicons name="sparkles" size={16} color={colors.surface.white} />
                  <Text style={styles.aiActionText} numberOfLines={1}>
                    Lên lịch trình với AI
                  </Text>
                </View>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isSaved ? 'Đã lưu' : 'Lưu làng nghề'}
                disabled={isSaving}
                onPress={handleSaveToggle}
                style={styles.quickActionSlot}
              >
                <View
                  style={[
                    styles.saveActionBtn,
                    isSaved && styles.saveActionBtnActive,
                    isSaving && styles.btnDisabled,
                  ]}
                >
                  {isSaving ? (
                    <ActivityIndicator size="small" color={colors.brand.jadeGreen} />
                  ) : (
                    <Ionicons
                      name={isSaved ? 'bookmark' : 'bookmark-outline'}
                      size={16}
                      color={isSaved ? colors.brand.jadeGreen : colors.brand.deepGreen}
                    />
                  )}
                  <Text style={styles.saveActionText} numberOfLines={1}>
                    {isSaved ? 'Đã lưu' : 'Lưu làng nghề'}
                  </Text>
                </View>
              </Pressable>
            </View>

            {/* Card 1: Thông tin chuẩn bị chuyến đi (US-AV3-001-001) */}
            <View style={styles.infoCard}>
              <Text style={styles.cardHeading}>Thông tin chuẩn bị chuyến đi</Text>

              <View style={styles.metaRow}>
                <Ionicons name="time-outline" size={17} color={colors.brand.jadeGreen} />
                <Text style={styles.metaText}>
                  <Text style={styles.metaLabel}>Giờ mở cửa: </Text>
                  {openingHours}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Ionicons
                  name="hourglass-outline"
                  size={17}
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.metaText}>
                  <Text style={styles.metaLabel}>Thời lượng gợi ý: </Text>
                  {suggestedDuration}
                </Text>
              </View>

              <View style={styles.metaRow}>
                <Ionicons name="cash-outline" size={17} color={colors.brand.jadeGreen} />
                <Text style={styles.metaText}>
                  <Text style={styles.metaLabel}>Chi phí tham khảo: </Text>
                  {estimatedCost}
                </Text>
              </View>

              <View style={styles.expBlock}>
                <View style={styles.metaRow}>
                  <Ionicons
                    name="color-palette-outline"
                    size={17}
                    color={colors.brand.jadeGreen}
                  />
                  <Text style={styles.metaLabel}>Hoạt động trải nghiệm:</Text>
                </View>

                {experienceChips.length > 0 ? (
                  <View style={styles.chipWrap}>
                    {experienceChips.map((chip) => (
                      <View key={chip.id} style={styles.expChip}>
                        <Text style={styles.expChipText}>{chip.title}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.mutedText}>
                    Đang cập nhật hoạt động trải nghiệm
                  </Text>
                )}
              </View>
            </View>

            {/* Card 2: Lịch sử làng nghề */}
            <View style={styles.infoCard}>
              <Text style={styles.cardHeading}>Lịch sử làng nghề</Text>
              {apiVillage?.history ? (
                <Text style={styles.bodyText}>{apiVillage.history}</Text>
              ) : (
                <View style={styles.timelineList}>
                  {mockVillage.history_timeline.map((m, idx) => (
                    <View key={m.id} style={styles.timelineItem}>
                      <View style={styles.timelineRail}>
                        <View style={styles.timelineDot} />
                        {idx < mockVillage.history_timeline.length - 1 && (
                          <View style={styles.timelineLine} />
                        )}
                      </View>
                      <View style={styles.timelineContent}>
                        <Text style={styles.eraLabel}>{m.era}</Text>
                        <Text style={styles.bodyText}>{m.description}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Real Cloudinary Images & YouTube Videos from DB */}
            {apiVillage?.media && apiVillage.media.length > 0 && (
              <View style={styles.communitySection}>
                {apiVillage.media.some((m) => m.mediaType === 'IMAGE') && (
                  <View style={{ gap: 8 }}>
                    <Text style={styles.secHeading}>
                      Hình ảnh tư liệu (
                      {
                        apiVillage.media.filter((m) => m.mediaType === 'IMAGE')
                          .length
                      }
                      )
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 10 }}
                    >
                      {apiVillage.media
                        .filter((m) => m.mediaType === 'IMAGE')
                        .map((img) => (
                          <Pressable
                            key={img.id}
                            onPress={() => void ExpoLinking.openURL(img.url)}
                            style={styles.galleryCard}
                          >
                            <Image
                              source={{ uri: img.thumbnailUrl || img.url }}
                              style={styles.galleryImg}
                              resizeMode="cover"
                            />
                            {img.caption ? (
                              <Text
                                style={styles.galleryCaption}
                                numberOfLines={1}
                              >
                                {img.caption}
                              </Text>
                            ) : null}
                          </Pressable>
                        ))}
                    </ScrollView>
                  </View>
                )}

                {apiVillage.media.some((m) => m.mediaType === 'VIDEO') && (
                  <View style={{ gap: 8, marginTop: 6 }}>
                    <Text style={styles.secHeading}>
                      Video giới thiệu (
                      {
                        apiVillage.media.filter((m) => m.mediaType === 'VIDEO')
                          .length
                      }
                      )
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 10 }}
                    >
                      {apiVillage.media
                        .filter((m) => m.mediaType === 'VIDEO')
                        .map((vid) => (
                          <Pressable
                            key={vid.id}
                            onPress={() => void ExpoLinking.openURL(vid.url)}
                            style={styles.videoCard}
                          >
                            <View style={styles.videoThumbWrap}>
                              <Image
                                source={{ uri: vid.thumbnailUrl || vid.url }}
                                style={styles.videoThumb}
                                resizeMode="cover"
                              />
                              <View style={styles.playOverlay}>
                                <Ionicons
                                  name="play-circle"
                                  size={34}
                                  color="#FFFFFF"
                                />
                              </View>
                            </View>
                            <Text style={styles.videoTitle} numberOfLines={2}>
                              {vid.title || vid.caption || 'Video làng nghề'}
                            </Text>
                            {vid.licenseCredit ? (
                              <Text style={styles.videoMeta} numberOfLines={1}>
                                {vid.licenseCredit}
                              </Text>
                            ) : null}
                          </Pressable>
                        ))}
                    </ScrollView>
                  </View>
                )}
              </View>
            )}

            {/* Section 3: Chia sẻ từ cộng đồng (US-AV3-001-003) */}
            <View style={styles.communitySection}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <Text style={styles.secHeading}>
                  Chia sẻ từ cộng đồng ({taggedPosts.length})
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Đăng bài viết về làng nghề này"
                  onPress={() => {
                    requireAuth(
                      'Đăng nhập để chia sẻ bài viết và trải nghiệm về làng nghề này.',
                      () =>
                        router.push({
                          pathname: '/posts/create',
                          params: { villageId },
                        }),
                    );
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4,
                    backgroundColor: colors.brand.jadeGreen,
                    paddingHorizontal: 12,
                    paddingVertical: 7,
                    borderRadius: radii.pill,
                  }}
                >
                  <Ionicons
                    name="add"
                    size={16}
                    color={colors.surface.white}
                  />
                  <Text
                    style={{
                      color: colors.surface.white,
                      fontSize: 12.5,
                      fontWeight: '700',
                    }}
                  >
                    Đăng bài
                  </Text>
                </Pressable>
              </View>

              {postsState === 'loading' && (
                <View style={styles.skeletonCard}>
                  <View style={styles.skeletonLineShort} />
                  <View style={styles.skeletonBodyRow}>
                    <View style={styles.skeletonThumb} />
                    <View style={{ flex: 1, gap: 8 }}>
                      <View style={styles.skeletonLineFull} />
                      <View style={styles.skeletonLineShort} />
                    </View>
                  </View>
                </View>
              )}

              {postsState === 'empty' && (
                <View style={styles.emptyCard}>
                  <Ionicons
                    name="chatbubbles-outline"
                    size={26}
                    color={colors.text.secondary}
                  />
                  <Text style={styles.mutedText}>
                    Chưa có bài viết cộng đồng nào về làng nghề này.
                  </Text>
                </View>
              )}

              {postsState === 'error' && (
                <View style={styles.emptyCard}>
                  <Text style={styles.errorText}>Không thể tải bài viết cộng đồng.</Text>
                  <GoldPillButton
                    label="Thử lại"
                    iconLeft="refresh"
                    onPress={() => loadTaggedPosts(villageId, !apiVillage)}
                  />
                </View>
              )}

              {postsState === 'loaded' &&
                taggedPosts.map((post) => {
                  const thumbUrl = post.media?.[0]?.url;
                  return (
                    <Pressable
                      key={post.id}
                      onPress={() => router.push(`/posts/${post.id}` as never)}
                      style={styles.postCard}
                    >
                      <View style={styles.postAuthorRow}>
                        {post.author.avatarUrl ? (
                          <Image
                            source={{ uri: post.author.avatarUrl }}
                            style={styles.postAvatar}
                          />
                        ) : (
                          <View style={styles.postAvatarFallback}>
                            <Ionicons
                              name="person"
                              size={14}
                              color={colors.brand.jadeGreen}
                            />
                          </View>
                        )}
                        <Text style={styles.postAuthorName}>{post.author.fullName}</Text>
                        {post.author.isVerifiedArtisan && (
                          <View style={styles.artisanBadge}>
                            <Ionicons name="star" size={11} color={colors.brand.gold} />
                            <Text style={styles.artisanBadgeText}>
                              Nghệ nhân xác thực
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.postBodyRow}>
                        {thumbUrl && (
                          <Image source={{ uri: thumbUrl }} style={styles.postThumb} />
                        )}
                        <View style={styles.postContentCol}>
                          <Text style={styles.postTitle} numberOfLines={2}>
                            {post.title}
                          </Text>
                          <View style={styles.postStatsRow}>
                            <Ionicons
                              name="heart"
                              size={13}
                              color={colors.text.secondary}
                            />
                            <Text style={styles.postStatText}>{post.likesCount}</Text>
                            <Text style={styles.postStatDot}>•</Text>
                            <Ionicons
                              name="chatbubble"
                              size={12}
                              color={colors.text.secondary}
                            />
                            <Text style={styles.postStatText}>{post.commentsCount}</Text>
                          </View>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
            </View>

            {/* Preserved existing Heritage UX/UI Sections */}
            {craftSteps.length > 0 && (
              <View style={styles.miniProcessBlock}>
                <Text style={styles.secHeading}>Quy trình chế tác</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.arrowFlowRow}
                >
                  {craftSteps.map((st, idx) => (
                    <React.Fragment key={st.id}>
                      <Pressable
                        onPress={() => setActiveTab('process')}
                        style={styles.miniStepCard}
                      >
                        <Image
                          source={{ uri: st.media_url }}
                          style={styles.miniStepImg}
                        />
                        <Text style={styles.miniStepLabel} numberOfLines={2}>
                          {st.short_label}
                        </Text>
                      </Pressable>
                      {idx < craftSteps.length - 1 && (
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={colors.brand.jadeGreen}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </ScrollView>
              </View>
            )}

            <View style={styles.tabRow}>
              {(
                [
                  ['overview', 'Tổng quan'],
                  ['history', 'Mốc thời gian'],
                  ['process', 'Công đoạn'],
                ] as const
              ).map(([key, label]) => (
                <Pressable
                  key={key}
                  onPress={() => setActiveTab(key)}
                  style={[styles.subTab, activeTab === key && styles.subTabActive]}
                >
                  <Text
                    style={[
                      styles.subTabText,
                      activeTab === key && styles.subTabTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {villageTerms.length > 0 && (
              <View style={styles.glossaryBar}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.glossaryBarTitle}>
                    Chế độ giải thích thuật ngữ nghề
                  </Text>
                  <Text style={styles.glossaryBarSub}>
                    Chạm từ khóa để xem giải nghĩa nhanh
                  </Text>
                </View>
                <Switch
                  value={glossaryEnabled}
                  onValueChange={setGlossaryEnabled}
                  trackColor={{
                    false: colors.border.subtle,
                    true: colors.brand.jadeGreen,
                  }}
                  thumbColor={colors.surface.white}
                />
              </View>
            )}

            {glossaryEnabled && villageTerms.length > 0 && (
              <View style={styles.tooltipBox}>
                <View style={styles.termChips}>
                  {villageTerms.map((t) => (
                    <Pressable
                      key={t.id}
                      onPress={() => setSelectedTermId(t.id)}
                      style={[
                        styles.termChip,
                        activeTerm?.id === t.id && styles.termChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.termChipText,
                          activeTerm?.id === t.id && {
                            color: colors.surface.white,
                          },
                        ]}
                      >
                        {t.term}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                {activeTerm && (
                  <Text style={styles.tooltipDef}>
                    <Text style={{ fontWeight: '700' }}>{activeTerm.term}: </Text>
                    {activeTerm.definition}
                  </Text>
                )}
              </View>
            )}

            {activeTab === 'overview' && (
              <View style={styles.section}>
                <Text style={styles.bodyText}>{overviewText}</Text>
                {culturalMeaningText ? (
                  <View style={styles.quoteBox}>
                    <Text style={styles.quoteText}>{culturalMeaningText}</Text>
                  </View>
                ) : null}
                {villageArtisans.length > 0 && (
                  <View style={{ gap: 8 }}>
                    <Text style={styles.secHeading}>Chủ thể di sản tiêu biểu</Text>
                    {villageArtisans.map((art) => (
                      <Pressable
                        key={art.id}
                        onPress={() => router.push(`/artisans/${art.id}`)}
                        style={styles.artisanCard}
                      >
                        <Image
                          source={{ uri: art.avatar_url }}
                          style={styles.artisanThumb}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.artisanName}>{art.attribution_name}</Text>
                          <Text style={styles.artisanMeta}>
                            {art.honorific_title} · {art.years_of_craft}+ năm kinh nghiệm
                          </Text>
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={colors.brand.jadeGreen}
                        />
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            )}

            {activeTab === 'history' && (
              <View style={styles.section}>
                {historyItems.length > 0 ? (
                  historyItems.map((m) => (
                    <View key={m.id} style={styles.timelineItem}>
                      <View style={styles.timelineDot} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.eraLabel}>
                          {m.era}: {m.title}
                        </Text>
                        <Text style={styles.bodyText}>{m.description}</Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={styles.mutedText}>
                    Thông tin lịch sử làng nghề đang được cập nhật.
                  </Text>
                )}
              </View>
            )}

            {activeTab === 'process' && (
              <View style={styles.section}>
                {craftSteps.length > 0 ? (
                  craftSteps.map((step) => (
                    <View key={step.id} style={styles.stepCard}>
                      <Image source={{ uri: step.media_url }} style={styles.stepImg} />
                      <View style={styles.stepBody}>
                        <Text style={styles.stepTitle}>{step.title}</Text>
                        <Text style={styles.bodyText}>{step.description}</Text>
                        <Text style={styles.attribution}>
                          Tư liệu: {step.attribution_name}
                        </Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={styles.mutedText}>
                    Quy trình chế tác đang được cập nhật.
                  </Text>
                )}
              </View>
            )}

            <View style={styles.citationBox}>
              <Text style={styles.citationHeading}>
                Nguồn tư liệu & Trích dẫn học thuật
              </Text>
              {mockVillage.sources.map((s) => (
                <Text key={s.id} style={styles.citationLine}>
                  • {s.title} — {s.publisher} ({s.year})
                </Text>
              ))}
            </View>

            <View style={{ gap: 10, marginTop: 4 }}>
              <SecondaryButton
                label="Xem bản đồ làng nghề"
                onPress={() => router.push('/(tabs)/map')}
              />
              <PrimaryButton
                label="Lên lịch trình trải nghiệm với AI"
                iconRight="sparkles-outline"
                onPress={() => setAiModalVisible(true)}
              />
            </View>
          </View>
        </ScrollView>

        {/* Non-blocking Toast */}
        {toastMessage && (
          <View style={styles.toast} pointerEvents="none">
            <Ionicons name="checkmark-circle" size={18} color={colors.brand.gold} />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        )}

        <Modal
          transparent
          visible={shareFallbackUrl !== null}
          animationType="fade"
          onRequestClose={() => setShareFallbackUrl(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Sao chép liên kết</Text>
              <TextInput
                accessibilityLabel="Liên kết làng nghề"
                editable={false}
                selectTextOnFocus
                value={shareFallbackUrl ?? ''}
                style={styles.shareUrl}
              />
              <SecondaryButton label="Đóng" onPress={() => setShareFallbackUrl(null)} />
            </View>
          </View>
        </Modal>

        {/* AI Trip Planner Context Handoff Modal */}
        <Modal
          visible={aiModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setAiModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Ionicons name="sparkles" size={20} color={colors.brand.jadeGreen} />
                <Text style={styles.modalTitle}>Lên lịch trình với AI</Text>
              </View>
              <Text style={styles.bodyText}>
                Đã nạp sẵn ngữ cảnh làng nghề{' '}
                <Text style={{ fontWeight: '700' }}>{villageName}</Text> cho trợ lý AI
                Trip Planner:
              </Text>
              <View style={styles.contextPreview}>
                <Text style={styles.contextLine}>• Địa chỉ: {addressText}</Text>
                <Text style={styles.contextLine}>• Vùng miền: {regionLabel}</Text>
                <Text style={styles.contextLine}>• Giờ mở cửa: {openingHours}</Text>
                <Text style={styles.contextLine}>• Thời lượng: {suggestedDuration}</Text>
                <Text style={styles.contextLine}>• Chi phí: {estimatedCost}</Text>
              </View>
              <PrimaryButton label="Đóng" onPress={() => setAiModalVisible(false)} />
            </View>
          </View>
        </Modal>

        {/* Guest Login Prompt Modal (US-AV3-001-002 BR-04) */}
        <Modal
          visible={loginPromptVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setLoginPromptVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Đăng nhập để lưu làng nghề</Text>
              <Text style={styles.bodyText}>
                Hãy đăng nhập để lưu{' '}
                <Text style={{ fontWeight: '700' }}>{villageName}</Text> vào danh sách yêu
                thích trong hồ sơ cá nhân.
              </Text>
              <View style={{ gap: 8 }}>
                <PrimaryButton
                  label="Đăng nhập"
                  onPress={() => {
                    setLoginPromptVisible(false);
                    router.push({
                      pathname: '/(auth)/login',
                      params: { returnUrl: `/villages/${villageSlug}` },
                    });
                  }}
                />
                <SecondaryButton
                  label="Để sau"
                  onPress={() => setLoginPromptVisible(false)}
                />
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
  scroll: { paddingBottom: 80 },
  heroWrap: { height: 270, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  heroScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 150,
    backgroundColor: 'rgba(18, 49, 39, 0.72)',
  },
  heroTopBtns: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 253, 245, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SOFT_SHADOW,
  },
  heroOverlayBottom: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 16,
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EAF3EE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  verifiedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  viewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(18, 49, 39, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  viewBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.surface.white,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.surface.white,
    fontFamily: SERIF_FONT,
  },
  heroLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  heroLocText: {
    fontSize: 13,
    color: '#F5EFE0',
    fontWeight: '500',
    flex: 1,
  },
  content: { padding: 16, gap: 14 },
  quickActionRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 10,
  },
  quickActionSlot: {
    flex: 1,
  },
  aiActionBtn: {
    width: '100%',
    height: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    ...SOFT_SHADOW,
  },
  aiActionText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  saveActionBtn: {
    width: '100%',
    height: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
  },
  saveActionBtnActive: {
    backgroundColor: colors.brand.goldSoft,
    borderColor: colors.brand.jadeGreen,
  },
  saveActionText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  btnPressed: { opacity: 0.85 },
  btnDisabled: { opacity: 0.6 },
  infoCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 16,
    gap: 11,
    ...SOFT_SHADOW,
  },
  cardHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  metaText: {
    fontSize: 13.5,
    color: colors.text.primary,
    flex: 1,
    lineHeight: 20,
  },
  expBlock: { gap: 8, marginTop: 2 },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  expChip: {
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.md,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  expChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  mutedText: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  errorText: {
    fontSize: 13.5,
    color: colors.semantic.error,
    fontWeight: '600',
  },
  timelineList: { gap: 2 },
  timelineItem: { flexDirection: 'row', gap: 12 },
  timelineRail: { alignItems: 'center', width: 14 },
  timelineDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: colors.brand.gold,
    marginTop: 5,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.brand.jadeGreen,
    marginTop: 2,
    minHeight: 22,
  },
  timelineContent: { flex: 1, paddingBottom: 10 },
  eraLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginBottom: 2,
  },
  communitySection: { gap: 10 },
  galleryCard: {
    width: 190,
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  galleryImg: {
    width: 190,
    height: 120,
    backgroundColor: colors.surface.cream,
  },
  galleryCaption: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  videoCard: {
    width: 210,
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
    paddingBottom: 9,
  },
  videoThumbWrap: {
    width: 210,
    height: 118,
    backgroundColor: '#143025',
    position: 'relative',
  },
  videoThumb: {
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  videoTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    paddingHorizontal: 10,
    paddingTop: 8,
    lineHeight: 17,
  },
  videoMeta: {
    fontSize: 11,
    color: colors.text.secondary,
    paddingHorizontal: 10,
    paddingTop: 3,
  },
  secHeading: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  postCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 14,
    gap: 10,
    ...SOFT_SHADOW,
  },
  postAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  postAvatar: { width: 28, height: 28, borderRadius: 14 },
  postAvatarFallback: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface.parchment,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postAuthorName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  artisanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  artisanBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  postBodyRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  postThumb: { width: 76, height: 64, borderRadius: 12 },
  postContentCol: { flex: 1, gap: 6 },
  postTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.text.primary,
    lineHeight: 20,
  },
  postStatsRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  postStatText: { fontSize: 12.5, color: colors.text.secondary },
  postStatDot: { fontSize: 12, color: colors.text.secondary },
  skeletonCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  skeletonBodyRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  skeletonThumb: {
    width: 76,
    height: 64,
    borderRadius: 12,
    backgroundColor: colors.surface.parchment,
  },
  skeletonLineFull: {
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.surface.parchment,
    width: '90%',
  },
  skeletonLineShort: {
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.surface.parchment,
    width: '50%',
  },
  emptyCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  miniProcessBlock: { gap: 8, marginTop: 4 },
  arrowFlowRow: { alignItems: 'center', gap: 8 },
  miniStepCard: { alignItems: 'center', gap: 4, width: 92 },
  miniStepImg: { width: 90, height: 74, borderRadius: 16 },
  miniStepLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.subtle,
  },
  subTab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  subTabActive: {
    borderBottomWidth: 2.5,
    borderBottomColor: colors.brand.jadeGreen,
  },
  subTabText: { fontSize: 13.5, fontWeight: '600', color: colors.text.secondary },
  subTabTextActive: { color: colors.brand.jadeGreen },
  glossaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.parchment,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  glossaryBarTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  glossaryBarSub: { fontSize: 11.5, color: colors.text.secondary },
  tooltipBox: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 14,
    gap: 8,
    ...SOFT_SHADOW,
  },
  termChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  termChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.goldSoft,
  },
  termChipActive: { backgroundColor: colors.brand.jadeGreen },
  termChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  tooltipDef: { fontSize: 13, color: colors.text.primary, lineHeight: 19 },
  section: { gap: 12 },
  bodyText: { fontSize: 14, color: colors.text.primary, lineHeight: 21 },
  quoteBox: {
    backgroundColor: colors.surface.parchment,
    borderLeftWidth: 3.5,
    borderLeftColor: colors.brand.gold,
    borderRadius: radii.md,
    padding: 12,
  },
  quoteText: {
    fontSize: 13.5,
    fontStyle: 'italic',
    color: colors.brand.deepGreen,
    lineHeight: 20,
  },
  artisanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 12,
    ...SOFT_SHADOW,
  },
  artisanThumb: { width: 52, height: 52, borderRadius: 26 },
  artisanName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  artisanMeta: { fontSize: 12, color: colors.text.secondary },
  stepCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    overflow: 'hidden',
    ...SOFT_SHADOW,
  },
  stepImg: { width: '100%', height: 140 },
  stepBody: { padding: 12, gap: 6 },
  stepTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  attribution: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.brand.brown,
  },
  citationBox: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 14,
    gap: 4,
    ...SOFT_SHADOW,
  },
  citationHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginBottom: 2,
  },
  citationLine: { fontSize: 12, color: colors.text.secondary, lineHeight: 18 },
  toast: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: colors.brand.deepGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 30,
    ...SOFT_SHADOW,
  },
  toastText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.surface.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 49, 39, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    ...SOFT_SHADOW,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  shareUrl: {
    color: colors.text.primary,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 12,
    padding: 12,
  },
  contextPreview: {
    backgroundColor: colors.surface.parchment,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  contextLine: {
    fontSize: 13,
    color: colors.brand.deepGreen,
    lineHeight: 19,
  },
});
