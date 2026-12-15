import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  layout,
  radii,
  type CraftStep,
  type HistoricalMilestone,
  type UiDemoState,
  type Village,
} from '@apex/shared';
import { ApexIcon } from './ApexIcon';
import {
  BottomHeritageWaves,
  SERIF_FONT,
  SOFT_SHADOW,
  TopCloudsOverlay,
} from './HeritageDecorations';
import { StateContainer } from './Primitives';

// ============================================================================
// 1. SEARCH BAR (Ô tìm kiếm pill chuẩn UI Elements)
// ============================================================================

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Tìm làng nghề, nghệ nhân...',
  onClear,
  style,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.searchBox, SOFT_SHADOW, style]}>
      <ApexIcon name="search" size={18} color={colors.text.secondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.text.secondary}
        style={styles.searchInput}
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
          hitSlop={8}
        >
          <Ionicons name="close-circle" size={18} color={colors.text.secondary} />
        </Pressable>
      )}
    </View>
  );
}

// ============================================================================
// 2. LOCATION CHIP ("Thẻ 📍" chuẩn UI Elements)
// ============================================================================

export function LocationChip({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.locationChip,
        pressed && onPress ? { opacity: 0.85 } : null,
        style,
      ]}
    >
      <Text style={styles.locationChipText}>{label}</Text>
      <ApexIcon
        name="mapPin"
        size={14}
        variant="filled"
        color={colors.brand.gold}
      />
    </Pressable>
  );
}

// ============================================================================
// 3. HERITAGE PILL BADGE ("⭐ Nghề truyền thống" chuẩn UI Components)
// ============================================================================

export function HeritagePillBadge({
  label,
  variant = 'gold',
  showStar = true,
  style,
}: {
  label: string;
  variant?: 'gold' | 'jade' | 'terracotta';
  showStar?: boolean;
  style?: ViewStyle;
}) {
  const bg =
    variant === 'gold'
      ? colors.brand.goldSoft
      : variant === 'jade'
      ? colors.surface.jadeTint
      : '#F6E5DA';
  const textColor =
    variant === 'gold'
      ? colors.brand.deepGreen
      : variant === 'jade'
      ? colors.brand.jadeGreen
      : colors.brand.brown;

  return (
    <View style={[styles.pillBadge, { backgroundColor: bg }, style]}>
      {showStar && (
        <ApexIcon
          name="star"
          size={14}
          variant="filled"
          color={variant === 'gold' ? colors.brand.gold : textColor}
        />
      )}
      <Text style={[styles.pillBadgeText, { color: textColor }]}>{label}</Text>
    </View>
  );
}

// ============================================================================
// 4. HERITAGE PROGRESS BAR ("70%" chuẩn UI Components)
// ============================================================================

export function HeritageProgressBar({
  progress,
  label,
  showPercent = true,
  style,
}: {
  /** Giá trị từ 0 đến 100 */
  progress: number;
  label?: string;
  showPercent?: boolean;
  style?: ViewStyle;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <View style={[styles.progressContainer, SOFT_SHADOW, style]}>
      {label ? <Text style={styles.progressLabel}>{label}</Text> : null}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${clamped}%` }]} />
      </View>
      {showPercent && (
        <Text style={styles.progressPercent}>{clamped}%</Text>
      )}
    </View>
  );
}

// ============================================================================
// 5. NOTIFICATION BELL BUTTON ("🔔 2" chuẩn UI Components)
// ============================================================================

export function NotificationBellButton({
  count = 0,
  onPress,
  style,
}: {
  count?: number;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.bellBtn,
        SOFT_SHADOW,
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      <ApexIcon name="bell" size={20} color={colors.brand.deepGreen} />
      {count > 0 && (
        <View style={styles.bellBadge}>
          <Text style={styles.bellBadgeText}>{count > 9 ? '9+' : count}</Text>
        </View>
      )}
    </Pressable>
  );
}

// ============================================================================
// 6. VILLAGE LIST ITEM ("Hội An — Quảng Nam >" chuẩn UI Components)
// ============================================================================

export function VillageListItem({
  title,
  subtitle,
  imageUrl,
  onPress,
  style,
}: {
  title: string;
  subtitle: string;
  imageUrl: string;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.listItem,
        SOFT_SHADOW,
        pressed && { opacity: 0.92 },
        style,
      ]}
    >
      <Image source={{ uri: imageUrl }} style={styles.listThumb} />
      <View style={styles.listTextWrap}>
        <Text style={styles.listTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.listSubtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.brand.jadeGreen} />
    </Pressable>
  );
}

// ============================================================================
// 7. CRAFT VILLAGE CARD (Thẻ làng nghề dạng lưới chuẩn Home)
// ============================================================================

export function CraftVillageCard({
  village,
  isSaved = false,
  onToggleSave,
  onPress,
  style,
}: {
  village: Village;
  isSaved?: boolean;
  onToggleSave?: () => void;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.villageCard,
        SOFT_SHADOW,
        pressed && { opacity: 0.92 },
        style,
      ]}
    >
      <View style={styles.villageImgWrap}>
        <Image source={{ uri: village.hero_image }} style={styles.villageImg} />
        {onToggleSave && (
          <Pressable
            onPress={onToggleSave}
            hitSlop={8}
            style={styles.saveFab}
          >
            <ApexIcon
              name="heart"
              size={15}
              variant={isSaved ? 'filled' : 'outline'}
              color={isSaved ? colors.semantic.error : colors.brand.jadeGreen}
            />
          </Pressable>
        )}
      </View>
      <View style={styles.villageBody}>
        <Text style={styles.villageName} numberOfLines={1}>
          {village.name}
        </Text>
        <View style={styles.villageMetaRow}>
          <ApexIcon
            name="mapPin"
            size={12}
            variant="filled"
            color={colors.brand.jadeGreen}
          />
          <Text style={styles.villageLoc} numberOfLines={1}>
            {village.district}, {village.province}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

// ============================================================================
// 8. HERITAGE TIMELINE ("Hành trình làng nghề")
// ============================================================================

export function HeritageTimeline({
  milestones,
}: {
  milestones: HistoricalMilestone[];
}) {
  return (
    <View style={styles.timelineWrap}>
      {milestones.map((item, idx) => {
        const isLast = idx === milestones.length - 1;
        return (
          <View key={item.id} style={styles.timelineRow}>
            <View style={styles.timelineRail}>
              <View
                style={[
                  styles.timelineDot,
                  isLast && { backgroundColor: colors.brand.gold },
                ]}
              />
              {!isLast && <View style={styles.timelineLine} />}
            </View>
            <View style={styles.timelineContent}>
              <Text style={styles.timelineEra}>
                {item.era}: <Text style={styles.timelineTitle}>{item.title}</Text>
              </Text>
              <Text style={styles.timelineDesc}>{item.description}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ============================================================================
// 9. CRAFT PROCESS STEPPER ("Quy trình chế tác")
// ============================================================================

export function CraftProcessStepper({
  steps,
  onSelectStep,
}: {
  steps: CraftStep[];
  onSelectStep?: (step: CraftStep) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.stepperRow}
    >
      {steps.map((step, idx) => (
        <React.Fragment key={step.id}>
          <Pressable
            onPress={() => onSelectStep?.(step)}
            style={styles.stepCard}
          >
            <Image source={{ uri: step.media_url }} style={styles.stepImg} />
            <Text style={styles.stepLabel} numberOfLines={1}>
              {step.short_label}
            </Text>
          </Pressable>
          {idx < steps.length - 1 && (
            <Ionicons
              name="arrow-forward"
              size={16}
              color={colors.brand.jadeGreen}
              style={styles.stepArrow}
            />
          )}
        </React.Fragment>
      ))}
    </ScrollView>
  );
}

// ============================================================================
// 10. QUIZ OPTION CARD (Đáp án A/B/C/D chuẩn Quiz khám phá)
// ============================================================================

export function QuizOptionCard({
  letter,
  label,
  state,
  onPress,
  disabled,
}: {
  letter: string;
  label: string;
  state: 'idle' | 'selected' | 'correct' | 'wrong';
  onPress: () => void;
  disabled?: boolean;
}) {
  const isHighlighted = state === 'selected' || state === 'correct';
  const isWrong = state === 'wrong';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.quizOption,
        SOFT_SHADOW,
        isHighlighted && styles.quizOptionActive,
        isWrong && styles.quizOptionWrong,
        pressed && !disabled ? { opacity: 0.9 } : null,
      ]}
    >
      <Text
        style={[
          styles.quizLetter,
          isHighlighted && { color: colors.text.onPrimary },
          isWrong && { color: colors.semantic.error },
        ]}
      >
        {letter}
      </Text>
      <Text
        style={[
          styles.quizLabel,
          isHighlighted && { color: colors.text.onPrimary },
          isWrong && { color: colors.semantic.error },
        ]}
      >
        {label}
      </Text>
      {isHighlighted && (
        <Ionicons
          name="checkmark-circle"
          size={20}
          color={colors.text.onPrimary}
        />
      )}
      {isWrong && (
        <Ionicons name="close-circle" size={20} color={colors.semantic.error} />
      )}
    </Pressable>
  );
}

// ============================================================================
// 11. APEX HEADER & HERITAGE SCREEN CONTAINER (Chuẩn 4 trạng thái UI)
// ============================================================================

export function ApexHeader({
  title,
  onBack,
  rightSlot,
}: {
  title: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={10} style={styles.headerBack}>
          <Ionicons name="chevron-back" size={24} color={colors.brand.deepGreen} />
        </Pressable>
      ) : (
        <View style={styles.headerSpacer} />
      )}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.headerRight}>{rightSlot}</View>
    </View>
  );
}

export function HeritageScreen({
  children,
  showTopClouds = true,
  showBottomWave = false,
  uiState = 'loaded',
  emptyTitle,
  emptyDescription,
  onRetry,
  scrollable = true,
  contentStyle,
}: {
  children: React.ReactNode;
  showTopClouds?: boolean;
  showBottomWave?: boolean;
  uiState?: UiDemoState;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  scrollable?: boolean;
  contentStyle?: ViewStyle;
}) {
  const inner = (
    <StateContainer
      uiState={uiState}
      emptyTitle={emptyTitle}
      emptySubtitle={emptyDescription}
      onRetry={onRetry ?? (() => {})}
    >
      {children}
    </StateContainer>
  );

  return (
    <View style={styles.screenCanvas}>
      {showTopClouds && <TopCloudsOverlay />}
      {scrollable ? (
        <ScrollView
          style={{ zIndex: layout.zIndex.content }}
          contentContainerStyle={[
            styles.scrollContent,
            showBottomWave && { paddingBottom: layout.bottomWaveSafePadding },
            contentStyle,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {inner}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.staticContent,
            showBottomWave && { paddingBottom: layout.bottomWaveSafePadding },
            contentStyle,
          ]}
        >
          {inner}
        </View>
      )}
      {showBottomWave && <BottomHeritageWaves />}
    </View>
  );
}

const styles = StyleSheet.create({
  screenCanvas: {
    flex: 1,
    backgroundColor: colors.surface.cream,
  },
  scrollContent: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: 12,
    paddingBottom: 32,
  },
  staticContent: {
    flex: 1,
    zIndex: layout.zIndex.content,
    paddingHorizontal: layout.screenPadding,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    zIndex: layout.zIndex.floating,
  },
  headerBack: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: { width: 38 },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: SERIF_FONT,
    fontSize: 20,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginHorizontal: 8,
  },
  headerRight: {
    minWidth: 38,
    alignItems: 'flex-end',
  },
  searchBox: {
    height: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.gold,
    alignSelf: 'flex-start',
  },
  locationChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  pillBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.parchment,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
  },
  progressPercent: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
    minWidth: 36,
    textAlign: 'right',
  },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: radii.pill,
    backgroundColor: colors.semantic.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  bellBadgeText: {
    color: colors.surface.white,
    fontSize: 10,
    fontWeight: '700',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 10,
    gap: 12,
  },
  listThumb: {
    width: 68,
    height: 52,
    borderRadius: radii.md,
    backgroundColor: colors.surface.parchment,
  },
  listTextWrap: {
    flex: 1,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  listSubtitle: {
    fontSize: 13,
    color: colors.text.secondary,
    marginTop: 2,
  },
  villageCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  villageImgWrap: {
    position: 'relative',
  },
  villageImg: {
    width: '100%',
    height: 112,
    backgroundColor: colors.surface.parchment,
  },
  saveFab: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    backgroundColor: colors.overlay.floatingControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  villageBody: {
    padding: 10,
  },
  villageName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  villageMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  villageLoc: {
    fontSize: 12,
    color: colors.text.secondary,
    flex: 1,
  },
  timelineWrap: {
    gap: 10,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineRail: {
    width: 14,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    marginTop: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border.subtle,
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 10,
  },
  timelineEra: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  timelineTitle: {
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  timelineDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text.secondary,
    marginTop: 3,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  stepCard: {
    width: 92,
    alignItems: 'center',
  },
  stepImg: {
    width: 88,
    height: 76,
    borderRadius: radii.md,
    backgroundColor: colors.surface.parchment,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    marginTop: 6,
    textAlign: 'center',
  },
  stepArrow: {
    marginBottom: 18,
  },
  quizOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  quizOptionActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  quizOptionWrong: {
    backgroundColor: colors.semantic.errorBg,
    borderColor: colors.semantic.error,
  },
  quizLetter: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    width: 20,
  },
  quizLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
  },
});
