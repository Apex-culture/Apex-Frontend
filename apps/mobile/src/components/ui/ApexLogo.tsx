import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BRAND_INFO, colors } from '@apex/shared';
import { SERIF_FONT } from './HeritageDecorations';
import { useAppTheme } from '@/theme/useAppTheme';

export function ApexLotusMark({ size = 36 }: { size?: number }) {
  const theme = useAppTheme();
  const outerStroke = theme.isDark ? '#FFFFFF' : colors.brand.deepGreen;
  const accentStroke = theme.isDark ? theme.accent : colors.brand.jadeGreen;
  const innerFill = theme.isDark ? '#1E372E' : '#E6F1EC';

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Cánh sen trung tâm */}
      <Path
        d="M32 6C24 16 22 27 32 39C42 27 40 16 32 6Z"
        stroke={accentStroke}
        strokeWidth="3.2"
        fill={innerFill}
      />
      <Path
        d="M32 14C28.5 20 28.5 26 32 32C35.5 26 35.5 20 32 14Z"
        stroke={outerStroke}
        strokeWidth="2"
      />
      {/* Hai cánh xoắn di sản hai bên */}
      <Path
        d="M27 39C16 40 9 32 11 23C13 17 20 17 23 22C25 26 22 31 18 30C16 29.5 16 26.5 18 26"
        stroke={outerStroke}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M37 39C48 40 55 32 53 23C51 17 44 17 41 22C39 26 42 31 46 30C48 29.5 48 26.5 46 26"
        stroke={outerStroke}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      {/* Đài sen dưới */}
      <Path d="M26 45H38L32 53L26 45Z" fill={accentStroke} />
      <Path d="M29 45H35L32 49L29 45Z" fill={colors.brand.gold} />
    </Svg>
  );
}

export function ApexBrandHeader({ compact = false }: { compact?: boolean }) {
  const theme = useAppTheme();
  if (compact) {
    return (
      <View style={styles.compactRow}>
        <ApexLotusMark size={30} />
        <View>
          <Text style={[styles.compactTitle, { color: theme.textPrimary }]}>
            {BRAND_INFO.name}
          </Text>
          <Text style={[styles.compactSlogan, { color: theme.textSecondary }]}>
            {BRAND_INFO.slogan}
          </Text>
        </View>
      </View>
    );
  }
  return (
    <View style={styles.centered}>
      <ApexLotusMark size={54} />
      <Text style={[styles.largeTitle, { color: theme.textPrimary }]}>
        {BRAND_INFO.name}
      </Text>
      <Text style={[styles.subtitle, { color: theme.accent }]}>
        Làng nghề Việt Nam
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { alignItems: 'center', gap: 1 },
  largeTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    letterSpacing: 0.6,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
    letterSpacing: 0.3,
  },
  compactRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  compactTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    lineHeight: 24,
  },
  compactSlogan: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.brand.brown,
  },
});
