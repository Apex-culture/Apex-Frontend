import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Image,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, type Village } from '@apex/shared';
import { HERITAGE_ASSETS } from '@/constants/heritageAssets';
import {
  getVillagePercentCoords,
  REGION_CAMERA_TARGETS,
  type HeritageMapViewHandle,
  type HeritageMapViewProps,
  type MapCameraTarget,
  type MapFilterRegion,
} from './mapTypes';

export const HeritageMapView = forwardRef<
  HeritageMapViewHandle,
  HeritageMapViewProps
>(function HeritageMapView(
  { villages, selectedVillageId, onSelectVillage },
  ref
) {
  const [stageSize, setStageSize] = useState({ width: 340, height: 453 });

  const animScale = useRef(new Animated.Value(1)).current;
  const animTranslateX = useRef(new Animated.Value(0)).current;
  const animTranslateY = useRef(new Animated.Value(0)).current;

  const animateToTarget = useCallback(
    (target: MapCameraTarget, duration = 450) => {
      const { width, height } = stageSize;
      const dx = (target.xPercent / 100 - 0.5) * width;
      const dy = (target.yPercent / 100 - 0.5) * height;
      const tx = target.scale === 1 ? 0 : -target.scale * dx;
      const ty = target.scale === 1 ? 0 : -target.scale * dy;

      Animated.parallel([
        Animated.timing(animScale, {
          toValue: target.scale,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(animTranslateX, {
          toValue: tx,
          duration,
          useNativeDriver: true,
        }),
        Animated.timing(animTranslateY, {
          toValue: ty,
          duration,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [stageSize, animScale, animTranslateX, animTranslateY]
  );

  useImperativeHandle(
    ref,
    () => ({
      focusRegion: (region: MapFilterRegion) => {
        animateToTarget(REGION_CAMERA_TARGETS[region], 480);
      },
      focusVillage: (village: Village) => {
        const { left, top } = getVillagePercentCoords(village);
        animateToTarget({ xPercent: left, yPercent: top, scale: 2.5 }, 450);
      },
    }),
    [animateToTarget]
  );

  const handleStageLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setStageSize({ width, height });
    }
  };

  return (
    <View style={styles.viewport}>
      <Animated.View
        onLayout={handleStageLayout}
        style={[
          styles.mapStage,
          {
            transform: [
              { translateX: animTranslateX },
              { translateY: animTranslateY },
              { scale: animScale },
            ],
          },
        ]}
      >
        <Image
          source={HERITAGE_ASSETS.vietnamMap}
          style={styles.mapImg}
          resizeMode="cover"
        />

        {villages.map((village) => {
          const isSelected = village.id === selectedVillageId;
          const { left, top } = getVillagePercentCoords(village);
          const pinBg = isSelected
            ? colors.brand.deepGreen
            : village.pin_variant === 'jade'
            ? colors.brand.jadeGreen
            : colors.brand.gold;

          return (
            <Pressable
              key={village.id}
              onPress={() => onSelectVillage(village)}
              hitSlop={4}
              style={[
                styles.pinWrap,
                isSelected ? styles.pinWrapActive : styles.pinWrapInactive,
                {
                  left: `${left}%`,
                  top: `${top}%`,
                  zIndex: isSelected ? 999 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.markerPin,
                  isSelected ? styles.markerPinActive : styles.markerPinInactive,
                  {
                    backgroundColor: pinBg,
                    borderColor: isSelected
                      ? colors.brand.gold
                      : colors.surface.white,
                  },
                ]}
              >
                <Ionicons
                  name={isSelected ? 'star' : 'location'}
                  size={isSelected ? 19 : 15}
                  color={
                    isSelected
                      ? colors.brand.gold
                      : village.pin_variant === 'jade'
                      ? colors.surface.white
                      : colors.brand.deepGreen
                  }
                />
              </View>
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  viewport: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.cream,
  },
  mapStage: {
    height: '100%',
    aspectRatio: 0.75,
    position: 'relative',
  },
  mapImg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  pinWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinWrapInactive: {
    width: 32,
    height: 32,
    marginLeft: -16,
    marginTop: -32,
  },
  pinWrapActive: {
    width: 42,
    height: 42,
    marginLeft: -21,
    marginTop: -42,
  },
  markerPin: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerPinInactive: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  markerPinActive: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2.5,
  },
});
