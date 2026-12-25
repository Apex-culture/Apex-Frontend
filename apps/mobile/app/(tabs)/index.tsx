import React, { useState } from 'react';
import {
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
import {
  colors,
  matchesVietnameseQuery,
  radii,
  type CraftCategory,
} from '@apex/shared';
import { ApexBrandHeader } from '@/components/ui/ApexLogo';
import {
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
import { useMobileStore } from '@/services/MobileStoreContext';
import { CATEGORY_ASSETS, HERITAGE_ASSETS } from '@/constants/heritageAssets';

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
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<CraftCategory | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const {
    isSmallPhone,
    isTablet,
    gridColumns,
    screenPadding,
    maxContentWidth,
  } = useResponsive();
  const heroHeight = isTablet ? 236 : isSmallPhone ? 188 : 208;
  const activeSlide = HERO_SLIDES[heroIndex] ?? HERO_SLIDES[0];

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
          />

          <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
            {/* Hero Banner matching reference layout */}
            <TactilePressable
              onPress={() => router.push(activeSlide.route)}
              scaleTo={0.985}
              style={[styles.heroCard, { height: heroHeight }]}
            >
              <Image source={{ uri: activeSlide.image }} style={styles.heroBg} />
              <View style={styles.heroOverlay}>
                <View style={styles.heroContent}>
                  <View style={styles.heroBadge}>
                    <Ionicons name="star" size={11} color={colors.brand.gold} />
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
                      size={14}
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

            {/* Danh mục nổi bật (Illustrated rounded-square cards) */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleWrap}>
                <View style={styles.sectionAccentBar} />
                <Text style={styles.sectionTitle}>Danh mục nổi bật</Text>
              </View>
              <Pressable onPress={() => setSelectedCat(null)}>
                <Text style={styles.seeAll}>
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
                <Text style={styles.sectionTitle}>Làng nghề tiêu biểu</Text>
              </View>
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
                        isSaved={user.saved_village_ids.includes(village.id)}
                        onToggleSave={() => toggleSaveVillage(village.id)}
                        imageHeight={isTablet ? 132 : 108}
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
                <Text style={styles.sectionTitle}>Học tập & Khám phá</Text>
              </View>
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
                  <Image
                    source={CRAFT_ASSETS_IMG}
                    style={styles.packThumb}
                  />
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
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 108,
    paddingTop: 10,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroCard: {
    height: 208,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.35)',
    ...SOFT_SHADOW,
  },
  heroBg: { width: '100%', height: '100%', position: 'absolute' },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 52, 41, 0.46)',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
    justifyContent: 'space-between',
  },
  heroContent: {
    alignItems: 'flex-start',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(23, 99, 75, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.55)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    marginBottom: 8,
  },
  heroBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: colors.surface.white,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.surface.white,
    fontFamily: SERIF_FONT,
    lineHeight: 31,
  },
  heroSubtitle: {
    fontSize: 12.5,
    color: 'rgba(255, 253, 245, 0.90)',
    lineHeight: 17,
    marginTop: 4,
  },
  heroCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brand.goldSoft,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: radii.pill,
    marginTop: 10,
  },
  heroCtaText: {
    fontSize: 12.5,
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
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 253, 245, 0.48)',
  },
  heroDotActive: {
    width: 16,
    backgroundColor: colors.surface.white,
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
    gap: 8,
  },
  sectionAccentBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: colors.brand.jadeGreen,
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  seeAll: { fontSize: 12.5, fontWeight: '600', color: colors.brand.jadeGreen },
  catScrollRow: {
    gap: 10,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  catCard: {
    width: 82,
    borderRadius: 20,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingTop: 8,
    paddingBottom: 9,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  catCardActive: {
    backgroundColor: colors.surface.jadeTint,
    borderColor: colors.brand.jadeGreen,
  },
  catImgFrame: {
    width: 58,
    height: 58,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: colors.surface.cream,
  },
  catImg: {
    width: '100%',
    height: '100%',
  },
  catLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  catLabelActive: {
    color: colors.brand.jadeGreen,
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
