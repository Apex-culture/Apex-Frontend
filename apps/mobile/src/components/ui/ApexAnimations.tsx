/**
 * ApexAnimations — Cross-platform React Native Micro-Interaction Library
 * Adapted to Apex Imperial Jade (#17634B), Antique Gold (#D6B85A) & Warm Dó Paper (#FAF6E9).
 *
 * Uiverse.io Credits (MIT License):
 * - From Uiverse.io by Galahhad - https://uiverse.io/Galahhad/silent-robin-40 (MIT License, Copyright (c) Galahhad)
 * - From Uiverse.io by carlosepcc - https://uiverse.io/carlosepcc/heavy-emu-25 (MIT License, Copyright (c) carlosepcc)
 * - From Uiverse.io by vinodjangid07 - https://uiverse.io/vinodjangid07/afraid-falcon-17 (MIT License, Copyright (c) vinodjangid07)
 * - From Uiverse.io by 3HugaDa3 - https://uiverse.io/3HugaDa3/evil-snake-3 (MIT License, Copyright (c) 3HugaDa3)
 * - From Uiverse.io by satyamchaudharydev - https://uiverse.io/satyamchaudharydev/brown-puma-94 (MIT License, Copyright (c) satyamchaudharydev)
 * - From Uiverse.io by Priyanshu02020 - https://uiverse.io/Priyanshu02020/popular-puma-87 (MIT License, Copyright (c) Priyanshu02020)
 * - From Uiverse.io by Nawsome - https://uiverse.io/Nawsome/wet-mayfly-23 (MIT License, Copyright (c) Nawsome)
 * - From Uiverse.io by Spacious74 - https://uiverse.io/Spacious74/lazy-dragonfly-64 (MIT License, Copyright (c) Spacious74)
 * - From Uiverse.io by vaibhavchandranv - https://uiverse.io/vaibhavchandranv/horrible-cheetah-95 (MIT License, Copyright (c) vaibhavchandranv)
 * - From Uiverse.io by MuhammadHasann - https://uiverse.io/MuhammadHasann/quick-goose-5 (MIT License, Copyright (c) MuhammadHasann)
 * - From Uiverse.io by Stavros2410 - https://uiverse.io/Stavros2410/wet-duck-69 (MIT License, Copyright (c) Stavros2410)
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { SERIF_FONT, SOFT_SHADOW } from './HeritageDecorations';

/* --------------------------------------------------------------------------
 * 1. Sliding-Count Like Button (Priyanshu02020/popular-puma-87)
 * -------------------------------------------------------------------------- */
export function AnimatedLikePill({
  liked,
  count,
  onPress,
  label = 'Thích',
  style,
}: {
  liked: boolean;
  count: number;
  onPress: () => void;
  label?: string;
  style?: ViewStyle;
}) {
  const heartScale = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(liked ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: liked ? 1 : 0,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    if (liked) {
      heartScale.setValue(0.65);
      Animated.spring(heartScale, {
        toValue: 1,
        friction: 4,
        tension: 140,
        useNativeDriver: true,
      }).start();
    }
  }, [liked, heartScale, slideAnim]);

  const baseCount = liked ? Math.max(0, count - 1) : count;
  const activeCount = liked ? count : count + 1;

  const translateBase = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -34],
  });
  const translateActive = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [34, 0],
  });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${count}`}
      style={[styles.likePill, SOFT_SHADOW, style]}
    >
      <View style={styles.likePillLeft}>
        <Animated.View style={{ transform: [{ scale: heartScale }] }}>
          <Ionicons
            name={liked ? 'heart' : 'heart-outline'}
            size={18}
            color={liked ? colors.semantic.error : colors.text.secondary}
          />
        </Animated.View>
        <Text
          style={[
            styles.likePillText,
            liked && { color: colors.semantic.error },
          ]}
        >
          {label}
        </Text>
      </View>
      <View
        style={[
          styles.likeCountSlot,
          liked && { backgroundColor: colors.semantic.errorBg },
        ]}
      >
        <Animated.Text
          style={[
            styles.likeCountNum,
            { transform: [{ translateY: translateBase }] },
          ]}
        >
          {baseCount}
        </Animated.Text>
        <Animated.Text
          style={[
            styles.likeCountNum,
            styles.likeCountNumActive,
            { transform: [{ translateY: translateActive }] },
          ]}
        >
          {activeCount}
        </Animated.Text>
      </View>
    </Pressable>
  );
}

/* --------------------------------------------------------------------------
 * 2. Apex AI Glow Sparkle Button (Spacious74/lazy-dragonfly-64)
 * -------------------------------------------------------------------------- */
export function ApexAiGlowButton({
  label = 'Hỏi Apex AI',
  onPress,
  style,
}: {
  label?: string;
  onPress: () => void;
  style?: ViewStyle;
}) {
  const glowAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [glowAnim]);

  const haloOpacity = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.85],
  });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() =>
        Animated.spring(pressScale, {
          toValue: 0.96,
          useNativeDriver: true,
        }).start()
      }
      onPressOut={() =>
        Animated.spring(pressScale, {
          toValue: 1,
          useNativeDriver: true,
        }).start()
      }
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.aiBtnOuter, style]}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.aiBtnHalo, { opacity: haloOpacity }]}
      />
      <Animated.View
        style={[styles.aiBtnInner, { transform: [{ scale: pressScale }] }]}
      >
        <Ionicons name="sparkles" size={16} color={colors.brand.goldSoft} />
        <Text style={styles.aiBtnText}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

/* --------------------------------------------------------------------------
 * 3. Expanding Back-to-Top Pill (vinodjangid07/afraid-falcon-17)
 * -------------------------------------------------------------------------- */
export function BackToTopPill({
  visible,
  onPress,
  label = 'Lên đầu trang',
  style,
}: {
  visible: boolean;
  onPress: () => void;
  label?: string;
  style?: ViewStyle;
}) {
  const [expanded, setExpanded] = useState(false);
  const fade = useRef(new Animated.Value(visible ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(fade, {
      toValue: visible ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [visible, fade]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.backTopWrap,
        {
          opacity: fade,
          transform: [
            {
              translateY: fade.interpolate({
                inputRange: [0, 1],
                outputRange: [14, 0],
              }),
            },
          ],
        },
        style,
      ]}
    >
      <Pressable
        onPress={onPress}
        onHoverIn={() => setExpanded(true)}
        onHoverOut={() => setExpanded(false)}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[
          styles.backTopBtn,
          SOFT_SHADOW,
          expanded && styles.backTopBtnExpanded,
        ]}
      >
        <Ionicons name="arrow-up" size={18} color={colors.surface.white} />
        {expanded && <Text style={styles.backTopLabel}>{label}</Text>}
      </Pressable>
    </Animated.View>
  );
}

/* --------------------------------------------------------------------------
 * 4. Heritage Day/Night Scenic & Cosmic Theme Switch
 *    (Galahhad/silent-robin-40 & 3HugaDa3/evil-snake-3)
 * -------------------------------------------------------------------------- */
export function HeritageThemeSwitch({
  value,
  onValueChange,
  variant = 'scenic',
}: {
  value: boolean;
  onValueChange: (next: boolean) => void;
  variant?: 'scenic' | 'cosmic';
}) {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: value ? 1 : 0,
      friction: 6,
      tension: 85,
      useNativeDriver: true,
    }).start();
  }, [value, anim]);

  const orbTranslateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 32],
  });
  const orbRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const isCosmic = variant === 'cosmic';

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel="Chuyển chế độ Sáng / Tối"
      style={[
        styles.themeTrack,
        value
          ? isCosmic
            ? styles.themeTrackCosmicOn
            : styles.themeTrackNight
          : styles.themeTrackDay,
      ]}
    >
      {/* Decorative day cloud / night stars */}
      <View pointerEvents="none" style={styles.themeScenery}>
        {value ? (
          <Ionicons name="sparkles" size={12} color={colors.brand.goldSoft} />
        ) : (
          <Ionicons name="cloud" size={13} color="rgba(255,253,245,0.9)" />
        )}
      </View>

      <Animated.View
        style={[
          styles.themeOrb,
          value
            ? isCosmic
              ? styles.themeOrbCosmicOn
              : styles.themeOrbNight
            : styles.themeOrbDay,
          {
            transform: [{ translateX: orbTranslateX }, { rotate: orbRotate }],
          },
        ]}
      >
        <Ionicons
          name={value ? 'moon' : 'sunny'}
          size={14}
          color={value ? colors.brand.deepGreen : colors.surface.white}
        />
      </Animated.View>
    </Pressable>
  );
}

/* --------------------------------------------------------------------------
 * 5. Overlap Reveal Stat Card (satyamchaudharydev/brown-puma-94)
 * -------------------------------------------------------------------------- */
export function OverlapStatCard({
  title,
  value,
  subtitle,
  accentColor = colors.brand.gold,
  icon = 'trophy-outline',
  onPress,
  style,
}: {
  title: string;
  value: string;
  subtitle: string;
  accentColor?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  const liftAnim = useRef(new Animated.Value(0)).current;

  const animateTop = (toValue: number) => {
    Animated.timing(liftAnim, {
      toValue,
      duration: 200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTop(8)}
      onPressOut={() => animateTop(0)}
      onHoverIn={() => animateTop(8)}
      onHoverOut={() => animateTop(0)}
      style={[styles.overlapCard, style]}
    >
      <Animated.View
        style={[
          styles.overlapTop,
          {
            backgroundColor: accentColor,
            transform: [{ translateY: liftAnim }],
          },
        ]}
      >
        <Ionicons name={icon} size={24} color="rgba(24, 63, 50, 0.45)" />
      </Animated.View>
      <View style={[styles.overlapBody, SOFT_SHADOW]}>
        <Text style={styles.overlapTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.overlapValue} numberOfLines={1}>
          {value}
        </Text>
        <Text style={styles.overlapSub} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
    </Pressable>
  );
}

/* --------------------------------------------------------------------------
 * 6. Terracotta Wheel Loader (Nawsome/wet-mayfly-23) & Shimmer Skeleton
 * -------------------------------------------------------------------------- */
export function HeritageWheelLoader({
  size = 54,
  label,
}: {
  size?: number;
  label?: string;
}) {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });

  return (
    <View style={styles.loaderWrap}>
      <Animated.View
        style={[
          styles.wheelOuter,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            transform: [{ rotate }],
          },
        ]}
      >
        <View style={styles.wheelSpokeH} />
        <View style={styles.wheelSpokeV} />
        <View style={styles.wheelHub} />
      </Animated.View>
      {label ? <Text style={styles.loaderLabel}>{label}</Text> : null}
    </View>
  );
}

export function HeritageShimmerBlock({
  width = '100%',
  height = 14,
  borderRadius = 8,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}) {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.surface.parchment,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

/* --------------------------------------------------------------------------
 * 7. Bookmark Ribbon Pop + Gold Sparkle
 * -------------------------------------------------------------------------- */
export function BookmarkPopButton({
  saved,
  onPress,
  size = 40,
  style,
}: {
  saved: boolean;
  onPress: () => void;
  size?: number;
  style?: ViewStyle;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const ringScale = useRef(new Animated.Value(0.7)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;

  const handlePress = () => {
    if (!saved) {
      scale.setValue(0.7);
      ringScale.setValue(0.7);
      ringOpacity.setValue(0.9);
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 150,
          useNativeDriver: true,
        }),
        Animated.timing(ringScale, {
          toValue: 1.4,
          duration: 420,
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 0,
          duration: 420,
          useNativeDriver: true,
        }),
      ]).start();
    }
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Bỏ lưu di sản' : 'Lưu di sản'}
      style={[
        styles.bmBtn,
        { width: size, height: size, borderRadius: size / 2 },
        saved && styles.bmBtnSaved,
        style,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.bmRing,
          {
            borderRadius: size / 2 + 4,
            opacity: ringOpacity,
            transform: [{ scale: ringScale }],
          },
        ]}
      />
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={saved ? 'bookmark' : 'bookmark-outline'}
          size={18}
          color={saved ? colors.brand.gold : colors.brand.jadeGreen}
        />
      </Animated.View>
    </Pressable>
  );
}

/* --------------------------------------------------------------------------
 * 8. Ripple Pulse Map Pin Ring (for Active Map Marker)
 * -------------------------------------------------------------------------- */
export function PulsePinRing({ size = 48 }: { size?: number }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1.65],
  });
  const opacity = pulse.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0.65, 0.2, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.pulseRing,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
}

/* --------------------------------------------------------------------------
 * 9. 3D Flip Heritage Flashcard / Badge
 * -------------------------------------------------------------------------- */
export function HeritageFlipCard({
  frontTag = '★ HUY HIỆU DI SẢN',
  frontTitle,
  backTag = 'BẠN ĐÃ BIẾT?',
  backBody,
  style,
}: {
  frontTag?: string;
  frontTitle: string;
  backTag?: string;
  backBody: string;
  style?: ViewStyle;
}) {
  const [flipped, setFlipped] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    const next = !flipped;
    setFlipped(next);
    Animated.spring(anim, {
      toValue: next ? 1 : 0,
      friction: 7,
      tension: 60,
      useNativeDriver: true,
    }).start();
  };

  const frontRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const backRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  return (
    <Pressable onPress={toggle} style={[styles.flipWrap, style]}>
      <Animated.View
        style={[
          styles.flipFace,
          styles.flipFront,
          SOFT_SHADOW,
          { transform: [{ perspective: 900 }, { rotateY: frontRotate }] },
        ]}
      >
        <Text style={styles.flipTagGold}>{frontTag}</Text>
        <Text style={styles.flipFrontTitle}>{frontTitle}</Text>
        <Text style={styles.flipHintLight}>Chạm để lật mặt sau ↻</Text>
      </Animated.View>
      <Animated.View
        style={[
          styles.flipFace,
          styles.flipBack,
          SOFT_SHADOW,
          { transform: [{ perspective: 900 }, { rotateY: backRotate }] },
        ]}
      >
        <Text style={styles.flipTagJade}>{backTag}</Text>
        <Text style={styles.flipBackBody} numberOfLines={3}>
          {backBody}
        </Text>
        <Text style={styles.flipHintDark}>Chạm để lật lại ↺</Text>
      </Animated.View>
    </Pressable>
  );
}

/* --------------------------------------------------------------------------
 * 10. Slide-Down Toast Pill
 * -------------------------------------------------------------------------- */
export function HeritageToastBanner({
  message,
  visible,
}: {
  message: string | null;
  visible: boolean;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: visible && message ? 1 : 0,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, message, anim]);

  if (!message) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.toastPill,
        SOFT_SHADOW,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [-14, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Ionicons name="checkmark-circle" size={16} color={colors.brand.gold} />
      <Text style={styles.toastText} numberOfLines={1}>
        {message}
      </Text>
    </Animated.View>
  );
}

/* --------------------------------------------------------------------------
 * 11. Floating Speed-Dial FAB (+)
 * -------------------------------------------------------------------------- */
export interface SpeedDialAction {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  highlight?: boolean;
  onPress: () => void;
}

export function SocialSpeedDialFab({
  actions,
  bottomOffset = 88,
}: {
  actions: SpeedDialAction[];
  bottomOffset?: number;
}) {
  const [open, setOpen] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    const next = !open;
    setOpen(next);
    Animated.spring(anim, {
      toValue: next ? 1 : 0,
      friction: 6,
      tension: 90,
      useNativeDriver: true,
    }).start();
  };

  const rotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  return (
    <View
      pointerEvents="box-none"
      style={[styles.fabContainer, { bottom: bottomOffset }]}
    >
      {open && (
        <Animated.View
          style={[
            styles.fabMenu,
            {
              opacity: anim,
              transform: [
                {
                  translateY: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {actions.map((act) => (
            <Pressable
              key={act.key}
              onPress={() => {
                toggle();
                act.onPress();
              }}
              style={[
                styles.fabMenuItem,
                SOFT_SHADOW,
                act.highlight && styles.fabMenuItemHighlight,
              ]}
            >
              <Ionicons
                name={act.icon}
                size={16}
                color={
                  act.highlight
                    ? colors.brand.deepGreen
                    : colors.brand.jadeGreen
                }
              />
              <Text style={styles.fabMenuLabel}>{act.label}</Text>
            </Pressable>
          ))}
        </Animated.View>
      )}

      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={open ? 'Đóng menu nhanh' : 'Mở menu tạo nhanh'}
        style={[styles.fabMainBtn, SOFT_SHADOW]}
      >
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Ionicons name="add" size={26} color={colors.surface.white} />
        </Animated.View>
      </Pressable>
    </View>
  );
}

/* --------------------------------------------------------------------------
 * 12. Neobrutalist Heritage Button (vaibhavchandranv/horrible-cheetah-95)
 * -------------------------------------------------------------------------- */
export function NeobrutalistButton({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
}) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.neoBtn, pressed && styles.neoBtnPressed, style]}
    >
      <Text style={styles.neoBtnText}>{label}</Text>
      <Ionicons
        name="arrow-forward-circle"
        size={20}
        color={colors.brand.deepGreen}
      />
    </Pressable>
  );
}

/* --------------------------------------------------------------------------
 * 13. 3D Tilt Gold Button (MuhammadHasann/quick-goose-5)
 * -------------------------------------------------------------------------- */
export function Tilt3DButton({
  label = 'Khám phá',
  activeLabel = 'Bấm ngay!',
  onPress,
  style,
}: {
  label?: string;
  activeLabel?: string;
  onPress: () => void;
  style?: ViewStyle;
}) {
  const [hovered, setHovered] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPressIn={() =>
        Animated.spring(scale, { toValue: 0.94, useNativeDriver: true }).start()
      }
      onPressOut={() =>
        Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()
      }
      style={[style]}
    >
      <Animated.View
        style={[
          styles.tiltBtn,
          hovered && styles.tiltBtnHovered,
          { transform: [{ scale }] },
        ]}
      >
        <Text
          style={[styles.tiltBtnText, hovered && styles.tiltBtnTextHovered]}
        >
          {hovered ? activeLabel : label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

/* --------------------------------------------------------------------------
 * 14. Metallic Heritage Gradient Slider (Stavros2410/wet-duck-69)
 * -------------------------------------------------------------------------- */
export function HeritageRangeSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 5,
  unit = '',
  variant = 'jade',
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  variant?: 'jade' | 'gold';
  onChange: (next: number) => void;
}) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  const adjust = (delta: number) => {
    const next = Math.max(min, Math.min(max, value + delta));
    onChange(next);
  };

  return (
    <View style={styles.sliderWrap}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text
          style={[
            styles.sliderVal,
            variant === 'gold' && { color: colors.brand.brown },
          ]}
        >
          {value}
          {unit}
        </Text>
      </View>
      <View style={styles.sliderControls}>
        <Pressable onPress={() => adjust(-step)} style={styles.sliderStepBtn}>
          <Ionicons name="remove" size={14} color={colors.brand.deepGreen} />
        </Pressable>
        <View style={styles.sliderGroove}>
          <View
            style={[
              styles.sliderFill,
              {
                width: `${pct}%`,
                backgroundColor:
                  variant === 'gold' ? colors.brand.gold : colors.brand.jadeGreen,
              },
            ]}
          />
          <View style={[styles.sliderKnob, { left: `${pct}%` }]} />
        </View>
        <Pressable onPress={() => adjust(step)} style={styles.sliderStepBtn}>
          <Ionicons name="add" size={14} color={colors.brand.deepGreen} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // 1. Sliding Like Pill
  likePill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  likePillLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
  },
  likePillText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  likeCountSlot: {
    minWidth: 38,
    height: '100%',
    borderLeftWidth: 1,
    borderLeftColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  likeCountNum: {
    position: 'absolute',
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.text.secondary,
  },
  likeCountNumActive: {
    color: colors.semantic.error,
  },

  // 2. AI Glow Button
  aiBtnOuter: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  aiBtnHalo: {
    position: 'absolute',
    top: -3,
    right: -3,
    bottom: -3,
    left: -3,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.gold,
    ...Platform.select({
      web: { filter: 'blur(8px)' } as ViewStyle,
      default: {},
    }),
  },
  aiBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 1.25,
    borderColor: colors.brand.gold,
    borderRadius: radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  aiBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.surface.white,
  },

  // 3. Back to Top Pill
  backTopWrap: {
    position: 'absolute',
    left: 16,
    zIndex: 25,
  },
  backTopBtn: {
    height: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  backTopBtnExpanded: {
    paddingHorizontal: 16,
    backgroundColor: colors.brand.deepGreen,
  },
  backTopLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.surface.white,
  },

  // 4. Heritage Theme Switch
  themeTrack: {
    width: 66,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    padding: 3,
    justifyContent: 'center',
    position: 'relative',
  },
  themeTrackDay: {
    backgroundColor: '#A9CEC2',
  },
  themeTrackNight: {
    backgroundColor: '#132720',
  },
  themeTrackCosmicOn: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: '#48C99A',
  },
  themeScenery: {
    position: 'absolute',
    right: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeOrb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeOrbDay: {
    backgroundColor: colors.brand.gold,
  },
  themeOrbNight: {
    backgroundColor: colors.surface.white,
  },
  themeOrbCosmicOn: {
    backgroundColor: '#48C99A',
  },

  // 5. Overlap Stat Card
  overlapCard: {
    minWidth: 148,
  },
  overlapTop: {
    height: 42,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 12,
    paddingTop: 6,
    alignItems: 'flex-end',
  },
  overlapBody: {
    marginTop: -10,
    borderRadius: 18,
    backgroundColor: colors.brand.deepGreen,
    padding: 13,
    gap: 3,
  },
  overlapTitle: {
    fontSize: 12.5,
    color: 'rgba(255, 253, 245, 0.78)',
    fontWeight: '600',
  },
  overlapValue: {
    fontSize: 21,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.surface.white,
  },
  overlapSub: {
    fontSize: 12,
    color: colors.brand.goldSoft,
  },

  // 6. Wheel Loader
  loaderWrap: {
    alignItems: 'center',
    gap: 8,
  },
  wheelOuter: {
    borderWidth: 3.5,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.cream,
  },
  wheelSpokeH: {
    position: 'absolute',
    width: '86%',
    height: 2.5,
    backgroundColor: colors.brand.brown,
  },
  wheelSpokeV: {
    position: 'absolute',
    height: '86%',
    width: 2.5,
    backgroundColor: colors.brand.brown,
  },
  wheelHub: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.brand.jadeGreen,
  },
  loaderLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.text.secondary,
  },

  // 7. Bookmark Pop
  bmBtn: {
    backgroundColor: colors.surface.parchment,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bmBtnSaved: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.gold,
  },
  bmRing: {
    position: 'absolute',
    top: -4,
    right: -4,
    bottom: -4,
    left: -4,
    borderWidth: 2,
    borderColor: colors.brand.gold,
  },

  // 8. Pulse Pin Ring
  pulseRing: {
    position: 'absolute',
    borderWidth: 2.5,
    borderColor: colors.brand.gold,
  },

  // 9. 3D Flip Card
  flipWrap: {
    width: '100%',
    height: 120,
    position: 'relative',
  },
  flipFace: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 18,
    padding: 14,
    justifyContent: 'space-between',
    backfaceVisibility: 'hidden',
  },
  flipFront: {
    backgroundColor: colors.brand.deepGreen,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
  },
  flipBack: {
    backgroundColor: colors.surface.white,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
  },
  flipTagGold: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.goldSoft,
  },
  flipFrontTitle: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.surface.white,
  },
  flipHintLight: {
    fontSize: 12,
    color: 'rgba(255,253,245,0.75)',
  },
  flipTagJade: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  flipBackBody: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.primary,
  },
  flipHintDark: {
    fontSize: 12,
    color: colors.text.secondary,
  },

  // 10. Toast Pill
  toastPill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.brand.deepGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.45)',
  },
  toastText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.surface.white,
  },

  // 11. Speed Dial FAB
  fabContainer: {
    position: 'absolute',
    right: 16,
    alignItems: 'flex-end',
    gap: 10,
    zIndex: 30,
  },
  fabMenu: {
    alignItems: 'flex-end',
    gap: 8,
  },
  fabMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  fabMenuItemHighlight: {
    backgroundColor: colors.brand.goldSoft,
    borderColor: colors.brand.gold,
  },
  fabMenuLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  fabMainBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 2,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 12. Neobrutalist Button
  neoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.surface.white,
    borderWidth: 2,
    borderColor: colors.brand.deepGreen,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    ...Platform.select({
      web: { boxShadow: '4px 4px 0px #183F32' } as ViewStyle,
      default: {
        shadowColor: '#183F32',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 4,
      },
    }),
  },
  neoBtnPressed: {
    transform: [{ translateX: 3 }, { translateY: 3 }],
    backgroundColor: colors.brand.goldSoft,
    ...Platform.select({
      web: { boxShadow: '0px 0px 0px #183F32' } as ViewStyle,
      default: { shadowOffset: { width: 0, height: 0 }, elevation: 0 },
    }),
  },
  neoBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },

  // 13. 3D Tilt Gold Button
  tiltBtn: {
    minWidth: 140,
    height: 46,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: colors.brand.gold,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  tiltBtnHovered: {
    backgroundColor: colors.brand.goldSoft,
    transform: [{ translateY: -2 }],
  },
  tiltBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.surface.white,
  },
  tiltBtnTextHovered: {
    color: colors.brand.deepGreen,
  },

  // 14. Metallic Range Slider
  sliderWrap: {
    gap: 8,
    width: '100%',
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  sliderVal: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  sliderControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sliderStepBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderGroove: {
    flex: 1,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surface.parchment,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    justifyContent: 'center',
    paddingHorizontal: 3,
    position: 'relative',
  },
  sliderFill: {
    height: 14,
    borderRadius: 7,
  },
  sliderKnob: {
    position: 'absolute',
    marginLeft: -12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.brand.gold,
    borderWidth: 2,
    borderColor: colors.brand.deepGreen,
  },
});
