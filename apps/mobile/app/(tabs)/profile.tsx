import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_INFO, colors, radii, type UiDemoState } from '@apex/shared';
import {
  ApexIcon,
  CommunityPostCard,
  GoldTagBadge,
  HeritageMobileCanvas,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  StateContainer,
  TactilePressable,
  VillageListItem,
  useResponsive,
} from '@/components/ui';
import {
  EditProfileModal,
  type EditProfileValues,
} from '@/components/profile/EditProfileModal';
import { useMobileStore } from '@/services/MobileStoreContext';
import {
  UserService,
  type MyPostSummary,
  type MySavedSummary,
} from '@/services/api/user.service';
import { PostService, type PostShareItem } from '@/services/api/post.service';
import {
  ItineraryService,
  type SavedItineraryDto,
  extractScheduleDays,
  formatItineraryBudget,
  formatItineraryDate,
  formatItineraryRegion,
  isItineraryExpired,
  resolveItineraryCompletionDate,
} from '@/services/api/itinerary.service';
import { getAccessToken } from '@/services/tokenStorage';
import { useAppTheme } from '@/theme/useAppTheme';

export default function ProfileScreen() {
  const router = useRouter();
  const {
    isAuthenticated,
    user,
    villages,
    contributions,
    updateProfile,
    showToast,
  } = useMobileStore();
  const theme = useAppTheme();
  const { screenPadding, maxContentWidth } = useResponsive();
  const [activeTab, setActiveTab] = useState<
    'posts' | 'photos' | 'saved' | 'itineraries'
  >('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiPosts, setApiPosts] = useState<MyPostSummary[] | null>(null);
  const [apiShares, setApiShares] = useState<PostShareItem[] | null>(null);
  const [apiSaved, setApiSaved] = useState<MySavedSummary | null>(null);
  const [apiItineraries, setApiItineraries] = useState<SavedItineraryDto[]>([]);
  const [selectedItinerary, setSelectedItinerary] =
    useState<SavedItineraryDto | null>(null);
  const [postFilter, setPostFilter] = useState<
    'ALL' | 'PUBLISHED' | 'SHARED' | 'PRIVATE' | 'VIOLATION'
  >('ALL');
  const [deleteTarget, setDeleteTarget] = useState<MyPostSummary | null>(null);
  const [deleteShareTarget, setDeleteShareTarget] =
    useState<PostShareItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      async function loadRealProfile() {
        const token = await getAccessToken();
        if (!token || !isAuthenticated) {
          setApiPosts(null);
          setApiShares(null);
          setApiSaved(null);
          setApiItineraries([]);
          return;
        }
        setApiLoading(true);
        setApiError(null);
        try {
          const [me, posts, shares, saved, itineraries] = await Promise.all([
            UserService.getMyProfile(),
            UserService.getMyPosts(),
            UserService.getMyShares().catch(() => [] as PostShareItem[]),
            UserService.getMySaved(),
            ItineraryService.getMyItineraries().catch(() => []),
          ]);
          if (!active) return;
          updateProfile({
            name: me.fullName,
            email: me.email,
            phone_number: me.phoneNumber ?? null,
            bio: me.bio,
            avatar_url: me.avatarUrl,
            cover_url: me.coverUrl ?? null,
            is_verified_artisan: me.isVerifiedArtisan,
            artisan_tick_status: me.artisanTickStatus ?? null,
            artisan_label: me.artisanLabel ?? null,
          });
          setApiPosts(posts);
          setApiShares(shares);
          setApiSaved(saved);
          setApiItineraries(itineraries);
        } catch (err) {
          if (!active) return;
          setApiError(
            err instanceof Error
              ? err.message
              : 'Không thể tải dữ liệu hồ sơ từ máy chủ.'
          );
        } finally {
          if (active) setApiLoading(false);
        }
      }
      void loadRealProfile();
      return () => {
        active = false;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated])
  );

  const savedVillages = villages.filter((v) =>
    user.saved_village_ids.includes(v.id)
  );
  const isVerifiedArtisan =
    Boolean(user.is_verified_artisan) || user.role === 'contributor';

  const displayPostsCount = apiPosts
    ? apiPosts.length + (apiShares?.length ?? 0)
    : contributions.length;
  const displaySavedCount = apiSaved
    ? apiSaved.villages.length + apiSaved.posts.length
    : savedVillages.length;

  const myPhotos = useMemo(() => {
    if (!apiPosts) return [];
    return apiPosts.flatMap((post) =>
      (post.media ?? [])
        .filter((m) => m.mediaType === 'IMAGE' && Boolean(m.url))
        .map((m) => ({
          id: m.id,
          url: m.url,
          postTitle: post.title,
        }))
    );
  }, [apiPosts]);

  type ProfileTimelineEntry =
    | { kind: 'post'; sortTime: number; post: MyPostSummary }
    | { kind: 'share'; sortTime: number; share: PostShareItem };

  const timelineEntries = useMemo<ProfileTimelineEntry[] | null>(() => {
    if (!apiPosts) return null;
    const sharesList = apiShares ?? [];
    if (postFilter === 'SHARED') {
      return sharesList.map((share) => ({
        kind: 'share',
        sortTime: new Date(share.createdAt).getTime(),
        share,
      }));
    }
    const filteredPosts =
      postFilter === 'ALL'
        ? apiPosts
        : postFilter === 'PUBLISHED'
        ? apiPosts.filter((p) => p.status === 'PUBLISHED')
        : postFilter === 'PRIVATE'
        ? apiPosts.filter(
            (p) => p.status === 'PRIVATE' && !p.rejectionOrHideReason
          )
        : apiPosts.filter((p) => Boolean(p.rejectionOrHideReason));

    const postEntries: ProfileTimelineEntry[] = filteredPosts.map((post) => ({
      kind: 'post',
      sortTime: new Date(post.createdAt).getTime(),
      post,
    }));

    if (postFilter !== 'ALL') {
      return postEntries;
    }

    const shareEntries: ProfileTimelineEntry[] = sharesList.map((share) => ({
      kind: 'share',
      sortTime: new Date(share.createdAt).getTime(),
      share,
    }));

    return [...postEntries, ...shareEntries].sort(
      (a, b) => b.sortTime - a.sortTime
    );
  }, [apiPosts, apiShares, postFilter]);

  const handleConfirmDeletePost = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await PostService.deletePost(deleteTarget.id);
      setApiPosts((prev) =>
        prev ? prev.filter((p) => p.id !== deleteTarget.id) : prev
      );
      setDeleteTarget(null);
      showToast('Đã xóa bài viết.');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Không thể xóa bài viết. Vui lòng thử lại.';
      setDeleteError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmDeleteShare = async () => {
    if (!deleteShareTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await PostService.deletePostShare(deleteShareTarget.id);
      setApiShares((prev) =>
        prev ? prev.filter((s) => s.id !== deleteShareTarget.id) : prev
      );
      setDeleteShareTarget(null);
      showToast('Đã gỡ bài chia sẻ khỏi trang cá nhân.');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Không thể gỡ bài chia sẻ. Vui lòng thử lại.';
      setDeleteError(msg);
    } finally {
      setDeleting(false);
    }
  };

  const tabsUiState: UiDemoState = apiLoading
    ? 'loading'
    : apiError
    ? 'error'
    : 'loaded';

  const handleSaveProfile = async (values: EditProfileValues) => {
    const token = await getAccessToken();
    if (token) {
      const updated = await UserService.updateMyProfile({
        fullName: values.name,
        email: values.email,
        phoneNumber: values.phone_number || null,
        bio: values.bio || null,
        avatarUrl: values.avatar_url || null,
        coverUrl: values.cover_url || null,
        ...(values.newPassword
          ? {
              currentPassword: values.currentPassword,
              newPassword: values.newPassword,
            }
          : {}),
      });
      updateProfile({
        name: updated.fullName,
        email: updated.email,
        phone_number: updated.phoneNumber ?? null,
        bio: updated.bio,
        avatar_url: updated.avatarUrl,
        cover_url: updated.coverUrl ?? null,
      });
    } else {
      updateProfile({
        name: values.name,
        email: values.email,
        phone_number: values.phone_number || null,
        bio: values.bio || null,
        avatar_url: values.avatar_url || null,
        cover_url: values.cover_url || null,
      });
    }
    const successMsg = values.newPassword
      ? 'Đã cập nhật hồ sơ và mật khẩu thành công!'
      : 'Lưu thay đổi hồ sơ thành công!';
    setSaveNotice(successMsg);
    if (Platform.OS !== 'web') {
      Alert.alert('Thành công', successMsg);
    }
  };

  return (
    <HeritageMobileCanvas showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Cover Banner + Settings */}
          <View style={styles.coverWrap}>
            <Image
              source={{
                uri:
                  (isAuthenticated && user.cover_url) ||
                  'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
              }}
              style={styles.coverImg}
              resizeMode="cover"
            />
            <View style={styles.coverOverlay} />
            <TactilePressable
              onPress={() => router.push('/account/settings')}
              scaleTo={0.92}
              hitSlop={8}
              style={[
                styles.settingsBtn,
                SOFT_SHADOW,
                {
                  backgroundColor: theme.surfaceCardAlpha,
                  borderColor: theme.border,
                },
              ]}
            >
              <ApexIcon
                name="settings"
                size={20}
                color={theme.textPrimary}
              />
            </TactilePressable>
          </View>

          <View
            style={{
              paddingHorizontal: screenPadding,
              gap: 14,
              position: 'relative',
              zIndex: 10,
              elevation: 10,
            }}
          >
            {/* Left-aligned Avatar overlapping cover + Profile Header */}
            <View style={styles.profileHeader}>
              <Pressable
                onPress={() => {
                  if (isAuthenticated) {
                    setSaveNotice(null);
                    setEditOpen(true);
                  }
                }}
                style={styles.avatarOuter}
              >
                <View
                  style={[
                    styles.avatar,
                    {
                      borderColor: theme.surfaceCard,
                      backgroundColor: theme.isDark
                        ? theme.surfaceMuted
                        : colors.surface.jadeTint,
                    },
                  ]}
                >
                  {isAuthenticated && user.avatar_url ? (
                    <Image
                      source={{ uri: user.avatar_url }}
                      style={styles.avatarImage}
                    />
                  ) : (
                    <Text
                      style={[styles.avatarText, { color: theme.textPrimary }]}
                    >
                      {isAuthenticated ? user.avatar_initials : 'KH'}
                    </Text>
                  )}
                </View>
                {isAuthenticated ? (
                  <View style={styles.avatarCameraBadge}>
                    <Ionicons
                      name="camera"
                      size={14}
                      color={colors.text.onPrimary}
                    />
                  </View>
                ) : null}
              </Pressable>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={[styles.name, { color: theme.textPrimary }]}>
                  {isAuthenticated ? user.name : 'Khách khám phá'}
                </Text>
                {isAuthenticated && isVerifiedArtisan ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.brand.jadeGreen}
                  />
                ) : null}
              </View>
              {isAuthenticated && user.email ? (
                <Text
                  style={[styles.emailText, { color: theme.textSecondary }]}
                >
                  {user.email}
                  {user.phone_number ? ` · ${user.phone_number}` : ''}
                </Text>
              ) : null}
              {isAuthenticated && isVerifiedArtisan ? (
                <View style={{ marginTop: 4, alignSelf: 'flex-start' }}>
                  <GoldTagBadge
                    label={user.artisan_label || 'Nghệ nhân xác thực'}
                    icon="shield-checkmark"
                  />
                </View>
              ) : isAuthenticated ? (
                <TactilePressable
                  onPress={() => router.push('/account/artisan-verification')}
                  scaleTo={0.98}
                  accessibilityRole="button"
                  accessibilityLabel="Đăng ký tick Nghệ nhân"
                  style={{
                    marginTop: 10,
                    width: '100%',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    backgroundColor: colors.brand.goldSoft,
                    borderWidth: 1.25,
                    borderColor: colors.brand.gold,
                    borderRadius: radii.xl,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                  }}
                >
                  <View
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 19,
                      backgroundColor: colors.surface.white,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons
                      name={
                        user.artisan_tick_status === 'PENDING'
                          ? 'time-outline'
                          : user.artisan_tick_status === 'REJECTED'
                            ? 'alert-circle-outline'
                            : 'shield-checkmark-outline'
                      }
                      size={20}
                      color={
                        user.artisan_tick_status === 'REJECTED'
                          ? colors.semantic.error
                          : colors.brand.deepGreen
                      }
                    />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={{
                        fontSize: 13.5,
                        fontWeight: '700',
                        color: colors.brand.deepGreen,
                      }}
                    >
                      {user.artisan_tick_status === 'PENDING'
                        ? 'Hồ sơ tick Nghệ nhân · Chờ duyệt'
                        : user.artisan_tick_status === 'REJECTED'
                          ? 'Hồ sơ chưa được duyệt · Gửi lại'
                          : 'Đăng ký tick Nghệ nhân'}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: colors.text.secondary,
                        lineHeight: 16,
                      }}
                    >
                      {user.artisan_tick_status === 'PENDING'
                        ? 'Xem tiến độ xét duyệt 3 bước hoặc rút lại yêu cầu'
                        : user.artisan_tick_status === 'REJECTED'
                          ? 'Xem lý do và bổ sung minh chứng xưởng nghề'
                          : 'Gắn huy hiệu uy tín khi chia sẻ câu chuyện nghề'}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 12.5,
                      fontWeight: '700',
                      color: colors.brand.jadeGreen,
                    }}
                  >
                    {user.artisan_tick_status === 'PENDING'
                      ? 'Tiến độ →'
                      : user.artisan_tick_status === 'REJECTED'
                        ? 'Sửa →'
                        : 'Gửi →'}
                  </Text>
                </TactilePressable>
              ) : null}
              <Text style={[styles.sub, { color: theme.textSecondary }]}>
                {isAuthenticated && user.bio ? user.bio : BRAND_INFO.slogan}
              </Text>

              {isAuthenticated ? (
                <View
                  style={[styles.statsRow, { borderColor: theme.border }]}
                >
                  <Pressable
                    onPress={() => setActiveTab('posts')}
                    style={styles.statCell}
                  >
                    <Text
                      style={[styles.statNum, { color: theme.textPrimary }]}
                    >
                      {displayPostsCount}
                    </Text>
                    <Text
                      style={[
                        styles.statLabel,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Bài viết
                    </Text>
                  </Pressable>
                  <View
                    style={[
                      styles.statDivider,
                      { backgroundColor: theme.border },
                    ]}
                  />
                  <Pressable
                    onPress={() => setActiveTab('saved')}
                    style={styles.statCell}
                  >
                    <Text
                      style={[styles.statNum, { color: theme.textPrimary }]}
                    >
                      {displaySavedCount}
                    </Text>
                    <Text
                      style={[
                        styles.statLabel,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Đã lưu
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              {!isAuthenticated ? (
                <View style={{ width: '100%', gap: 8, marginTop: 12 }}>
                  <PrimaryButton
                    label="Đăng nhập / Đăng ký"
                    onPress={() => router.push('/(auth)/login')}
                  />
                </View>
              ) : (
                <>
                  <Pressable
                    onPress={() => {
                      setSaveNotice(null);
                      setEditOpen(true);
                    }}
                    style={[
                      styles.editProfileBtn,
                      {
                        borderColor: theme.accent,
                        backgroundColor: theme.surfaceCard,
                      },
                    ]}
                  >
                    <Ionicons
                      name="pencil-outline"
                      size={15}
                      color={theme.textPrimary}
                    />
                    <Text
                      style={[
                        styles.editProfileBtnText,
                        { color: theme.textPrimary },
                      ]}
                    >
                      Chỉnh sửa hồ sơ
                    </Text>
                  </Pressable>
                  {saveNotice ? (
                    <View style={styles.successBanner}>
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={colors.brand.jadeGreen}
                      />
                      <Text style={styles.successText}>{saveNotice}</Text>
                    </View>
                  ) : null}
                </>
              )}
            </View>

            {isAuthenticated && (
              <View style={styles.tabsSection}>
                <View
                  style={[
                    styles.tabBar,
                    { borderBottomColor: theme.border },
                  ]}
                >
                  <Pressable
                    onPress={() => setActiveTab('posts')}
                    style={[
                      styles.tabBtn,
                      activeTab === 'posts' && {
                        borderBottomColor: theme.accent,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        { color: theme.textSecondary },
                        activeTab === 'posts' && {
                          color: theme.textPrimary,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      Bài viết ({displayPostsCount})
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setActiveTab('photos')}
                    style={[
                      styles.tabBtn,
                      activeTab === 'photos' && {
                        borderBottomColor: theme.accent,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        { color: theme.textSecondary },
                        activeTab === 'photos' && {
                          color: theme.textPrimary,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      Ảnh ({myPhotos.length})
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setActiveTab('saved')}
                    style={[
                      styles.tabBtn,
                      activeTab === 'saved' && {
                        borderBottomColor: theme.accent,
                      },
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.tabText,
                        { color: theme.textSecondary },
                        activeTab === 'saved' && {
                          color: theme.textPrimary,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      Đã lưu ({displaySavedCount})
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setActiveTab('itineraries')}
                    style={[
                      styles.tabBtn,
                      activeTab === 'itineraries' && {
                        borderBottomColor: theme.accent,
                      },
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.tabText,
                        { color: theme.textSecondary },
                        activeTab === 'itineraries' && {
                          color: theme.textPrimary,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      Lịch trình ({apiItineraries.length})
                    </Text>
                  </Pressable>
                </View>

                <StateContainer
                  uiState={tabsUiState}
                  onRetry={() => setApiError(null)}
                  emptyTitle={
                    activeTab === 'posts'
                      ? 'Bạn chưa có bài viết nào'
                      : activeTab === 'photos'
                      ? 'Chưa có ảnh nào'
                      : activeTab === 'itineraries'
                      ? 'Chưa có lịch trình nào được lưu'
                      : 'Chưa có làng nghề đã lưu'
                  }
                  emptySubtitle={
                    activeTab === 'posts'
                      ? 'Hãy chia sẻ câu chuyện trải nghiệm làng nghề đầu tiên của bạn.'
                      : activeTab === 'itineraries'
                      ? 'Lưu lịch trình từ trợ lý AI để xem lại tại đây.'
                      : 'Hãy khám phá bản đồ và lưu các làng nghề yêu thích.'
                  }
                >
                  {activeTab === 'posts' ? (
                    apiPosts ? (
                      apiPosts.length === 0 && (apiShares?.length ?? 0) === 0 ? (
                        <View
                          style={[
                            styles.emptyCard,
                            {
                              backgroundColor: theme.surfaceCard,
                              borderColor: theme.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.emptyText,
                              { color: theme.textSecondary },
                            ]}
                          >
                            Hiện chưa có bài đăng hoặc bài chia sẻ nào.
                          </Text>
                        </View>
                      ) : (
                        <View style={{ gap: 12 }}>
                          {/* Status filter chips */}
                          <View style={styles.filterChipRow}>
                            {(
                              [
                                { key: 'ALL', label: 'Tất cả' },
                                { key: 'PUBLISHED', label: 'Đã đăng' },
                                {
                                  key: 'SHARED',
                                  label: `Đã chia sẻ${
                                    (apiShares?.length ?? 0) > 0
                                      ? ` (${apiShares?.length})`
                                      : ''
                                  }`,
                                },
                                { key: 'PRIVATE', label: 'Riêng tư' },
                                { key: 'VIOLATION', label: 'Vi phạm' },
                              ] as const
                            ).map((chip) => {
                              const active = postFilter === chip.key;
                              return (
                                <Pressable
                                  key={chip.key}
                                  onPress={() => setPostFilter(chip.key)}
                                  style={[
                                    styles.filterChip,
                                    {
                                      borderColor: active
                                        ? colors.brand.jadeGreen
                                        : theme.border,
                                      backgroundColor: active
                                        ? '#E6F4EF'
                                        : theme.surfaceCard,
                                    },
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.filterChipText,
                                      {
                                        color: active
                                          ? colors.brand.jadeGreen
                                          : theme.textSecondary,
                                      },
                                    ]}
                                  >
                                    {chip.label}
                                  </Text>
                                </Pressable>
                              );
                            })}
                          </View>

                          {(timelineEntries ?? []).length === 0 ? (
                            <View
                              style={[
                                styles.emptyCard,
                                {
                                  backgroundColor: theme.surfaceCard,
                                  borderColor: theme.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.emptyText,
                                  { color: theme.textSecondary },
                                ]}
                              >
                                {postFilter === 'SHARED'
                                  ? 'Bạn chưa chia sẻ bài viết nào về trang cá nhân.'
                                  : 'Không có bài viết nào ở trạng thái này.'}
                              </Text>
                            </View>
                          ) : (
                            (timelineEntries ?? []).map((entry) => {
                              if (entry.kind === 'share') {
                                const { share } = entry;
                                const original = share.post;
                                const originalPhoto = original.media?.[0]?.url;
                                return (
                                  <View
                                    key={`share-${share.id}`}
                                    style={[
                                      styles.myPostCard,
                                      SOFT_SHADOW,
                                      {
                                        backgroundColor: theme.surfaceCard,
                                        borderColor: theme.border,
                                      },
                                    ]}
                                  >
                                    <View style={styles.repostHeaderRow}>
                                      <View style={styles.repostBadgeRow}>
                                        <Ionicons
                                          name="repeat"
                                          size={15}
                                          color={colors.brand.jadeGreen}
                                        />
                                        <Text
                                          style={[
                                            styles.repostHeaderText,
                                            { color: theme.textSecondary },
                                          ]}
                                          numberOfLines={2}
                                        >
                                          <Text
                                            style={{
                                              fontWeight: '700',
                                              color: theme.textPrimary,
                                            }}
                                          >
                                            {user.name}
                                          </Text>{' '}
                                          đã chia sẻ bài viết của{' '}
                                          <Text
                                            style={{
                                              fontWeight: '700',
                                              color: theme.textPrimary,
                                            }}
                                          >
                                            {original.author.fullName}
                                          </Text>
                                        </Text>
                                      </View>
                                      <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel="Gỡ bài chia sẻ"
                                        onPress={() => {
                                          setDeleteError(null);
                                          setDeleteShareTarget(share);
                                        }}
                                        style={styles.postActionBtn}
                                      >
                                        <Ionicons
                                          name="trash-outline"
                                          size={14}
                                          color={colors.semantic.error}
                                        />
                                        <Text
                                          style={[
                                            styles.postActionText,
                                            { color: colors.semantic.error },
                                          ]}
                                        >
                                          Gỡ
                                        </Text>
                                      </Pressable>
                                    </View>

                                    <Text
                                      style={[
                                        styles.myPostMeta,
                                        { color: theme.textSecondary },
                                      ]}
                                    >
                                      Đã chia sẻ ngày{' '}
                                      {new Date(
                                        share.createdAt
                                      ).toLocaleDateString('vi-VN')}
                                    </Text>

                                    {share.caption ? (
                                      <Text
                                        style={[
                                          styles.repostCaption,
                                          { color: theme.textPrimary },
                                        ]}
                                      >
                                        {share.caption}
                                      </Text>
                                    ) : null}

                                    <Pressable
                                      accessibilityRole="button"
                                      accessibilityLabel={`Mở bài viết gốc: ${original.title}`}
                                      onPress={() =>
                                        router.push({
                                          pathname: '/posts/[postId]',
                                          params: { postId: original.id },
                                        })
                                      }
                                      style={[
                                        styles.embeddedPostCard,
                                        {
                                          backgroundColor: theme.surface,
                                          borderColor: theme.border,
                                        },
                                      ]}
                                    >
                                      <View style={styles.postAuthorRow}>
                                        <View style={styles.postMiniAvatar}>
                                          {original.author.avatarUrl ? (
                                            <Image
                                              source={{
                                                uri: original.author.avatarUrl,
                                              }}
                                              style={styles.avatarImage}
                                            />
                                          ) : (
                                            <Text
                                              style={styles.postMiniInitials}
                                            >
                                              {original.author.fullName
                                                .slice(0, 1)
                                                .toUpperCase()}
                                            </Text>
                                          )}
                                        </View>
                                        <View style={{ flex: 1 }}>
                                          <View style={styles.repostAuthorNameRow}>
                                            <Text
                                              style={[
                                                styles.postAuthorName,
                                                { color: theme.textPrimary },
                                              ]}
                                              numberOfLines={1}
                                            >
                                              {original.author.fullName}
                                            </Text>
                                            {original.author
                                              .isVerifiedArtisan ? (
                                              <View
                                                style={
                                                  styles.repostArtisanBadge
                                                }
                                              >
                                                <Ionicons
                                                  name="star"
                                                  size={10}
                                                  color={colors.brand.gold}
                                                />
                                                <Text
                                                  style={
                                                    styles.repostArtisanBadgeText
                                                  }
                                                >
                                                  Nghệ nhân xác thực
                                                </Text>
                                              </View>
                                            ) : null}
                                          </View>
                                          <Text
                                            style={[
                                              styles.myPostMeta,
                                              { color: theme.textSecondary },
                                            ]}
                                            numberOfLines={1}
                                          >
                                            {original.village
                                              ? `${original.village.name} • ${original.village.province}`
                                              : 'Cộng đồng Apex'}
                                          </Text>
                                        </View>
                                      </View>

                                      <Text
                                        style={[
                                          styles.myPostTitle,
                                          { color: theme.textPrimary },
                                        ]}
                                        numberOfLines={2}
                                      >
                                        {original.title}
                                      </Text>
                                      {original.content ? (
                                        <Text
                                          style={[
                                            styles.postExcerpt,
                                            { color: theme.textSecondary },
                                          ]}
                                          numberOfLines={2}
                                        >
                                          {original.content}
                                        </Text>
                                      ) : null}
                                      {originalPhoto ? (
                                        <Image
                                          source={{ uri: originalPhoto }}
                                          style={styles.embeddedPostPhoto}
                                          resizeMode="cover"
                                        />
                                      ) : null}
                                      <View style={styles.repostStatsRow}>
                                        <View style={styles.metricItem}>
                                          <Ionicons
                                            name="heart-outline"
                                            size={14}
                                            color={colors.semantic.error}
                                          />
                                          <Text
                                            style={[
                                              styles.metricText,
                                              { color: theme.textSecondary },
                                            ]}
                                          >
                                            {original.likesCount}
                                          </Text>
                                        </View>
                                        <View style={styles.metricItem}>
                                          <Ionicons
                                            name="chatbubble-outline"
                                            size={14}
                                            color={theme.textSecondary}
                                          />
                                          <Text
                                            style={[
                                              styles.metricText,
                                              { color: theme.textSecondary },
                                            ]}
                                          >
                                            {original.commentsCount}
                                          </Text>
                                        </View>
                                        <View style={styles.metricItem}>
                                          <Ionicons
                                            name="arrow-redo-outline"
                                            size={14}
                                            color={theme.textSecondary}
                                          />
                                          <Text
                                            style={[
                                              styles.metricText,
                                              { color: theme.textSecondary },
                                            ]}
                                          >
                                            {original.sharesCount}
                                          </Text>
                                        </View>
                                      </View>
                                    </Pressable>
                                  </View>
                                );
                              }

                              const { post } = entry;
                              const coverPhoto = post.media?.[0]?.url;
                              const isRemovedForViolation = Boolean(
                                post.status === 'PRIVATE' &&
                                  post.rejectionOrHideReason
                              );
                              const badgeLabel = isRemovedForViolation
                                ? 'Đã gỡ do vi phạm'
                                : post.status === 'PUBLISHED'
                                ? 'Đã đăng'
                                : 'Riêng tư';
                              const badgeBg = isRemovedForViolation
                                ? '#FDECEC'
                                : post.status === 'PUBLISHED'
                                ? '#E6F4EF'
                                : '#F3F4F6';
                              const badgeColor = isRemovedForViolation
                                ? colors.semantic.error
                                : post.status === 'PUBLISHED'
                                ? colors.brand.jadeGreen
                                : '#4B5563';

                              return (
                                <View
                                  key={post.id}
                                  style={[
                                    styles.myPostCard,
                                    SOFT_SHADOW,
                                    {
                                      backgroundColor: theme.surfaceCard,
                                      borderColor: isRemovedForViolation
                                        ? '#F5B7B1'
                                        : theme.border,
                                    },
                                  ]}
                                >
                                  <View style={styles.postAuthorRow}>
                                    <View style={styles.postMiniAvatar}>
                                      {user.avatar_url ? (
                                        <Image
                                          source={{ uri: user.avatar_url }}
                                          style={styles.avatarImage}
                                        />
                                      ) : (
                                        <Text style={styles.postMiniInitials}>
                                          {user.avatar_initials}
                                        </Text>
                                      )}
                                    </View>
                                    <View style={{ flex: 1 }}>
                                      <Text
                                        style={[
                                          styles.postAuthorName,
                                          { color: theme.textPrimary },
                                        ]}
                                      >
                                        {user.name}
                                      </Text>
                                      <Text
                                        style={[
                                          styles.myPostMeta,
                                          { color: theme.textSecondary },
                                        ]}
                                        numberOfLines={1}
                                      >
                                        {new Date(
                                          post.createdAt
                                        ).toLocaleDateString('vi-VN')}
                                        {post.isEdited ? ' · Đã chỉnh sửa' : ''}{' '}
                                        ·{' '}
                                        {post.village?.name ??
                                          post.proposedVillageName ??
                                          'Làng nghề Việt Nam'}
                                      </Text>
                                    </View>
                                    <View
                                      style={[
                                        styles.statusBadge,
                                        { backgroundColor: badgeBg },
                                      ]}
                                    >
                                      <Text
                                        style={[
                                          styles.myPostStatus,
                                          { color: badgeColor },
                                        ]}
                                      >
                                        {badgeLabel}
                                      </Text>
                                    </View>
                                  </View>

                                  {post.rejectionOrHideReason ? (
                                    <View style={styles.violationBox}>
                                      <Text style={styles.violationTitle}>
                                        Lý do bị gỡ / lưu ý kiểm duyệt:
                                      </Text>
                                      <Text style={styles.violationText}>
                                        {post.rejectionOrHideReason}
                                      </Text>
                                    </View>
                                  ) : null}

                                  <Text
                                    style={[
                                      styles.myPostTitle,
                                      { color: theme.textPrimary },
                                    ]}
                                  >
                                    {post.title}
                                  </Text>
                                  {post.content ? (
                                    <Text
                                      style={[
                                        styles.postExcerpt,
                                        { color: theme.textSecondary },
                                      ]}
                                      numberOfLines={2}
                                    >
                                      {post.content}
                                    </Text>
                                  ) : null}
                                  {coverPhoto ? (
                                    <Image
                                      source={{ uri: coverPhoto }}
                                      style={styles.postPhoto}
                                      resizeMode="cover"
                                    />
                                  ) : null}
                                  <View
                                    style={[
                                      styles.postMetricsRow,
                                      { borderTopColor: theme.border },
                                    ]}
                                  >
                                    <View style={styles.metricItem}>
                                      <Ionicons
                                        name="heart-outline"
                                        size={15}
                                        color={colors.semantic.error}
                                      />
                                      <Text
                                        style={[
                                          styles.metricText,
                                          { color: theme.textSecondary },
                                        ]}
                                      >
                                        {post.likesCount}
                                      </Text>
                                    </View>
                                    <Pressable
                                      disabled={post.status !== 'PUBLISHED'}
                                      accessibilityRole="button"
                                      accessibilityLabel={`Xem và viết bình luận, ${post.commentsCount} bình luận`}
                                      onPress={() =>
                                        router.push({
                                          pathname: '/posts/[postId]',
                                          params: {
                                            postId: post.id,
                                            focus: 'comments',
                                          },
                                        })
                                      }
                                      style={styles.metricItem}
                                    >
                                      <Ionicons
                                        name="chatbubble-outline"
                                        size={15}
                                        color={
                                          post.status === 'PUBLISHED'
                                            ? colors.brand.jadeGreen
                                            : theme.textSecondary
                                        }
                                      />
                                      <Text
                                        style={[
                                          styles.metricText,
                                          {
                                            color:
                                              post.status === 'PUBLISHED'
                                                ? colors.brand.jadeGreen
                                                : theme.textSecondary,
                                          },
                                        ]}
                                      >
                                        {post.commentsCount}
                                      </Text>
                                    </Pressable>
                                    <View style={styles.metricItem}>
                                      <Ionicons
                                        name="arrow-redo-outline"
                                        size={15}
                                        color={theme.textSecondary}
                                      />
                                      <Text
                                        style={[
                                          styles.metricText,
                                          { color: theme.textSecondary },
                                        ]}
                                      >
                                        {post.sharesCount}
                                      </Text>
                                    </View>

                                    <View style={styles.postActionRow}>
                                      {!isRemovedForViolation ? (
                                        <Pressable
                                          accessibilityRole="button"
                                          accessibilityLabel="Chỉnh sửa bài viết"
                                          onPress={() =>
                                            router.push(
                                              `/posts/create?editId=${encodeURIComponent(
                                                post.id
                                              )}`
                                            )
                                          }
                                          style={styles.postActionBtn}
                                        >
                                          <Ionicons
                                            name="create-outline"
                                            size={15}
                                            color={colors.brand.jadeGreen}
                                          />
                                          <Text
                                            style={[
                                              styles.postActionText,
                                              { color: colors.brand.jadeGreen },
                                            ]}
                                          >
                                            Sửa
                                          </Text>
                                        </Pressable>
                                      ) : null}
                                      <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel="Xóa bài viết"
                                        onPress={() => {
                                          setDeleteError(null);
                                          setDeleteTarget(post);
                                        }}
                                        style={styles.postActionBtn}
                                      >
                                        <Ionicons
                                          name="trash-outline"
                                          size={15}
                                          color={colors.semantic.error}
                                        />
                                        <Text
                                          style={[
                                            styles.postActionText,
                                            { color: colors.semantic.error },
                                          ]}
                                        >
                                          Xóa
                                        </Text>
                                      </Pressable>
                                    </View>
                                  </View>
                                </View>
                              );
                            })
                          )}
                        </View>
                      )
                    ) : contributions.length === 0 ? (
                      <View
                        style={[
                          styles.emptyCard,
                          {
                            backgroundColor: theme.surfaceCard,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.emptyText,
                            { color: theme.textSecondary },
                          ]}
                        >
                          Hiện chưa có bài đăng nào.
                        </Text>
                      </View>
                    ) : (
                      <View style={{ gap: 10 }}>
                        {contributions.slice(0, 5).map((post) => (
                          <Pressable
                            key={post.id}
                            onPress={() =>
                              router.push(`/contribute/preview/${post.id}`)
                            }
                            style={[
                              styles.myPostCard,
                              SOFT_SHADOW,
                              {
                                backgroundColor: theme.surfaceCard,
                                borderColor: theme.border,
                              },
                            ]}
                          >
                            <View style={styles.myPostTop}>
                              <Text
                                style={[
                                  styles.myPostTitle,
                                  { color: theme.textPrimary },
                                ]}
                                numberOfLines={1}
                              >
                                {post.title}
                              </Text>
                              <Text
                                style={[
                                  styles.myPostStatus,
                                  { color: theme.accent },
                                ]}
                              >
                                {post.status === 'PUBLISHED'
                                  ? 'Đã đăng'
                                  : post.status === 'PENDING'
                                  ? 'Chờ duyệt'
                                  : post.status}
                              </Text>
                            </View>
                            <Text
                              style={[
                                styles.myPostMeta,
                                { color: theme.textSecondary },
                              ]}
                              numberOfLines={1}
                            >
                              {post.village_name} · {post.submitted_at}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    )
                  ) : activeTab === 'photos' ? (
                    myPhotos.length === 0 ? (
                      <View
                        style={[
                          styles.emptyCard,
                          {
                            backgroundColor: theme.surfaceCard,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.emptyText,
                            { color: theme.textSecondary },
                          ]}
                        >
                          Bạn chưa có ảnh nào trong các bài viết.
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.photoGrid}>
                        {myPhotos.map((photo) => (
                          <Image
                            key={photo.id}
                            source={{ uri: photo.url }}
                            style={styles.photoGridItem}
                            resizeMode="cover"
                          />
                        ))}
                      </View>
                    )
                  ) : activeTab === 'itineraries' ? (
                    apiItineraries.length === 0 ? (
                      <View
                        style={[
                          styles.emptyCard,
                          {
                            backgroundColor: theme.surfaceCard,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.emptyText,
                            { color: theme.textSecondary },
                          ]}
                        >
                          Bạn chưa lưu lịch trình nào.
                        </Text>
                      </View>
                    ) : (
                      <View style={{ gap: 10 }}>
                        {apiItineraries.map((item) => {
                          const completionDate =
                            resolveItineraryCompletionDate(item);
                          const expired = isItineraryExpired(item);
                          const budgetText = formatItineraryBudget(
                            item.estimatedBudget
                          );
                          const metaParts = [
                            formatItineraryRegion(item.region),
                            item.durationDays
                              ? `${item.durationDays} ngày`
                              : null,
                            budgetText,
                          ].filter(Boolean);

                          const cardBody = (
                            <>
                              <View style={styles.myPostTop}>
                                <Text
                                  style={[
                                    styles.myPostTitle,
                                    { color: theme.textPrimary, flex: 1 },
                                  ]}
                                  numberOfLines={1}
                                >
                                  {item.title}
                                </Text>
                                <View
                                  style={[
                                    styles.statusBadge,
                                    {
                                      backgroundColor: expired
                                        ? 'rgba(107, 123, 114, 0.16)'
                                        : colors.surface.jadeTint,
                                    },
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.myPostStatus,
                                      {
                                        color: expired
                                          ? theme.textSecondary
                                          : colors.brand.jadeGreen,
                                      },
                                    ]}
                                  >
                                    {expired ? 'Đã qua hạn' : 'Còn hiệu lực'}
                                  </Text>
                                </View>
                              </View>
                              {item.description ? (
                                <Text
                                  style={[
                                    styles.postExcerpt,
                                    { color: theme.textSecondary },
                                  ]}
                                  numberOfLines={2}
                                >
                                  {item.description}
                                </Text>
                              ) : null}
                              <View style={styles.itineraryFooterRow}>
                                <Text
                                  style={[
                                    styles.itineraryMetaText,
                                    { color: theme.textSecondary },
                                  ]}
                                  numberOfLines={1}
                                >
                                  {metaParts.join(' · ')}
                                </Text>
                                <Text
                                  style={[
                                    styles.itineraryDateText,
                                    {
                                      color: expired
                                        ? theme.textSecondary
                                        : theme.accent,
                                    },
                                  ]}
                                >
                                  Hoàn thành:{' '}
                                  {formatItineraryDate(completionDate)}
                                </Text>
                              </View>
                            </>
                          );

                          if (expired) {
                            return (
                              <View
                                key={item.id}
                                pointerEvents="none"
                                accessibilityState={{ disabled: true }}
                                style={[
                                  styles.myPostCard,
                                  styles.expiredItineraryCard,
                                  {
                                    backgroundColor: theme.surfaceCard,
                                    borderColor: theme.border,
                                  },
                                ]}
                              >
                                {cardBody}
                              </View>
                            );
                          }

                          return (
                            <Pressable
                              key={item.id}
                              accessibilityRole="button"
                              onPress={() =>
                                router.push({
                                  pathname: '/ai-planner',
                                  params: {
                                    itineraryId: item.id,
                                    readonly: '1',
                                  },
                                } as never)
                              }
                              style={[
                                styles.myPostCard,
                                SOFT_SHADOW,
                                {
                                  backgroundColor: theme.surfaceCard,
                                  borderColor: theme.border,
                                },
                              ]}
                            >
                              {cardBody}
                            </Pressable>
                          );
                        })}
                      </View>
                    )
                  ) : apiSaved ? (
                    apiSaved.villages.length === 0 &&
                    apiSaved.posts.length === 0 ? (
                      <View
                        style={[
                          styles.emptyCard,
                          {
                            backgroundColor: theme.surfaceCard,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.emptyText,
                            { color: theme.textSecondary },
                          ]}
                        >
                          Chưa có làng nghề hoặc bài viết nào trong mục Đã lưu.
                        </Text>
                        <PrimaryButton
                          label="Khám phá làng nghề"
                          onPress={() => router.push('/(tabs)/map')}
                        />
                      </View>
                    ) : (
                      <View style={{ gap: 10 }}>
                        {apiSaved.villages.map((v) => {
                          const matchedMock = villages.find(
                            (mv) =>
                              mv.slug === v.slug ||
                              `lang-${mv.slug}` === v.slug ||
                              mv.name.toLowerCase() === v.name.toLowerCase()
                          );
                          return (
                            <VillageListItem
                              key={v.id}
                              title={v.name}
                              subtitle={`${v.region} · ${v.province}`}
                              imageUrl={
                                v.thumbnailUrl ||
                                matchedMock?.hero_image ||
                                ''
                              }
                              onPress={() => router.push(`/villages/${v.slug}`)}
                            />
                          );
                        })}
                        {apiSaved.posts.map((post) => (
                          <CommunityPostCard
                            key={post.bookmarkId}
                            post={{
                              id: post.id,
                              title: post.title,
                              content: post.content ?? '',
                              likes_count: post.likesCount,
                              comments_count: post.commentsCount,
                              is_liked: false,
                              is_bookmarked: post.isBookmarked ?? true,
                              isVerified: post.isVerified,
                              publishedAt: post.publishedAt ?? null,
                              author: {
                                id: post.author?.id ?? '',
                                fullName: post.author?.fullName ?? 'Thành viên Apex',
                                avatarUrl: post.author?.avatarUrl ?? null,
                                role: post.author?.role ?? 'MEMBER',
                                isVerifiedArtisan: post.author?.isVerifiedArtisan,
                              },
                              village: post.village
                                ? {
                                    id: post.village.id,
                                    name: post.village.name,
                                    slug: post.village.slug,
                                    province: post.village.province ?? '',
                                  }
                                : null,
                              media: (post.media ?? []).map((m) => ({
                                id: m.id,
                                url: m.url,
                                caption: m.caption ?? null,
                              })),
                            }}
                          />
                        ))}
                      </View>
                    )
                  ) : savedVillages.length === 0 ? (
                    <View
                      style={[
                        styles.emptyCard,
                        {
                          backgroundColor: theme.surfaceCard,
                          borderColor: theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.emptyText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Chưa có làng nghề nào trong mục Đã lưu.
                      </Text>
                      <PrimaryButton
                        label="Khám phá làng nghề"
                        onPress={() => router.push('/(tabs)/map')}
                      />
                    </View>
                  ) : (
                    <View style={{ gap: 10 }}>
                      {savedVillages.map((v) => (
                        <VillageListItem
                          key={v.id}
                          title={v.name}
                          subtitle={`${v.district} — ${v.province}`}
                          imageUrl={v.hero_image}
                          onPress={() => router.push(`/villages/${v.slug}`)}
                        />
                      ))}
                    </View>
                  )}
                </StateContainer>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
      {editOpen ? (
        <EditProfileModal
          visible={editOpen}
          initialName={user.name}
          initialEmail={user.email}
          initialPhone={user.phone_number ?? ''}
          initialBio={user.bio ?? ''}
          initialAvatarUrl={user.avatar_url ?? ''}
          initialCoverUrl={user.cover_url ?? ''}
          initialInitials={user.avatar_initials}
          onClose={() => setEditOpen(false)}
          onSave={handleSaveProfile}
        />
      ) : null}

      <Modal
        visible={Boolean(selectedItinerary)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedItinerary(null)}
      >
        <View style={styles.confirmBackdrop}>
          <View
            style={[
              styles.itineraryModalCard,
              SOFT_SHADOW,
              {
                backgroundColor: theme.surfaceCard,
                borderColor: theme.border,
              },
            ]}
          >
            {selectedItinerary ? (
              <>
                <View style={styles.myPostTop}>
                  <Text
                    style={[
                      styles.confirmTitle,
                      { color: theme.textPrimary, flex: 1 },
                    ]}
                  >
                    {selectedItinerary.title}
                  </Text>
                  <Pressable
                    onPress={() => setSelectedItinerary(null)}
                    hitSlop={8}
                    accessibilityLabel="Đóng chi tiết lịch trình"
                  >
                    <Ionicons
                      name="close"
                      size={20}
                      color={theme.textSecondary}
                    />
                  </Pressable>
                </View>

                <Text
                  style={[
                    styles.itineraryMetaText,
                    { color: theme.accent, fontWeight: '600' },
                  ]}
                >
                  {formatItineraryRegion(selectedItinerary.region)}
                  {selectedItinerary.durationDays
                    ? ` · ${selectedItinerary.durationDays} ngày`
                    : ''}
                  {formatItineraryBudget(selectedItinerary.estimatedBudget)
                    ? ` · ${formatItineraryBudget(selectedItinerary.estimatedBudget)}`
                    : ''}
                </Text>

                <Text
                  style={[
                    styles.itineraryDateText,
                    { color: theme.textSecondary },
                  ]}
                >
                  Ngày hoàn thành:{' '}
                  {formatItineraryDate(
                    resolveItineraryCompletionDate(selectedItinerary)
                  )}
                </Text>

                {selectedItinerary.description ? (
                  <Text
                    style={[
                      styles.postExcerpt,
                      { color: theme.textPrimary },
                    ]}
                  >
                    {selectedItinerary.description}
                  </Text>
                ) : null}

                <ScrollView
                  style={{ maxHeight: 260 }}
                  showsVerticalScrollIndicator
                >
                  <View style={{ gap: 10 }}>
                    {extractScheduleDays(selectedItinerary.scheduleData).map(
                      (day, idx) => (
                        <View
                          key={`${day.dayLabel}-${idx}`}
                          style={[
                            styles.itineraryDayBox,
                            { borderColor: theme.border },
                          ]}
                        >
                          <Text
                            style={[
                              styles.myPostTitle,
                              { color: theme.textPrimary, fontSize: 13.5 },
                            ]}
                          >
                            {day.dayLabel}
                            {day.date ? ` (${day.date})` : ''}
                          </Text>
                          {day.activities.map((act, actIdx) => (
                            <Text
                              key={actIdx}
                              style={[
                                styles.postExcerpt,
                                { color: theme.textSecondary },
                              ]}
                            >
                              • {act}
                            </Text>
                          ))}
                        </View>
                      )
                    )}
                  </View>
                </ScrollView>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(deleteTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      >
        <View style={styles.confirmBackdrop}>
          <View style={[styles.confirmCard, SOFT_SHADOW]}>
            <Text style={styles.confirmTitle}>Xóa bài viết này?</Text>
            <Text style={styles.confirmBody}>
              {deleteTarget
                ? `Bài viết "${deleteTarget.title}" sẽ bị xóa khỏi bảng tin và trang cá nhân của bạn.`
                : 'Bài viết sẽ bị xóa khỏi bảng tin và trang cá nhân của bạn.'}
            </Text>
            {deleteError ? (
              <Text style={styles.confirmError}>{deleteError}</Text>
            ) : null}
            <View style={styles.confirmActions}>
              <Pressable
                disabled={deleting}
                onPress={() => setDeleteTarget(null)}
                style={styles.confirmCancelBtn}
              >
                <Text style={styles.confirmCancelText}>Hủy</Text>
              </Pressable>
              <Pressable
                disabled={deleting}
                onPress={handleConfirmDeletePost}
                style={[
                  styles.confirmDeleteBtn,
                  deleting && { opacity: 0.6 },
                ]}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color={colors.surface.white} />
                ) : (
                  <Text style={styles.confirmDeleteText}>Xóa bài viết</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={Boolean(deleteShareTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) setDeleteShareTarget(null);
        }}
      >
        <View style={styles.confirmBackdrop}>
          <View style={[styles.confirmCard, SOFT_SHADOW]}>
            <Text style={styles.confirmTitle}>Gỡ bài chia sẻ này?</Text>
            <Text style={styles.confirmBody}>
              {deleteShareTarget
                ? `Bài chia sẻ "${deleteShareTarget.post.title}" sẽ được gỡ khỏi trang cá nhân của bạn.`
                : 'Bài chia sẻ sẽ được gỡ khỏi trang cá nhân của bạn.'}
            </Text>
            {deleteError ? (
              <Text style={styles.confirmError}>{deleteError}</Text>
            ) : null}
            <View style={styles.confirmActions}>
              <Pressable
                disabled={deleting}
                onPress={() => setDeleteShareTarget(null)}
                style={styles.confirmCancelBtn}
              >
                <Text style={styles.confirmCancelText}>Hủy</Text>
              </Pressable>
              <Pressable
                disabled={deleting}
                onPress={() => void handleConfirmDeleteShare()}
                style={[
                  styles.confirmDeleteBtn,
                  deleting && { opacity: 0.6 },
                ]}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color={colors.surface.white} />
                ) : (
                  <Text style={styles.confirmDeleteText}>Gỡ chia sẻ</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: {
    paddingBottom: 68,
    gap: 12,
  },
  coverWrap: {
    height: 156,
    position: 'relative',
    overflow: 'hidden',
    zIndex: 1,
  },
  coverImg: {
    width: '100%',
    height: '100%',
  },
  coverOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(24, 63, 50, 0.10)',
  },
  settingsBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  profileHeader: {
    alignItems: 'flex-start',
    gap: 4,
    zIndex: 3,
  },
  avatarOuter: {
    marginTop: -50,
    marginBottom: 6,
    position: 'relative',
    zIndex: 20,
    elevation: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarCameraBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 2,
    borderColor: colors.surface.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
  },
  name: {
    fontSize: 30,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
  },
  emailText: {
    fontSize: 17.5,
    marginTop: 2,
  },
  sub: {
    fontSize: 18,
    textAlign: 'left',
    marginTop: 4,
    lineHeight: 25,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 26,
  },
  statNum: {
    fontSize: 19,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 13,
  },
  editProfileBtn: {
    marginTop: 12,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.2,
    borderRadius: radii.pill,
    paddingVertical: 10,
  },
  editProfileBtnText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.jadeTint,
  },
  successText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  tabsSection: {
    gap: 12,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 13.5,
    textAlign: 'center',
  },
  myPostCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  postAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  postMiniAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  postMiniInitials: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  postAuthorName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  myPostTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  myPostTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  postExcerpt: {
    fontSize: 13,
    lineHeight: 18,
  },
  postPhoto: {
    width: '100%',
    height: 170,
    borderRadius: radii.md,
  },
  postMetricsRow: {
    flexDirection: 'row',
    gap: 18,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metricText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  myPostStatus: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  expiredItineraryCard: {
    opacity: 0.45,
  },
  itineraryFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    paddingTop: 6,
  },
  itineraryMetaText: {
    fontSize: 12,
    flex: 1,
  },
  itineraryDateText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  itineraryModalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  itineraryDayBox: {
    borderWidth: 1,
    borderRadius: radii.md,
    padding: 10,
    gap: 4,
  },
  filterChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  violationBox: {
    borderLeftWidth: 3,
    borderLeftColor: colors.semantic.error,
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radii.sm,
    gap: 2,
  },
  violationTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.semantic.error,
  },
  violationText: {
    fontSize: 12.5,
    color: '#7F1D1D',
    lineHeight: 18,
  },
  postActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 'auto',
  },
  postActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  postActionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  confirmBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    padding: 20,
    gap: 12,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  confirmBody: {
    fontSize: 14,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  confirmError: {
    fontSize: 12.5,
    color: colors.semantic.error,
    fontWeight: '600',
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  confirmCancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
  },
  confirmCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  confirmDeleteBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radii.pill,
    backgroundColor: colors.semantic.error,
    alignItems: 'center',
  },
  confirmDeleteText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface.white,
  },
  myPostMeta: {
    fontSize: 12,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  photoGridItem: {
    width: '31.8%',
    aspectRatio: 1,
    borderRadius: radii.md,
  },
  menuCard: {
    borderRadius: 22,
    paddingHorizontal: 16,
    ...SOFT_SHADOW,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  repostHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  repostBadgeRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  repostHeaderText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  repostCaption: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 2,
  },
  embeddedPostCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 8,
    marginTop: 4,
  },
  repostAuthorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  repostArtisanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  repostArtisanBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  embeddedPostPhoto: {
    width: '100%',
    height: 150,
    borderRadius: 10,
  },
  repostStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingTop: 2,
  },
});
