import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import {
  AnimatedLikePill,
  ApexAiGlowButton,
  ApexHeader,
  ApexIcon,
  BookmarkPopButton,
  CraftCategorySvg,
  CraftProcessStepper,
  CraftVillageCard,
  GoldPillButton,
  HeritageFlipCard,
  HeritagePillBadge,
  HeritageProgressBar,
  HeritageRangeSlider,
  HeritageScreen,
  HeritageShimmerBlock,
  HeritageThemeSwitch,
  HeritageTimeline,
  HeritageWheelLoader,
  LocationChip,
  NeobrutalistButton,
  NotificationBellButton,
  OverlapStatCard,
  PrimaryButton,
  QuizOptionCard,
  SearchBar,
  SecondaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  Tilt3DButton,
  VillageListItem,
  type ApexIconName,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

const ALL_ICONS: Array<{ name: ApexIconName; variant: 'outline' | 'filled' }> = [
  { name: 'home', variant: 'filled' },
  { name: 'mapPin', variant: 'filled' },
  { name: 'search', variant: 'outline' },
  { name: 'bell', variant: 'outline' },
  { name: 'heart', variant: 'filled' },
  { name: 'bookOpen', variant: 'outline' },
  { name: 'trophy', variant: 'filled' },
  { name: 'playBadge', variant: 'filled' },
  { name: 'camera', variant: 'outline' },
  { name: 'user', variant: 'filled' },
  { name: 'settings', variant: 'outline' },
  { name: 'calendar', variant: 'outline' },
  { name: 'helpCircle', variant: 'outline' },
  { name: 'share', variant: 'filled' },
  { name: 'share', variant: 'outline' },
];

export default function UiKitShowcaseScreen() {
  const router = useRouter();
  const { villages } = useMobileStore();
  const [search, setSearch] = useState('');
  const [selectedQuiz, setSelectedQuiz] = useState('A');
  const [demoLiked, setDemoLiked] = useState(false);
  const [demoSaved, setDemoSaved] = useState(false);
  const [demoScenicDark, setDemoScenicDark] = useState(false);
  const [demoCosmicDark, setDemoCosmicDark] = useState(true);
  const [demoRadius, setDemoRadius] = useState(25);
  const [demoBudget, setDemoBudget] = useState(200);
  const sampleVillage = villages[0];

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <ApexHeader title="Apex UI Kit & Core Components" onBack={() => safeBack(router)} />

      {/* 1. Icon Set (15 icons) */}
      <Text style={styles.sectionTitle}>1. Icon Set (Outline & Filled)</Text>
      <View style={[styles.panel, SOFT_SHADOW]}>
        <View style={styles.iconGrid}>
          {ALL_ICONS.map((icon, idx) => (
            <ApexIcon
              key={`${icon.name}-${idx}`}
              name={icon.name}
              variant={icon.variant}
              size={22}
              tile
              tileSize={48}
            />
          ))}
        </View>
        <View style={styles.craftRow}>
          {(['Gốm', 'Mộc', 'Dệt', 'Tranh'] as const).map((cat) => (
            <View key={cat} style={styles.craftItem}>
              <View style={styles.craftCircle}>
                <CraftCategorySvg category={cat} />
              </View>
              <Text style={styles.craftLabel}>{cat}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 2. UI Elements */}
      <Text style={styles.sectionTitle}>2. UI Elements</Text>
      <View style={[styles.panel, SOFT_SHADOW, { gap: 12 }]}>
        <View style={styles.buttonRow}>
          <PrimaryButton label="Button Chính" onPress={() => {}} />
          <SecondaryButton label="Button Phụ" onPress={() => {}} />
          <LocationChip label="Thẻ" onPress={() => {}} />
        </View>
        <GoldPillButton label="Khám phá ->" onPress={() => {}} />
        <SearchBar value={search} onChangeText={setSearch} placeholder="Tìm kiếm..." />
      </View>

      {/* 3. UI Components */}
      <Text style={styles.sectionTitle}>3. UI Components</Text>
      <View style={{ gap: 12 }}>
        {sampleVillage && (
          <VillageListItem
            title="Hội An"
            subtitle="Quảng Nam"
            imageUrl={sampleVillage.hero_image}
            onPress={() => router.push(`/villages/${sampleVillage.slug}`)}
          />
        )}

        <View style={styles.inlineRow}>
          <HeritagePillBadge label="Nghề truyền thống" variant="gold" />
          <NotificationBellButton count={2} onPress={() => {}} />
        </View>

        <HeritageProgressBar progress={70} />

        {/* 4. Quiz Option Card */}
        <Text style={styles.sectionTitle}>4. Quiz Option Card</Text>
        <QuizOptionCard
          letter="A"
          label="Quảng Nam"
          state={selectedQuiz === 'A' ? 'selected' : 'idle'}
          onPress={() => setSelectedQuiz('A')}
        />
        <QuizOptionCard
          letter="B"
          label="Huế"
          state={selectedQuiz === 'B' ? 'selected' : 'idle'}
          onPress={() => setSelectedQuiz('B')}
        />

        {/* 5. Village Card, Timeline & Process Stepper */}
        {sampleVillage && (
          <>
            <Text style={styles.sectionTitle}>5. Village Card, Timeline & Stepper</Text>
            <View style={{ width: '56%' }}>
              <CraftVillageCard
                village={sampleVillage}
                isSaved
                onToggleSave={() => {}}
                onPress={() => router.push(`/villages/${sampleVillage.slug}`)}
              />
            </View>
            <View style={[styles.panel, SOFT_SHADOW]}>
              <HeritageTimeline milestones={sampleVillage.history_timeline} />
            </View>
            <CraftProcessStepper steps={sampleVillage.craft_steps} />
          </>
        )}

        {/* 6. Micro-Interactions & Motion Showcase */}
        <Text style={styles.sectionTitle}>6. Micro-Interactions & Motion</Text>
        <View style={[styles.panel, SOFT_SHADOW, { gap: 14 }]}>
          <View style={styles.buttonRow}>
            <AnimatedLikePill
              liked={demoLiked}
              count={demoLiked ? 69 : 68}
              onPress={() => setDemoLiked((p) => !p)}
            />
            <BookmarkPopButton
              saved={demoSaved}
              onPress={() => setDemoSaved((p) => !p)}
            />
            <ApexAiGlowButton label="Hỏi Apex AI" onPress={() => {}} />
          </View>

          <View style={styles.buttonRow}>
            <NeobrutalistButton label="Xem làng nghề!" onPress={() => {}} />
            <Tilt3DButton label="Khám phá" activeLabel="Bấm ngay!" onPress={() => {}} />
          </View>

          <View style={styles.inlineRow}>
            <HeritageThemeSwitch
              value={demoScenicDark}
              onValueChange={setDemoScenicDark}
              variant="scenic"
            />
            <HeritageThemeSwitch
              value={demoCosmicDark}
              onValueChange={setDemoCosmicDark}
              variant="cosmic"
            />
            <HeritageWheelLoader size={46} />
          </View>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <OverlapStatCard
              title="Đã khám phá"
              value="12 làng"
              subtitle="Tháng này +3"
              accentColor={colors.brand.gold}
              icon="map-outline"
              style={{ flex: 1 }}
            />
            <OverlapStatCard
              title="Điểm di sản"
              value="480 đ"
              subtitle="Người giữ lửa"
              accentColor="#48C99A"
              icon="trophy-outline"
              style={{ flex: 1 }}
            />
          </View>

          <HeritageFlipCard
            frontTitle="Người giữ lửa Thanh Hà"
            backBody="Gốm Thanh Hà nung mộc trong lò bầu 24 giờ hoàn toàn không dùng men hóa học!"
          />

          <HeritageRangeSlider
            label="Bán kính tìm làng nghề"
            value={demoRadius}
            min={5}
            max={100}
            step={5}
            unit=" km"
            variant="jade"
            onChange={setDemoRadius}
          />
          <HeritageRangeSlider
            label="Ngân sách trải nghiệm"
            value={demoBudget}
            min={50}
            max={500}
            step={10}
            unit="k VNĐ"
            variant="gold"
            onChange={setDemoBudget}
          />

          <View style={{ gap: 8 }}>
            <HeritageShimmerBlock width="55%" height={12} />
            <HeritageShimmerBlock width="100%" height={14} />
          </View>
        </View>
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginTop: 16,
    marginBottom: 8,
  },
  panel: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  craftRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
  },
  craftItem: {
    alignItems: 'center',
    gap: 4,
  },
  craftCircle: {
    width: 48,
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  craftLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
