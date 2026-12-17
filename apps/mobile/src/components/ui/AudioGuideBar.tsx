import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import type { AudioGuideStatus } from '@/hooks/useVillageAudioGuide';
import { SOFT_SHADOW } from './HeritageDecorations';

interface AudioGuideBarProps {
  status: AudioGuideStatus;
  errorMessage?: string | null;
  autoPlay: boolean;
  onChangeAutoPlay: (value: boolean) => void;
  onTogglePlayPause: () => void;
  onStop: () => void;
}

export function AudioGuideBar({
  status,
  errorMessage,
  autoPlay,
  onChangeAutoPlay,
  onTogglePlayPause,
  onStop,
}: AudioGuideBarProps) {
  const bar1 = useRef(new Animated.Value(0.4)).current;
  const bar2 = useRef(new Animated.Value(0.9)).current;
  const bar3 = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (status !== 'speaking') {
      bar1.setValue(0.4);
      bar2.setValue(0.7);
      bar3.setValue(0.5);
      return;
    }

    const pulse = (val: Animated.Value, duration: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0.3,
            duration,
            useNativeDriver: true,
          }),
        ])
      );

    const a1 = pulse(bar1, 320);
    const a2 = pulse(bar2, 420);
    const a3 = pulse(bar3, 280);
    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [status, bar1, bar2, bar3]);

  const primaryLabel =
    status === 'loading'
      ? 'Đang tải...'
      : status === 'idle'
      ? 'Nghe thuyết minh'
      : status === 'speaking'
      ? 'Tạm dừng'
      : 'Tiếp tục';

  const primaryIcon: keyof typeof Ionicons.glyphMap =
    status === 'speaking' ? 'pause' : 'volume-high';

  const statusText =
    status === 'loading'
      ? 'Đang tải âm thanh...'
      : status === 'speaking'
      ? 'Đang thuyết minh...'
      : status === 'paused'
      ? 'Đã tạm dừng thuyết minh'
      : 'Thuyết minh AI (Audio Guide)';

  return (
    <View
      style={[
        styles.card,
        SOFT_SHADOW,
        status === 'speaking' && styles.cardActive,
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.waveBox}>
          {status === 'loading' ? (
            <ActivityIndicator size="small" color={colors.brand.jadeGreen} />
          ) : status === 'speaking' ? (
            <View style={styles.waveBars}>
              <Animated.View
                style={[styles.bar, { transform: [{ scaleY: bar1 }] }]}
              />
              <Animated.View
                style={[styles.bar, { transform: [{ scaleY: bar2 }] }]}
              />
              <Animated.View
                style={[styles.bar, { transform: [{ scaleY: bar3 }] }]}
              />
            </View>
          ) : (
            <Ionicons
              name="headset-outline"
              size={18}
              color={colors.brand.jadeGreen}
            />
          )}
        </View>

        <View style={styles.infoCol}>
          <Text style={styles.title}>{statusText}</Text>
          <Text
            style={[
              styles.sub,
              errorMessage ? { color: colors.semantic.error } : null,
            ]}
          >
            {errorMessage || 'Giọng đọc AI tiếng Việt từ máy chủ Apex'}
          </Text>
        </View>
      </View>

      <View style={styles.controlsRow}>
        <Pressable onPress={onTogglePlayPause} style={styles.primaryBtn}>
          <Ionicons
            name={primaryIcon}
            size={16}
            color={colors.surface.white}
          />
          <Text style={styles.primaryBtnText}>{primaryLabel}</Text>
        </Pressable>

        {status !== 'idle' && (
          <Pressable onPress={onStop} style={styles.stopBtn}>
            <Ionicons
              name="stop"
              size={15}
              color={colors.brand.deepGreen}
            />
            <Text style={styles.stopBtnText}>Dừng hẳn</Text>
          </Pressable>
        )}

        <View style={styles.autoWrap}>
          <Text style={styles.autoLabel}>Tự phát</Text>
          <Switch
            value={autoPlay}
            onValueChange={onChangeAutoPlay}
            trackColor={{
              false: colors.border.subtle,
              true: colors.brand.jadeGreen,
            }}
            thumbColor={colors.surface.white}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
    gap: 10,
  },
  cardActive: {
    borderColor: colors.brand.gold,
    backgroundColor: '#FFFDF7',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  waveBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 18,
  },
  bar: {
    width: 3,
    height: 16,
    borderRadius: 2,
    backgroundColor: colors.brand.jadeGreen,
  },
  infoCol: { flex: 1 },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  sub: {
    fontSize: 11.5,
    color: colors.text.secondary,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brand.jadeGreen,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  primaryBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  stopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  stopBtnText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  autoWrap: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  autoLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.text.secondary,
  },
});
