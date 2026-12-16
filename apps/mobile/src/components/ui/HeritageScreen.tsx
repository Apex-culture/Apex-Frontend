import React from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, layout, type UiDemoState } from '@apex/shared';
import { TopCloudsOverlay } from './TopCloudsOverlay';
import { BottomHeritageWaves } from './BottomHeritageWaves';
import { StateContainer } from './StateContainer';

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
});
