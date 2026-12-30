import React from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  layout,
  radii,
  type CraftStep,
  type HistoricalMilestone,
  type UiDemoState,
} from '@apex/shared';
import { StateContainer } from './Feedback';
import {
  BottomHeritageWaves,
  SERIF_FONT,
  SOFT_SHADOW,
  TopCloudsOverlay,
} from './HeritageDecorations';
import { TactilePressable } from './TactilePressable';
import { useResponsive } from './useResponsive';
import { useAppTheme } from '@/theme/useAppTheme';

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
          <TactilePressable
            onPress={() => onSelectStep?.(step)}
            scaleTo={0.95}
            style={styles.stepCard}
          >
            <View style={[styles.stepImgWrap, SOFT_SHADOW]}>
              <Image source={{ uri: step.media_url }} style={styles.stepImg} />
              <View style={styles.stepIndexBadge}>
                <Text style={styles.stepIndexText}>{idx + 1}</Text>
              </View>
            </View>
            <Text style={styles.stepLabel} numberOfLines={1}>
              {step.short_label}
            </Text>
          </TactilePressable>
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
        <TactilePressable
          onPress={onBack}
          hitSlop={10}
          scaleTo={0.92}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          style={[styles.headerBack, SOFT_SHADOW]}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color={colors.brand.deepGreen}
          />
        </TactilePressable>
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
  const { screenPadding, maxContentWidth } = useResponsive();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const topSafePadding =
    Math.max(
      insets.top,
      Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0
    ) + 8;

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
    <View style={[styles.screenCanvas, { backgroundColor: theme.surface }]}>
      {showTopClouds && !theme.isDark && <TopCloudsOverlay />}
      {scrollable ? (
        <ScrollView
          style={{
            flex: 1,
            zIndex: layout.zIndex.content,
            ...(Platform.OS === 'web' ? { minHeight: 0 } : {}),
          }}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: topSafePadding,
              paddingHorizontal: screenPadding,
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
            showBottomWave && { paddingBottom: layout.bottomWaveSafePadding },
            contentStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {inner}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.staticContent,
            {
              paddingTop: topSafePadding,
              paddingHorizontal: screenPadding,
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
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
    ...(Platform.OS === 'web' ? { minHeight: 0 } : {}),
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 12,
    paddingBottom: 32,
  },
  staticContent: {
    flex: 1,
    zIndex: layout.zIndex.content,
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
  timelineWrap: { gap: 10 },
  timelineRow: { flexDirection: 'row', gap: 12 },
  timelineRail: { width: 14, alignItems: 'center' },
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
  timelineContent: { flex: 1, paddingBottom: 10 },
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
  stepCard: { width: 94, alignItems: 'center' },
  stepImgWrap: {
    position: 'relative',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  stepImg: {
    width: 88,
    height: 76,
    backgroundColor: colors.surface.parchment,
  },
  stepIndexBadge: {
    position: 'absolute',
    top: 5,
    left: 5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIndexText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text.onPrimary,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    marginTop: 6,
    textAlign: 'center',
  },
  stepArrow: { marginBottom: 18 },
});
