import React, { useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
  CraftCategorySvg,
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import { GoldPillButton, StateContainer } from '@/components/ui/Primitives';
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
    user,
    requireAuth,
  } = useMobileStore();
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<CraftCategory | null>(null);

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

  return (
    <HeritageMobileCanvas showTopClouds>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Header */}
          <View style={styles.header}>
            <ApexBrandHeader compact />
            <Pressable
              onPress={() => router.push('/spotlight')}
              style={styles.bellBtn}
            >
              <Ionicons
                name="notifications-outline"
                size={21}
                color={colors.brand.jadeGreen}
              />
              <View style={styles.badgeDot}>
                <Text style={styles.badgeNum}>2</Text>
              </View>
            </Pressable>
          </View>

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
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={colors.brand.jadeGreen} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Tìm làng nghề, nghệ nhân..."
              placeholderTextColor={colors.text.secondary}
              style={styles.searchInput}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={colors.text.secondary}
                />
              </Pressable>
            )}
          </View>

          <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
            {/* Hero Banner matching 2. Trang chủ */}
            <Pressable
              onPress={() => router.push('/spotlight')}
              style={styles.heroCard}
            >
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
                }}
                style={styles.heroBg}
              />
              <View style={styles.heroOverlay}>
                <Text style={styles.heroTitle}>Tinh hoa{'\n'}nghề Việt</Text>
                <GoldPillButton
                  label="Khám phá"
                  iconRight="arrow-forward"
                  onPress={() => router.push('/(tabs)/map')}
                  style={{ alignSelf: 'flex-start', marginTop: 10 }}
                />
              </View>
            </Pressable>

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
                  <Pressable
                    key={cat.key}
                    onPress={() => setSelectedCat(active ? null : cat.key)}
                    style={styles.catItem}
                  >
                    <View
                      style={[
                        styles.catCircle,
                        active && styles.catCircleActive,
                      ]}
                    >
                      <CraftCategorySvg
                        category={cat.key}
                        color={
                          active
                            ? colors.text.onPrimary
                            : colors.brand.jadeGreen
                        }
                      />
                    </View>
                    <Text style={styles.catLabel}>{cat.label}</Text>
                  </Pressable>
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
              <View style={styles.emptyInline}>
                <Text style={styles.emptyInlineText}>
                  Không tìm thấy làng nghề khớp với “{query}”.
                </Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {filteredVillages.map((village) => (
                  <Pressable
                    key={village.id}
                    onPress={() => router.push(`/villages/${village.slug}`)}
                    style={styles.villageCard}
                  >
                    <Image
                      source={{ uri: village.hero_image }}
                      style={styles.villageImg}
                    />
                    <View style={styles.villageBody}>
                      <View style={styles.locRow}>
                        <Ionicons
                          name="location"
                          size={12}
                          color={colors.brand.jadeGreen}
                        />
                        <Text numberOfLines={1} style={styles.villageName}>
                          {village.name.replace('Làng ', '')}
                        </Text>
                      </View>
                      <Text numberOfLines={1} style={styles.villageLoc}>
                        {village.district}, {village.province}
                      </Text>
                    </View>
                  </Pressable>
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
              contentContainerStyle={{ gap: 12 }}
            >
              {learningPacks.map((pack) => (
                <Pressable
                  key={pack.id}
                  onPress={() => router.push(`/learning/${pack.village_slug}`)}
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
                </Pressable>
              ))}
            </ScrollView>

            {/* Community Contribution Banner with Watercolor Landscape */}
            <Pressable
              onPress={() =>
                requireAuth(
                  'Đăng nhập để gửi tư liệu, video hoặc câu chuyện làng nghề cùng cộng đồng Apex.',
                  () => router.push('/contribute/new')
                )
              }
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
            </Pressable>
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
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 253, 245, 0.92)',
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: colors.semantic.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeNum: { color: '#fff', fontSize: 9.5, fontWeight: '700' },
  greeting: { gap: 2 },
  greetTitle: {
    fontSize: 25,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  greetSub: { fontSize: 13, color: colors.text.secondary },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.white,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 11,
    ...SOFT_SHADOW,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: colors.text.primary },
  heroCard: {
    height: 156,
    borderRadius: 24,
    overflow: 'hidden',
    ...SOFT_SHADOW,
  },
  heroBg: { width: '100%', height: '100%', position: 'absolute' },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.44)',
    padding: 18,
    justifyContent: 'center',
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
  catRow: { flexDirection: 'row', justifyContent: 'space-between' },
  catItem: { alignItems: 'center', gap: 6, flex: 1 },
  catCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.brand.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCircleActive: { backgroundColor: colors.brand.jadeGreen },
  catLabel: { fontSize: 12.5, fontWeight: '600', color: colors.brand.deepGreen },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  villageCard: {
    width: '48%',
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    overflow: 'hidden',
    ...SOFT_SHADOW,
  },
  villageImg: { width: '100%', height: 102 },
  villageBody: { padding: 10, gap: 3 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  villageName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    flex: 1,
  },
  villageLoc: { fontSize: 11.5, color: colors.text.secondary, paddingLeft: 16 },
  packCard: {
    width: 264,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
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
});
