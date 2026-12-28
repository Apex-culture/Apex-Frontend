import React, { useRef, useState } from 'react';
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
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  colors,
  matchesVietnameseQuery,
  radii,
  type CraftCategory,
} from '@apex/shared';
import { ApexBrandHeader } from '@/components/ui/ApexLogo';
import {
  ApexAiGlowButton,
  BackToTopPill,
  CraftVillageCard,
  NotificationBellButton,
  SearchBar,
} from '@/components/ui';
import { useResponsive } from '@/components/ui/useResponsive';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import {
  StateContainer,
  TactilePressable,
} from '@/components/ui/Primitives';
import { CommunityPostCard } from '@/components/ui/CommunityPostCard';
import { usePostsQuery } from '@/hooks/queries/useApiQueries';
import { useMobileStore } from '@/services/MobileStoreContext';
import { CATEGORY_ASSETS, HERITAGE_ASSETS } from '@/constants/heritageAssets';
import { useAppTheme } from '@/theme/useAppTheme';

const LANDSCAPE_IMG = HERITAGE_ASSETS.bottomWave;
const CRAFT_ASSETS_IMG = HERITAGE_ASSETS.onboardingPottery;

const CATEGORIES: Array<{ key: CraftCategory; label: string }> = [
  { key: 'Gốm', label: 'Gốm' },
  { key: 'Mộc', label: 'Mộc' },
  { key: 'Dệt', label: 'Dệt' },
  { key: 'Tranh', label: 'Tranh' },
  { key: 'Đá', label: 'Đá' },
];

const HERO_SLIDES = [
  {
    id: 'heritage',
    badge: 'DI SẢN VIỆT NAM',
    title: 'Tinh hoa\nnghề Việt',
    subtitle: 'Khám phá vẻ đẹp\nlàng nghề truyền thống',
    cta: 'Khám phá ngay',
    image:
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
    route: '/(tabs)/map' as const,
  },
  {
    id: 'pottery',
    badge: 'LÀNG NGHỀ 500+ NĂM',
    title: 'Đất nung\nThanh Hà',
    subtitle: 'Hơi thở đất và lửa\nbên dòng sông Thu Bồn',
    cta: 'Xem làng nghề',
    image:
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80',
    route: '/villages/gom-thanh-ha' as const,
  },
  {
    id: 'spotlight',
    badge: 'CHUYỆN NGHỆ NHÂN',
    title: 'Giữ lửa\nnghề xưa',
    subtitle: 'Lắng nghe câu chuyện\ntừ những người giữ nghề',
    cta: 'Đọc ngay',
    image:
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1000&q=80',
    route: '/spotlight' as const,
  },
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
    toggleSaveVillage,
    requireAuth,
    logoutSession,
  } = useMobileStore();
  const theme = useAppTheme();
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<CraftCategory | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const {
    isSmallPhone,
    isTablet,
    gridColumns,
    screenPadding,
    maxContentWidth,
  } = useResponsive();
  const heroHeight = isTablet ? 252 : isSmallPhone ? 204 : 224;
  const activeSlide = HERO_SLIDES[heroIndex] ?? HERO_SLIDES[0];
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
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          ref={scrollRef}
          scrollEventThrottle={16}
          onScroll={(e) => {
            const y = e.nativeEvent.contentOffset.y;
            if (y > 260 && !showBackTop) setShowBackTop(true);
            else if (y <= 260 && showBackTop) setShowBackTop(false);
          }}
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
          {/* Top Header */}
          <View style={styles.header}>
            <ApexBrandHeader compact />
            <View style={styles.headerRight}>
              <NotificationBellButton
                count={3}
                bare
                onPress={() => router.push('/spotlight')}
              />
              {isAuthenticated ? (
                <TactilePressable
                  onPress={() => setUserMenuOpen((prev) => !prev)}
                  scaleTo={0.92}
                  style={[
                    styles.avatarCircleBtn,
                    SOFT_SHADOW,
                    userMenuOpen && styles.avatarCircleBtnActive,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Mở menu tài khoản ${user.name}`}
                >
                  <Text style={styles.avatarCircleInitials}>
                    {(user.avatar_initials || user.name.slice(0, 1) || 'U')
                      .slice(0, 2)
                      .toUpperCase()}
                  </Text>
                </TactilePressable>
              ) : (
                <TactilePressable
                  onPress={() => router.push('/(auth)/login')}
                  scaleTo={0.92}
                  style={[styles.avatarCircleBtn, SOFT_SHADOW]}
                  accessibilityRole="button"
                  accessibilityLabel="Đăng nhập tài khoản"
                >
                  <Ionicons
                    name="person"
                    size={21}
                    color={colors.brand.deepGreen}
                  />
                </TactilePressable>
              )}
            </View>
          </View>

          {/* User Dropdown Popover */}
          <Modal
            visible={userMenuOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setUserMenuOpen(false)}
          >
            <Pressable
              style={styles.menuBackdrop}
              onPress={() => setUserMenuOpen(false)}
            >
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
                      router.push(
                        activeRole === 'admin' ? '/admin' : '/(tabs)/profile'
                      );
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
                      {activeRole === 'admin'
                        ? 'Admin Dashboard'
                        : 'Hồ sơ cá nhân'}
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

          {/* Search Input */}
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm làng nghề, nghệ nhân..."
            showMic
            style={styles.searchBarBright}
          />

          <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
            {/* Hero Banner matching reference layout & bright left-fade scrim */}
            <TactilePressable
              onPress={() => router.push(activeSlide.route)}
              scaleTo={0.985}
              style={[styles.heroCard, { height: heroHeight }]}
            >
              <Image source={{ uri: activeSlide.image }} style={styles.heroBg} />
              <Svg
                style={StyleSheet.absoluteFill}
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                pointerEvents="none"
              >
                <Defs>
                  <LinearGradient id="heroScrim" x1="0" y1="0.5" x2="1" y2="0.5">
                    <Stop offset="0%" stopColor="#102920" stopOpacity="0.62" />
                    <Stop offset="42%" stopColor="#102920" stopOpacity="0.32" />
                    <Stop offset="72%" stopColor="#102920" stopOpacity="0" />
                    <Stop offset="100%" stopColor="#102920" stopOpacity="0" />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#heroScrim)" />
              </Svg>
              <View style={styles.heroOverlay}>
                <View style={styles.heroContent}>
                  <View style={styles.heroBadge}>
                    <Ionicons name="star" size={12} color="#F7D154" />
                    <Text style={styles.heroBadgeText}>{activeSlide.badge}</Text>
                  </View>
                  <Text style={styles.heroTitle}>{activeSlide.title}</Text>
                  <Text style={styles.heroSubtitle}>{activeSlide.subtitle}</Text>
                  <TactilePressable
                    onPress={() => router.push(activeSlide.route)}
                    scaleTo={0.95}
                    style={styles.heroCtaBtn}
                  >
                    <Text style={styles.heroCtaText}>{activeSlide.cta}</Text>
                    <Ionicons
                      name="arrow-forward"
                      size={15}
                      color={colors.brand.deepGreen}
                    />
                  </TactilePressable>
                </View>

                {/* Carousel Pagination Dots */}
                <View style={styles.heroDotsRow}>
                  {HERO_SLIDES.map((slide, idx) => {
                    const active = idx === heroIndex;
                    return (
                      <Pressable
                        key={slide.id}
                        onPress={() => setHeroIndex(idx)}
                        hitSlop={8}
                        style={[
                          styles.heroDot,
                          active && styles.heroDotActive,
                        ]}
                      />
                    );
                  })}
                </View>
              </View>
            </TactilePressable>

            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                Bảng tin làng nghề
              </Text>
              <Text style={[styles.seeAll, { color: theme.accent }]}>
                Mới nhất
              </Text>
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
                <Text style={styles.feedStateText}>
                  Chưa có bài viết cộng đồng nào.
                </Text>
              </View>
            )}

            {/* Danh mục nổi bật (Illustrated rounded-square cards) */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleWrap}>
                <View style={styles.sectionAccentBar} />
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                  Danh mục nổi bật
                </Text>
              </View>
              <Pressable onPress={() => setSelectedCat(null)}>
                <Text style={[styles.seeAll, { color: theme.accent }]}>
                  {selectedCat ? 'Bỏ lọc' : 'Xem tất cả ›'}
                </Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catScrollRow}
            >
              {CATEGORIES.map((cat) => {
                const active = selectedCat === cat.key;
                return (
                  <TactilePressable
                    key={cat.key}
                    onPress={() => setSelectedCat(active ? null : cat.key)}
                    scaleTo={0.94}
                    style={[
                      styles.catCard,
                      SOFT_SHADOW,
                      active && styles.catCardActive,
                    ]}
                  >
                    <View style={styles.catImgFrame}>
                      <Image
                        source={CATEGORY_ASSETS[cat.key]}
                        style={styles.catImg}
                        resizeMode="cover"
                      />
                    </View>
                    <Text
                      style={[
                        styles.catLabel,
                        active && styles.catLabelActive,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TactilePressable>
                );
              })}
            </ScrollView>

            {/* Làng nghề tiêu biểu (2-col grid with heart & mint arrow button) */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleWrap}>
                <View style={styles.sectionAccentBar} />
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                  Làng nghề tiêu biểu
                </Text>
              </View>
              <Pressable onPress={() => router.push('/(tabs)/map')}>
                <Text style={[styles.seeAll, { color: theme.accent }]}>
                  Xem tất cả ›
                </Text>
              </Pressable>
            </View>

            {filteredVillages.length === 0 ? (
              <View
                style={[
                  styles.emptyInline,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.emptyInlineText,
                    { color: theme.textSecondary },
                  ]}
                >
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
                        isSaved={user.saved_village_ids.includes(village.id)}
                        onToggleSave={() => toggleSaveVillage(village.id)}
                        imageHeight={isTablet ? 140 : 118}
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
              <View style={styles.sectionTitleWrap}>
                <View style={styles.sectionAccentBar} />
                <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                  Học tập & Khám phá
                </Text>
              </View>
              <Text style={[styles.seeAll, { color: theme.accent }]}>
                {learningPacks.length} gói
              </Text>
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
                  style={[
                    styles.packCard,
                    {
                      backgroundColor: theme.surfaceCard,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Image
                    source={CRAFT_ASSETS_IMG}
                    style={styles.packThumb}
                  />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.packTag}>
                      GÓI BÀI HỌC · {pack.estimated_minutes} PHÚT
                    </Text>
                    <Text
                      numberOfLines={2}
                      style={[styles.packTitle, { color: theme.textPrimary }]}
                    >
                      {pack.title}
                    </Text>
                    <Text style={[styles.packAction, { color: theme.accent }]}>
                      Học & làm Quiz →
                    </Text>
                  </View>
                </TactilePressable>
              ))}
            </ScrollView>

            {/* Apex AI Quick Discovery Strip */}
            <View style={[styles.aiBannerRow, SOFT_SHADOW]}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={styles.contribTitle}>Gợi ý hành trình cùng Apex</Text>
                <Text style={styles.contribSub}>
                  Khám phá tuyến làng nghề & câu chuyện nghệ nhân nổi bật
                </Text>
              </View>
              <ApexAiGlowButton
                label="Khám phá AI"
                onPress={() => router.push('/spotlight')}
              />
            </View>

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
                  <Text style={styles.contribTitle}>
                    Đóng góp câu chuyện làng nghề
                  </Text>
                  <Text style={styles.contribSub}>
                    Dành cho Nghệ nhân & Cộng tác viên lưu giữ di sản
                  </Text>
                </View>
                <View style={styles.contribIconCircle}>
                  <Ionicons
                    name="add"
                    size={22}
                    color={colors.surface.white}
                  />
                </View>
              </View>
            </TactilePressable>
          </StateContainer>
        </ScrollView>
        <BackToTopPill
          visible={showBackTop}
          onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
          style={{ bottom: 92 }}
        />
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 112,
    paddingTop: 10,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  searchBarBright: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderColor: 'rgba(230, 222, 197, 0.55)',
  },
  heroCard: {
    height: 224,
    borderRadius: 24,
    overflow: 'hidden',
    ...SOFT_SHADOW,
  },
  heroBg: { width: '100%', height: '100%', position: 'absolute' },
  heroOverlay: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 12,
    justifyContent: 'space-between',
  },
  heroContent: {
    alignItems: 'flex-start',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#4A8938',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
    marginBottom: 10,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: '#FFFFFF',
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    fontFamily: SERIF_FONT,
    lineHeight: 35,
  },
  heroSubtitle: {
    fontSize: 14.5,
    color: 'rgba(255, 255, 255, 0.94)',
    lineHeight: 20,
    marginTop: 6,
  },
  heroCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3CF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radii.pill,
    marginTop: 12,
  },
  heroCtaText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  heroDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(255, 255, 255, 0.52)',
  },
  heroDotActive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  sectionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  sectionAccentBar: {
    width: 4.5,
    height: 22,
    borderRadius: 3,
    backgroundColor: colors.brand.jadeGreen,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  seeAll: { fontSize: 14.5, fontWeight: '600', color: colors.brand.jadeGreen },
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
  feedStateText: { color: colors.text.secondary, fontSize: 14 },
  catScrollRow: {
    gap: 12,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  catCard: {
    width: 86,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
    paddingBottom: 11,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 7,
  },
  catCardActive: {
    backgroundColor: '#DCF0DD',
  },
  catImgFrame: {
    width: 66,
    height: 66,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  catImg: {
    width: '100%',
    height: '100%',
  },
  catLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  catLabelActive: {
    color: colors.brand.deepGreen,
    fontWeight: '700',
  },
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
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.brown,
  },
  packTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  packAction: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  emptyInline: {
    padding: 20,
    borderRadius: radii.lg,
    backgroundColor: colors.surface.white,
    alignItems: 'center',
  },
  emptyInlineText: { fontSize: 14.5, color: colors.text.secondary },
  aiBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
  },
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
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  contribSub: { fontSize: 13.5, color: colors.text.secondary, marginTop: 2 },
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
    gap: 10,
    flexShrink: 1,
  },
  avatarCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#CFDDD8',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarCircleBtnActive: {
    borderColor: colors.brand.jadeGreen,
  },
  avatarCircleInitials: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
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
