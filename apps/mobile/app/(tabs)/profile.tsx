import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_INFO, colors, radii, type UiDemoState } from '@apex/shared';
import {
  ApexIcon,
  GoldTagBadge,
  HeritageMobileCanvas,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  SecondaryButton,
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
import { getAccessToken } from '@/services/tokenStorage';
import { useAppTheme } from '@/theme/useAppTheme';

export default function ProfileScreen() {
  const router = useRouter();
  const {
    isAuthenticated,
    user,
    villages,
    contributions,
    logoutSession,
    updateProfile,
  } = useMobileStore();
  const theme = useAppTheme();
  const { screenPadding, maxContentWidth } = useResponsive();
  const [activeTab, setActiveTab] = useState<'posts' | 'saved'>('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [apiPosts, setApiPosts] = useState<MyPostSummary[] | null>(null);
  const [apiSaved, setApiSaved] = useState<MySavedSummary | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      async function loadRealProfile() {
        const token = await getAccessToken();
        if (!token || !isAuthenticated) {
          setApiPosts(null);
          setApiSaved(null);
          return;
        }
        setApiLoading(true);
        setApiError(null);
        try {
          const [me, posts, saved] = await Promise.all([
            UserService.getMyProfile(),
            UserService.getMyPosts(),
            UserService.getMySaved(),
          ]);
          if (!active) return;
          updateProfile({
            name: me.fullName,
            email: me.email,
            phone_number: me.phoneNumber ?? null,
            bio: me.bio,
            avatar_url: me.avatarUrl,
            is_verified_artisan: me.isVerifiedArtisan,
            artisan_label: me.artisanLabel ?? null,
          });
          setApiPosts(posts);
          setApiSaved(saved);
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

  const displayPostsCount = apiPosts ? apiPosts.length : contributions.length;
  const displaySavedCount = apiSaved
    ? apiSaved.villages.length + apiSaved.posts.length
    : savedVillages.length;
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
      });
    } else {
      updateProfile({
        name: values.name,
        email: values.email,
        phone_number: values.phone_number || null,
        bio: values.bio || null,
        avatar_url: values.avatar_url || null,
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

  const handleSignOut = async () => {
    await logoutSession();
    setSaveNotice(null);
    router.replace('/(tabs)');
  };

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingHorizontal: screenPadding,
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topRow}>
            <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
              Hồ sơ cá nhân
            </Text>
            <TactilePressable
              onPress={() => router.push('/account/settings')}
              scaleTo={0.92}
              hitSlop={8}
              style={[
                styles.settingsBtn,
                SOFT_SHADOW,
                {
                  backgroundColor: theme.surfaceCard,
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
            style={[
              styles.profileCard,
              {
                backgroundColor: theme.surfaceCardAlpha,
                borderColor: theme.border,
                borderWidth: theme.isDark ? 1 : 0,
              },
            ]}
          >
            <View
              style={[
                styles.avatar,
                theme.isDark && { backgroundColor: theme.surfaceMuted },
              ]}
            >
              {isAuthenticated && user.avatar_url ? (
                <Image
                  source={{ uri: user.avatar_url }}
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={[styles.avatarText, { color: theme.textPrimary }]}>
                  {isAuthenticated ? user.avatar_initials : 'KH'}
                </Text>
              )}
            </View>
            <Text style={[styles.name, { color: theme.textPrimary }]}>
              {isAuthenticated ? user.name : 'Khách khám phá'}
            </Text>
            {isAuthenticated && user.email ? (
              <Text style={[styles.emailText, { color: theme.textSecondary }]}>
                {user.email}
                {user.phone_number ? ` · ${user.phone_number}` : ''}
              </Text>
            ) : null}
            {isAuthenticated && isVerifiedArtisan ? (
              <View style={{ marginTop: 4 }}>
                <GoldTagBadge
                  label={user.artisan_label || 'Nghệ nhân làm gốm'}
                  icon="shield-checkmark"
                />
              </View>
            ) : null}
            <Text style={[styles.sub, { color: theme.textSecondary }]}>
              {isAuthenticated && user.bio ? user.bio : BRAND_INFO.slogan}
            </Text>

            {!isAuthenticated ? (
              <View style={{ width: '100%', gap: 8, marginTop: 12 }}>
                <PrimaryButton
                  label="Đăng nhập / Đăng ký"
                  onPress={() => router.push('/(auth)/login')}
                />
              </View>
            ) : (
              <>
                <SecondaryButton
                  label="Chỉnh sửa hồ sơ"
                  onPress={() => {
                    setSaveNotice(null);
                    setEditOpen(true);
                  }}
                  style={{
                    marginTop: 8,
                    paddingVertical: 8,
                    paddingHorizontal: 16,
                  }}
                />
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
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Pressable
                  onPress={() => setActiveTab('posts')}
                  style={[
                    styles.tabBtn,
                    activeTab === 'posts' && {
                      backgroundColor: theme.accent,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: theme.textSecondary },
                      activeTab === 'posts' && styles.tabTextActive,
                    ]}
                  >
                    Bài viết của tôi ({displayPostsCount})
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setActiveTab('saved')}
                  style={[
                    styles.tabBtn,
                    activeTab === 'saved' && {
                      backgroundColor: theme.accent,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: theme.textSecondary },
                      activeTab === 'saved' && styles.tabTextActive,
                    ]}
                  >
                    Đã lưu ({displaySavedCount})
                  </Text>
                </Pressable>
              </View>

              <StateContainer
                uiState={tabsUiState}
                onRetry={() => setApiError(null)}
                emptyTitle={
                  activeTab === 'posts'
                    ? 'Bạn chưa có bài viết nào'
                    : 'Chưa có làng nghề đã lưu'
                }
                emptySubtitle={
                  activeTab === 'posts'
                    ? 'Hãy chia sẻ câu chuyện trải nghiệm làng nghề đầu tiên của bạn.'
                    : 'Hãy khám phá bản đồ và thả tim để lưu các làng nghề yêu thích.'
                }
              >
                {activeTab === 'posts' ? (
                  apiPosts ? (
                    apiPosts.length === 0 ? (
                      <View style={styles.emptyCard}>
                        <Text style={styles.emptyText}>
                          Bạn chưa đăng bài viết nào.
                        </Text>
                        <PrimaryButton
                          label="Tạo bài viết mới"
                          onPress={() => router.push('/contribute/new')}
                        />
                      </View>
                    ) : (
                      <View style={{ gap: 10 }}>
                        {apiPosts.map((post) => (
                          <View
                            key={post.id}
                            style={[styles.myPostCard, SOFT_SHADOW]}
                          >
                            <View style={styles.myPostTop}>
                              <Text
                                style={styles.myPostTitle}
                                numberOfLines={1}
                              >
                                {post.title}
                              </Text>
                              <Text style={styles.myPostStatus}>
                                {post.status === 'PUBLISHED'
                                  ? 'Đã đăng'
                                  : 'Riêng tư'}
                              </Text>
                            </View>
                            <Text style={styles.myPostMeta} numberOfLines={1}>
                              {post.village?.name ?? 'Làng nghề Việt Nam'} ·{' '}
                              {new Date(post.createdAt).toLocaleDateString(
                                'vi-VN'
                              )}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )
                  ) : contributions.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <Text style={styles.emptyText}>
                        Bạn chưa đăng bài viết nào.
                      </Text>
                      <PrimaryButton
                        label="Tạo bài viết mới"
                        onPress={() => router.push('/contribute/new')}
                      />
                    </View>
                  ) : (
                    <View style={{ gap: 10 }}>
                      {contributions.slice(0, 5).map((post) => (
                        <Pressable
                          key={post.id}
                          onPress={() =>
                            router.push(`/contribute/preview/${post.id}`)
                          }
                          style={[styles.myPostCard, SOFT_SHADOW]}
                        >
                          <View style={styles.myPostTop}>
                            <Text style={styles.myPostTitle} numberOfLines={1}>
                              {post.title}
                            </Text>
                            <Text style={styles.myPostStatus}>
                              {post.status === 'PUBLISHED'
                                ? 'Đã đăng'
                                : post.status === 'PENDING'
                                ? 'Chờ duyệt'
                                : post.status}
                            </Text>
                          </View>
                          <Text style={styles.myPostMeta} numberOfLines={1}>
                            {post.village_name} · {post.submitted_at}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )
                ) : apiSaved ? (
                  apiSaved.villages.length === 0 &&
                  apiSaved.posts.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <Text style={styles.emptyText}>
                        Chưa có làng nghề hoặc bài viết nào trong mục Đã lưu.
                      </Text>
                      <PrimaryButton
                        label="Khám phá làng nghề"
                        onPress={() => router.push('/(tabs)/map')}
                      />
                    </View>
                  ) : (
                    <View style={{ gap: 10 }}>
                      {apiSaved.villages.map((v) => (
                        <VillageListItem
                          key={v.id}
                          title={v.name}
                          subtitle={`${v.region} · ${v.province}`}
                          imageUrl={v.thumbnailUrl ?? ''}
                          onPress={() => router.push(`/villages/${v.slug}`)}
                        />
                      ))}
                      {apiSaved.posts.map((post) => (
                        <View
                          key={post.bookmarkId}
                          style={[styles.myPostCard, SOFT_SHADOW]}
                        >
                          <Text style={styles.myPostTitle} numberOfLines={1}>
                            {post.title}
                          </Text>
                          <Text style={styles.myPostMeta} numberOfLines={1}>
                            {post.likesCount} lượt thích · {post.commentsCount}{' '}
                            bình luận
                          </Text>
                        </View>
                      ))}
                    </View>
                  )
                ) : savedVillages.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Text style={styles.emptyText}>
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

          <View
            style={[
              styles.menuCard,
              {
                backgroundColor: theme.surfaceCard,
                borderColor: theme.border,
                borderWidth: theme.isDark ? 1 : 0,
              },
            ]}
          >
            <Pressable
              onPress={() => router.push('/contribute/new')}
              style={[styles.menuRow, { borderBottomColor: theme.border }]}
            >
              <Ionicons
                name="create-outline"
                size={20}
                color={theme.accent}
              />
              <Text style={[styles.menuLabel, { color: theme.textPrimary }]}>
                Tạo bài viết chia sẻ mới
              </Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.textSecondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/account/support')}
              style={[styles.menuRow, { borderBottomColor: theme.border }]}
            >
              <Ionicons
                name="help-circle-outline"
                size={20}
                color={theme.accent}
              />
              <Text style={[styles.menuLabel, { color: theme.textPrimary }]}>
                Trợ giúp & Phản hồi
              </Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.textSecondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/account/settings')}
              style={[
                styles.menuRow,
                { borderBottomColor: theme.border },
                !isAuthenticated && { borderBottomWidth: 0 },
              ]}
            >
              <Ionicons
                name="settings-outline"
                size={20}
                color={theme.accent}
              />
              <Text style={[styles.menuLabel, { color: theme.textPrimary }]}>
                Cài đặt tài khoản
              </Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.textSecondary}
              />
            </Pressable>

            {isAuthenticated && (
              <Pressable
                onPress={handleSignOut}
                style={[styles.menuRow, { borderBottomWidth: 0 }]}
              >
                <Ionicons
                  name="log-out-outline"
                  size={20}
                  color={colors.semantic.error}
                />
                <Text
                  style={[styles.menuLabel, { color: colors.semantic.error }]}
                >
                  Đăng xuất
                </Text>
              </Pressable>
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
          initialInitials={user.avatar_initials}
          onClose={() => setEditOpen(false)}
          onSave={handleSaveProfile}
        />
      ) : null}
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 68,
    gap: 15,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    backgroundColor: 'rgba(255, 253, 245, 0.95)',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    gap: 4,
    ...SOFT_SHADOW,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.surface.jadeTint,
    borderWidth: 2,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  name: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  emailText: {
    fontSize: 12.5,
    color: colors.text.secondary,
  },
  sub: {
    fontSize: 13,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 2,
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
    gap: 10,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface.white,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: colors.brand.jadeGreen,
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  tabTextActive: {
    color: colors.text.onPrimary,
  },
  emptyCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 18,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 13.5,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  myPostCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
    gap: 4,
  },
  myPostTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  myPostTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  myPostStatus: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  myPostMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  menuCard: {
    backgroundColor: colors.surface.white,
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
    borderBottomColor: colors.border.subtle,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
});
