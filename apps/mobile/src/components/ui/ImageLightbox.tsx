import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';

export interface LightboxImageItem {
  url: string;
  caption?: string | null;
}

export interface ImageLightboxProps {
  visible: boolean;
  images: LightboxImageItem[];
  initialIndex?: number;
  onClose: () => void;
}

/**
 * Reusable full-screen image zoom/lightbox viewer for the whole team.
 * Supports multi-image navigation, 1x/2x zoom toggle, captions, and Web keyboard shortcuts (Esc, Left, Right).
 */
export function ImageLightbox({
  visible,
  images,
  initialIndex = 0,
  onClose,
}: ImageLightboxProps) {
  const { width, height } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (visible) {
      const clamped = Math.max(
        0,
        Math.min(initialIndex, Math.max(0, images.length - 1)),
      );
      setCurrentIndex(clamped);
      setZoomed(false);
    }
  }, [visible, initialIndex, images.length]);

  useEffect(() => {
    if (!visible || Platform.OS !== 'web') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setZoomed(false);
        setCurrentIndex((prev) => (prev + 1) % images.length);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setZoomed(false);
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, images.length, onClose]);

  if (!visible || images.length === 0) {
    return null;
  }

  const activeImage = images[currentIndex] ?? images[0];
  const hasMultiple = images.length > 1;
  const imgWidth = zoomed ? width * 1.9 : width;
  const imgHeight = zoomed ? height * 1.5 : height * 0.78;

  const goPrev = () => {
    setZoomed(false);
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = () => {
    setZoomed(false);
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.safe}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Text style={styles.counterText}>
              {hasMultiple ? `${currentIndex + 1} / ${images.length}` : ''}
            </Text>
            <View style={styles.topActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={zoomed ? 'Thu nhỏ ảnh' : 'Phóng to ảnh'}
                onPress={() => setZoomed((z) => !z)}
                style={styles.circleBtn}
              >
                <Ionicons
                  name={zoomed ? 'contract-outline' : 'expand-outline'}
                  size={20}
                  color={colors.surface.white}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng xem ảnh"
                onPress={onClose}
                style={styles.circleBtn}
              >
                <Ionicons name="close" size={22} color={colors.surface.white} />
              </Pressable>
            </View>
          </View>

          {/* Image Canvas */}
          <View style={styles.centerArea}>
            <ScrollView
              horizontal={zoomed}
              maximumZoomScale={3}
              minimumZoomScale={1}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              centerContent
            >
              <Pressable
                onPress={() => setZoomed((z) => !z)}
                style={styles.imageWrap}
              >
                <Image
                  source={{ uri: activeImage.url }}
                  accessibilityLabel={activeImage.caption ?? 'Ảnh phóng to'}
                  resizeMode="contain"
                  style={{ width: imgWidth, height: imgHeight }}
                />
              </Pressable>
            </ScrollView>

            {hasMultiple && !zoomed ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Ảnh trước"
                  onPress={goPrev}
                  style={[styles.navArrow, styles.navLeft]}
                >
                  <Ionicons
                    name="chevron-back"
                    size={26}
                    color={colors.surface.white}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Ảnh tiếp theo"
                  onPress={goNext}
                  style={[styles.navArrow, styles.navRight]}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={26}
                    color={colors.surface.white}
                  />
                </Pressable>
              </>
            ) : null}
          </View>

          {/* Caption / Hint */}
          <View style={styles.footer}>
            {activeImage.caption ? (
              <Text style={styles.captionText}>{activeImage.caption}</Text>
            ) : (
              <Text style={styles.hintText}>
                {zoomed
                  ? 'Chạm vào ảnh để thu nhỏ'
                  : 'Chạm vào ảnh để phóng to 2x'}
              </Text>
            )}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 14, 12, 0.96)',
  },
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 10,
  },
  counterText: {
    color: colors.surface.white,
    fontSize: 14,
    fontWeight: '600',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  navArrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLeft: {
    left: 12,
  },
  navRight: {
    right: 12,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
  },
  captionText: {
    color: colors.surface.white,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  hintText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
  },
});
