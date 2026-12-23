import React, { useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  PrimaryButton,
  ProgressBar,
  SERIF_FONT,
  SOFT_SHADOW,
  useResponsive,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

export default function LearningPackScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { learningPacks, completeLearningPack } = useMobileStore();
  const { screenPadding, maxContentWidth } = useResponsive();

  const pack =
    learningPacks.find((p) => p.village_slug === slug) ?? learningPacks[0];
  const [step, setStep] = useState(0);
  const card = pack.cards[step];
  const isLast = step === pack.cards.length - 1;
  const percent = Math.round(((step + 1) / pack.cards.length) * 100);

  const handleContinue = () => {
    if (!isLast) {
      setStep((s) => s + 1);
      return;
    }
    completeLearningPack(pack.id);
    router.replace(`/villages/${pack.village_slug}/quiz`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: screenPadding,
            maxWidth: maxContentWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable onPress={() => safeBack(router)}>
            <Ionicons name="close" size={24} color={colors.brand.deepGreen} />
          </Pressable>
          <Text style={styles.topTitle}>Gói bài học văn hóa</Text>
          <Text style={styles.stepNum}>
            Thẻ {step + 1}/{pack.cards.length}
          </Text>
        </View>

        <ProgressBar percent={percent} label={`${percent}%`} />

        <View style={[styles.card, SOFT_SHADOW]}>
          <Image source={{ uri: card.image_url }} style={styles.img} />
          <View style={styles.cardBody}>
            <Text style={styles.tag}>{card.tag}</Text>
            <Text style={styles.title}>{card.title}</Text>
            <Text style={styles.content}>{card.content}</Text>
            <View style={styles.factBox}>
              <Ionicons name="bulb" size={18} color={colors.brand.brown} />
              <Text style={styles.factText}>{card.highlight_fact}</Text>
            </View>
          </View>
        </View>

        <PrimaryButton
          label={isLast ? 'Hoàn thành & Làm Quiz ngay' : 'Thẻ kiến thức tiếp theo'}
          iconRight="arrow-forward"
          onPress={handleContinue}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.cream },
  scroll: {
    paddingTop: 14,
    paddingBottom: 32,
    gap: 16,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  stepNum: { fontSize: 13, fontWeight: '700', color: colors.brand.jadeGreen },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    overflow: 'hidden',
  },
  img: { width: '100%', height: 200 },
  cardBody: { padding: 18, gap: 10 },
  tag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.brown,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    lineHeight: 27,
  },
  content: { fontSize: 14.5, color: colors.text.primary, lineHeight: 22 },
  factBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.surface.parchment,
    borderRadius: radii.md,
    padding: 12,
    alignItems: 'flex-start',
  },
  factText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    lineHeight: 19,
  },
});
