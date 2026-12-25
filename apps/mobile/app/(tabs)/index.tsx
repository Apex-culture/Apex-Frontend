import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, matchesVietnameseQuery, radii, type CraftCategory } from '@apex/shared';
import { ApexBrandHeader } from '@/components/ui/ApexLogo';
import { CraftVillageCard, NotificationBellButton, SearchBar } from '@/components/ui';
import { useResponsive } from '@/components/ui/useResponsive';
import {
  CraftCategorySvg,
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import {
  GoldPillButton,
  StateContainer,
  TactilePressable,
} from '@/components/ui/Primitives';
import { useFloatingTabBarSpacing } from '@/components/ui/useFloatingTabBarSpacing';
import { CommunityPostCard } from '@/components/ui/CommunityPostCard';
import { usePostsQuery } from '@/hooks/queries/useApiQueries';
import { useMobileStore } from '@/services/MobileStoreContext';
import { HERITAGE_ASSETS } from '@/constants/heritageAssets';

const LANDSCAPE_IMG = HERITAGE_ASSETS.bottomWave;
const CRAFT_ASSETS_IMG = HERITAGE_ASSETS.onboardingPottery;

const CATEGORIES: Array<{ key: 'Gốm' | 'Mộc' | 'Dệt' | 'Tranh'; label: string }> = [
  { key: 'Gốm', label: 'Gốm' },
  { key: 'Mộc', label: 'Mộc' },
  { key: 'Dệt', label: 'Dệt' },
  { key: 'Tranh', label: 'Tranh' },
];

export default function HomeScreen() {
  const router = useRouter();
  const {
    villages,
    learningPacks,
    uiState,
    setUiState,
    isAuthenticated,
    activeRole,
    user,
    requireAuth,
    logoutSession,
  } = useMobileStore();
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<CraftCategory | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { contentPaddingBottom } = useFloatingTabBarSpacing();
  const { isSmallPhone, isTablet, gridColumns, screenPadding, maxContentWidth } =
    useResponsive();
  const heroHeight = isTablet ? 210 : isSmallPhone ? 150 : 168;
  const catSize = isSmallPhone ? 52 : 60;
  const postsQuery = usePostsQuery();

  const filteredVillages = villages.filter((v) => {
    const matchCat = !selectedCat || v.category === selectedCat;
    const matchQ = matchesVietnameseQuery(
      query,
      v.name,
      v.province,
      v.district,
      v.category,
      v.short_description
    );
    return matchCat && matchQ;
  });

  const villageRows: Array<typeof filteredVillages> = [];
  for (let i = 0; i < filteredVillages.length; i += gridColumns) {
    villageRows.push(filteredVillages.slice(i, i + gridColumns));
  }

  return (
    <HeritageMobileCanvas showTopClouds>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingHorizontal: screenPadding,
              paddingBottom: contentPaddingBottom,
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Header */}
          <View style={styles.header}>
            <ApexBrandHeader compact />
            <View style={styles.headerRight}>
              {isAuthenticated ? (
                <Pressable
                  onPress={() => setUserMenuOpen((prev) => !prev)}
                  style={[
                    styles.userMenuTrigger,
                    SOFT_SHADOW,
                    userMenuOpen && styles.userMenuTriggerActive,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Mở menu tài khoản ${user.name}`}
                >
                  <View style={styles.userAvatarMini}>
                    <Text style={styles.userAvatarMiniText}>
                      {(user.avatar_initials || user.name.slice(0, 1) || 'U')
                        .slice(0, 2)
                        .toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.userMenuName} numberOfLines={1}>
                    {user.name}
                  </Text>
                  <Ionicons
                    name={userMenuOpen ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={colors.text.secondary}
                  />
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => router.push('/(auth)/login')}
                  style={[styles.loginChip, SOFT_SHADOW]}
                  accessibilityRole="button"
                  accessibilityLabel="Đăng nhập"
                >
                  <Ionicons
                    name="log-in-outline"
                    size={15}
                    color={colors.surface.white}
                  />
                  <Text style={styles.loginChipText}>Đăng nhập</Text>
                </Pressable>
              )}
              <NotificationBellButton
                count={2}
                onPress={() => router.push('/spotlight')}
              />
            </View>
          </View>

          {/* User Dropdown Popover */}
          <Modal
            visible={userMenuOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setUserMenuOpen(false)}
          >
            <Pressable style={styles.menuBackdrop} onPress={() => setUserMenuOpen(false)}>
              <View
                style={[
                  styles.menuContainer,
                  {
                    maxWidth: maxContentWidth,
                    paddingHorizontal: screenPadding,
                  },
                ]}
              >
                <Pressable
                  onPress={(e) => e.stopPropagation()}
                  style={[styles.dropdownCard, SOFT_SHADOW]}
                >
                  <View style={styles.dropdownHeader}>
                    <View style={styles.dropdownAvatar}>
                      <Text style={styles.dropdownAvatarText}>
                        {(user.avatar_initials || user.name.slice(0, 1) || 'U')
                          .slice(0, 2)
                          .toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.dropdownIdentity}>
                      <Text style={styles.dropdownName} numberOfLines={1}>
                        {user.name}
                      </Text>
                      <Text style={styles.dropdownEmail} numberOfLines={1}>
                        {user.email}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.dropdownDivider} />

                  <Pressable
                    onPress={() => {
                      setUserMenuOpen(false);
                      router.push(activeRole === 'admin' ? '/admin' : '/(tabs)/profile');
                    }}
                    style={styles.dropdownItem}
                  >
                    <Ionicons
                      name={
                        activeRole === 'admin'
                          ? 'shield-checkmark-outline'
                          : 'person-outline'
                      }
                      size={17}
                      color={colors.brand.jadeGreen}
                    />
                    <Text style={styles.dropdownItemText}>
                      {activeRole === 'admin' ? 'Admin Dashboard' : 'Hồ sơ cá nhân'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setUserMenuOpen(false);
                      router.push('/account/settings');
                    }}
                    style={styles.dropdownItem}
                  >
                    <Ionicons
                      name="settings-outline"
                      size={17}
                      color={colors.brand.jadeGreen}
                    />
                    <Text style={styles.dropdownItemText}>Cài đặt</Text>
                  </Pressable>

                  <View style={styles.dropdownDivider} />

                  <Pressable
                    onPress={async () => {
                      setUserMenuOpen(false);
                      await logoutSession();
                      router.replace('/(tabs)');
                    }}
                    style={styles.dropdownItem}
                    accessibilityRole="button"
                    accessibilityLabel="Đăng xuất"
                  >
                    <Ionicons
                      name="log-out-outline"
                      size={17}
                      color={colors.semantic.error}
                    />
                    <Text style={styles.dropdownLogoutText}>Đăng xuất</Text>
                  </Pressable>
                </Pressable>
              </View>
            </Pressable>
          </Modal>

          {/* Greeting */}
          <View style={styles.greeting}>
            <Text style={styles.greetTitle}>
              Xin chào{isAuthenticated ? `, ${user.name}` : '!'}
            </Text>
            <Text style={styles.greetSub}>
              Cùng khám phá vẻ đẹp làng nghề Việt Nam nhé!
            </Text>
          </View>

          {/* Search Input */}
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm làng nghề, nghệ nhân..."
          />

          <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
            {/* Hero Banner matching 2. Trang chủ */}
            <TactilePressable
              onPress={() => router.push('/spotlight')}
              scaleTo={0.98}
              style={[styles.heroCard, { height: heroHeight }]}
            >
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
                }}
                style={styles.heroBg}
              />
              <View style={styles.heroOverlay}>
                <View style={styles.heroBadge}>
                  <Ionicons name="sparkles" size={11} color={colors.brand.gold} />
                  <Text style={styles.heroBadgeText}>DI SẢN VIỆT NAM</Text>
                </View>
                <Text style={styles.heroTitle}>Tinh hoa{'\n'}nghề Việt</Text>
                <GoldPillButton
                  label="Khám phá"
                  iconRight="arrow-forward"
                  onPress={() => router.push('/(tabs)/map')}
                  style={{ alignSelf: 'flex-start', marginTop: 10 }}
                />
              </View>
            </TactilePressable>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Bảng tin làng nghề</Text>
              <Text style={styles.seeAll}>Mới nhất</Text>
            </View>
            {postsQuery.isLoading ? (
              <View style={styles.feedState}>
                <ActivityIndicator color={colors.brand.jadeGreen} />
                <Text style={styles.feedStateText}>Đang tải bài viết...</Text>
              </View>
            ) : postsQuery.isError ? (
              <View style={styles.feedState}>
                <Text style={styles.feedStateText}>
                  Không thể tải bảng tin. Vui lòng thử lại.
                </Text>
                <Pressable onPress={() => void postsQuery.refetch()}>
                  <Text style={styles.seeAll}>Thử lại</Text>
                </Pressable>
              </View>
            ) : postsQuery.data?.length ? (
              <View style={{ gap: 12 }}>
                {postsQuery.data.map((post) => (
                  <CommunityPostCard key={post.id} post={post} />
                ))}
              </View>
            ) : (
              <View style={styles.feedState}>
                <Text style={styles.feedStateText}>Chưa có bài viết cộng đồng nào.</Text>
              </View>
            )}

            {/* Danh mục nổi bật (4 custom craft SVG circles) */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Danh mục nổi bật</Text>
              <Pressable onPress={() => setSelectedCat(null)}>
                <Text style={styles.seeAll}>
                  {selectedCat ? 'Bỏ lọc' : 'Xem tất cả ›'}
                </Text>
              </Pressable>
            </View>
            <View style={styles.catRow}>
              {CATEGORIES.map((cat) => {
                const active = selectedCat === cat.key;
                return (
                  <TactilePressable
                    key={cat.key}
                    onPress={() => setSelectedCat(active ? null : cat.key)}
                    scaleTo={0.92}
                    style={styles.catItem}
                  >
                    <View
                      style={[
                        styles.catCircle,
                        {
                          width: catSize,
                          height: catSize,
                          borderRadius: catSize / 2,
                        },
                        SOFT_SHADOW,
                        active && styles.catCircleActive,
                      ]}
                    >
                      <CraftCategorySvg
                        category={cat.key}
                        color={active ? colors.text.onPrimary : colors.brand.jadeGreen}
                      />
                    </View>
                    <Text
                      style={[
                        styles.catLabel,
                        active && { color: colors.brand.jadeGreen, fontWeight: '700' },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TactilePressable>
                );
              })}
            </View>

            {/* Làng nghề tiêu biểu (2-col grid matching 2. Trang chủ) */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Làng nghề tiêu biểu</Text>
              <Pressable onPress={() => router.push('/(tabs)/map')}>
                <Text style={styles.seeAll}>Xem tất cả ›</Text>
              </Pressable>
            </View>

            {filteredVillages.length === 0 ? (
              <View style={[styles.emptyInline, SOFT_SHADOW]}>
                <Text style={styles.emptyInlineText}>
                  Không tìm thấy làng nghề khớp với “{query}”.
                </Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {villageRows.map((row, rowIdx) => (
                  <View key={rowIdx} style={styles.gridRow}>
                    {row.map((village) => (
                      <CraftVillageCard
                        key={village.id}
                        village={village}
                        stripPrefix
                        imageHeight={isTablet ? 128 : 104}
                        onPress={() => router.push(`/villages/${village.slug}`)}
                        style={{ flex: 1 }}
                      />
                    ))}
                    {row.length < gridColumns &&
                      Array.from({ length: gridColumns - row.length }).map(
                        (_, emptyIdx) => (
                          <View key={`empty-${emptyIdx}`} style={{ flex: 1 }} />
                        )
                      )}
                  </View>
                ))}
              </View>
            )}

            {/* Learning Packs Carousel */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Học tập & Khám phá</Text>
              <Text style={styles.seeAll}>{learningPacks.length} gói</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingVertical: 2 }}
            >
              {learningPacks.map((pack) => (
                <TactilePressable
                  key={pack.id}
                  onPress={() => router.push(`/learning/${pack.village_slug}`)}
                  scaleTo={0.97}
                  style={styles.packCard}
                >
                  <Image source={CRAFT_ASSETS_IMG} style={styles.packThumb} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.packTag}>
                      GÓI BÀI HỌC · {pack.estimated_minutes} PHÚT
                    </Text>
                    <Text numberOfLines={2} style={styles.packTitle}>
                      {pack.title}
                    </Text>
                    <Text style={styles.packAction}>Học & làm Quiz →</Text>
                  </View>
                </TactilePressable>
              ))}
            </ScrollView>

            {/* Community Contribution Banner with Watercolor Landscape */}
            <TactilePressable
              onPress={() =>
                requireAuth(
                  'Đăng nhập để gửi tư liệu, video hoặc câu chuyện làng nghề cùng cộng đồng Apex.',
                  () => router.push('/contribute/new')
                )
              }
              scaleTo={0.98}
              style={styles.contributeCard}
            >
              <Image source={LANDSCAPE_IMG} style={styles.contribBg} />
              <View style={styles.contribOverlay}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contribTitle}>Đóng góp câu chuyện làng nghề</Text>
                  <Text style={styles.contribSub}>
                    Dành cho Nghệ nhân & Cộng tác viên lưu giữ di sản
                  </Text>
                </View>
                <View style={styles.contribIconCircle}>
                  <Ionicons name="add" size={22} color={colors.surface.white} />
                </View>
              </View>
            </TactilePressable>
          </StateContainer>
        </ScrollView>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    paddingTop: 12,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { gap: 2 },
  greetTitle: {
    fontSize: 25,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  greetSub: { fontSize: 13, color: colors.text.secondary },
  heroCard: {
    height: 168,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.35)',
    ...SOFT_SHADOW,
  },
  heroBg: { width: '100%', height: '100%', position: 'absolute' },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.50)',
    padding: 18,
    justifyContent: 'center',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(24, 63, 50, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.55)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
    marginBottom: 6,
  },
  heroBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: colors.brand.gold,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.surface.white,
    fontFamily: SERIF_FONT,
    lineHeight: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  seeAll: { fontSize: 12.5, fontWeight: '600', color: colors.brand.jadeGreen },
  feedState: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  feedStateText: { color: colors.text.secondary, fontSize: 13 },
  catRow: { flexDirection: 'row', justifyContent: 'space-between' },
  catItem: { alignItems: 'center', gap: 6, flex: 1 },
  catCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.brand.goldSoft,
    borderWidth: 1.5,
    borderColor: 'rgba(214, 184, 90, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCircleActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.gold,
  },
  catLabel: { fontSize: 12.5, fontWeight: '600', color: colors.brand.deepGreen },
  grid: {
    gap: 12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  packCard: {
    width: 264,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
    ...SOFT_SHADOW,
  },
  packThumb: { width: 64, height: 64, borderRadius: radii.md },
  packTag: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.brand.brown,
  },
  packTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  packAction: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  emptyInline: {
    padding: 20,
    borderRadius: radii.lg,
    backgroundColor: colors.surface.white,
    alignItems: 'center',
  },
  emptyInlineText: { fontSize: 13, color: colors.text.secondary },
  contributeCard: {
    height: 92,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
    ...SOFT_SHADOW,
  },
  contribBg: { width: '100%', height: '100%', position: 'absolute', opacity: 0.42 },
  contribOverlay: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(250, 246, 233, 0.72)',
    paddingHorizontal: 16,
  },
  contribTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  contribSub: { fontSize: 12, color: colors.text.secondary, marginTop: 2 },
  contribIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  loginChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  loginChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  userMenuTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: 152,
    height: 40,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.pill,
    paddingLeft: 6,
    paddingRight: 10,
  },
  userMenuTriggerActive: {
    borderColor: colors.brand.gold,
  },
  userAvatarMini: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarMiniText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.surface.white,
  },
  userMenuName: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    flexShrink: 1,
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.14)',
  },
  menuContainer: {
    width: '100%',
    alignSelf: 'center',
    alignItems: 'flex-end',
    paddingTop: 64,
  },
  dropdownCard: {
    width: 228,
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    paddingVertical: 8,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  dropdownAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface.jadeTint,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownAvatarText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  dropdownIdentity: {
    flex: 1,
  },
  dropdownName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  dropdownEmail: {
    fontSize: 11.5,
    color: colors.text.secondary,
    marginTop: 1,
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: colors.border.subtle,
    marginVertical: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  dropdownItemText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  dropdownLogoutText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.semantic.error,
  },
});
