import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  evaluateQuizAnswers,
  radii,
  type QuizQuestion,
  type UiDemoState,
} from '@apex/shared';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import {
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  StateContainer,
} from '@/components/ui/Primitives';
import { getQuizzesApi, type QuizSubmitResult } from '@/services/apiClient';
import { useMobileStore } from '@/services/MobileStoreContext';

export default function VillageQuizScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { villages, quizQuestions, badges, submitQuiz } = useMobileStore();

  const village = villages.find((v) => v.slug === slug) ?? villages[0];
  const villageId = village?.id;
  const badge = badges.find((b) => b.village_id === villageId) ?? badges[0];

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [quizUiState, setQuizUiState] = useState<UiDemoState>('loading');
  const [quizError, setQuizError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverResult, setServerResult] = useState<QuizSubmitResult | null>(
    null
  );

  const loadQuiz = useCallback(async () => {
    if (!villageId) return;
    setQuizUiState('loading');
    setQuizError(null);
    const res = await getQuizzesApi(villageId);
    if (res.ok && res.data) {
      setQuestions(res.data);
      setQuizUiState(res.data.length === 0 ? 'empty' : 'loaded');
      return;
    }
    const fallback = quizQuestions.filter((q) => q.village_id === villageId);
    if (fallback.length > 0) {
      setQuestions(fallback);
      setQuizUiState('loaded');
    } else {
      setQuizError(res.errorMessage || 'Không thể tải câu hỏi trắc nghiệm.');
      setQuizUiState('error');
    }
  }, [villageId, quizQuestions]);

  useEffect(() => {
    void loadQuiz();
  }, [loadQuiz]);

  const activeQuestions = questions;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  if (!village || quizUiState !== 'loaded' || activeQuestions.length === 0) {
    return (
      <HeritageMobileCanvas showTopClouds showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <View style={{ padding: 18 }}>
            <StateContainer
              uiState={!village ? 'loading' : quizUiState}
              errorMessage={quizError}
              emptyTitle="Chưa có câu hỏi trắc nghiệm"
              emptySubtitle="Làng nghề này chưa có bộ câu hỏi quiz."
              onRetry={() => void loadQuiz()}
            >
              <View />
            </StateContainer>
          </View>
        </SafeAreaView>
      </HeritageMobileCanvas>
    );
  }

  const currentQ = activeQuestions[currentIdx];
  const pickedOption = selectedMap[currentQ.id];
  const hasAnswered = pickedOption !== undefined;
  const percent = Math.round(((currentIdx + 1) / activeQuestions.length) * 100);

  const handleSelect = (optionIdx: number) => {
    if (hasAnswered) return;
    setSelectedMap((prev) => ({ ...prev, [currentQ.id]: optionIdx }));
  };

  const handleNext = async () => {
    if (currentIdx < activeQuestions.length - 1) {
      setCurrentIdx((i) => i + 1);
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    const res = await submitQuiz(village.id, selectedMap);
    setSubmitting(false);
    if (res) {
      setServerResult(res);
    }
    setFinished(true);
  };

  if (finished) {
    const localEval = evaluateQuizAnswers(
      village.id,
      activeQuestions,
      selectedMap,
      badge?.id ?? ''
    );
    const result = serverResult
      ? {
          passed: serverResult.passed,
          score_percent: serverResult.score_percent,
          correct_count: serverResult.correct_count,
          total_questions: serverResult.total_questions,
        }
      : localEval;
    return (
      <HeritageMobileCanvas showTopClouds showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <View style={styles.resultWrap}>
            <View style={styles.resultCard}>
              <View style={styles.trophyCircle}>
                <Ionicons
                  name={result.passed ? 'trophy' : 'refresh'}
                  size={42}
                  color={colors.brand.gold}
                />
              </View>
              <Text style={styles.resultTitle}>
                {result.passed
                  ? 'Chúc mừng mở khóa Huy hiệu!'
                  : 'Cố gắng thêm chút nữa nhé!'}
              </Text>
              <Text style={styles.resultScore}>
                {result.correct_count}/{result.total_questions} câu đúng (
                {result.score_percent}%)
              </Text>
              {result.passed ? (
                <View style={styles.unlockedBox}>
                  <Text style={styles.unlockedName}>{badge.name}</Text>
                  <Text style={styles.unlockedSub}>
                    +{badge.points} điểm di sản đã được cộng vào hồ sơ của bạn
                  </Text>
                </View>
              ) : (
                <Text style={styles.retryHint}>
                  Cần đạt từ 80% trở lên để mở khóa huy hiệu “{badge.name}”. Bạn có thể làm lại ngay!
                </Text>
              )}
              <PrimaryButton
                label={
                  result.passed ? 'Xem bộ sưu tập Huy hiệu' : 'Làm lại Quiz'
                }
                onPress={() => {
                  if (result.passed) {
                    router.replace('/(tabs)/profile');
                  } else {
                    setSelectedMap({});
                    setCurrentIdx(0);
                    setFinished(false);
                  }
                }}
                style={{ width: '100%', marginTop: 12 }}
              />
              <SecondaryButton
                label="Về trang làng nghề"
                onPress={() => router.back()}
                style={{ width: '100%' }}
              />
            </View>
          </View>
        </SafeAreaView>
      </HeritageMobileCanvas>
    );
  }

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.topBar}>
            <Pressable onPress={() => router.back()}>
              <Ionicons
                name="chevron-back"
                size={24}
                color={colors.brand.deepGreen}
              />
            </Pressable>
            <Text style={styles.topTitle}>Thử tài hiểu nghề</Text>
            <Ionicons name="trophy" size={22} color={colors.brand.gold} />
          </View>

          <Text style={styles.counter}>
            Câu {currentIdx + 1}/{activeQuestions.length} · {village.name}
          </Text>
          <ProgressBar percent={percent} label={`${percent}%`} />

          <View style={styles.questionCard}>
            <Text style={styles.catLabel}>{currentQ.category_label}</Text>
            <Text style={styles.questionText}>{currentQ.question}</Text>
          </View>

          <View style={{ gap: 10 }}>
            {currentQ.options.map((opt, idx) => {
              const isSelected = pickedOption === idx;
              const isCorrect = idx === currentQ.correct_index;
              const showCorrect = hasAnswered && isCorrect;
              const showWrong = hasAnswered && isSelected && !isCorrect;

              return (
                <Pressable
                  key={idx}
                  onPress={() => handleSelect(idx)}
                  style={[
                    styles.optionPill,
                    showCorrect && styles.optionCorrect,
                    showWrong && styles.optionWrong,
                  ]}
                >
                  <Text
                    style={[
                      styles.optionLetter,
                      (showCorrect || showWrong) && {
                        color: colors.surface.white,
                      },
                    ]}
                  >
                    {String.fromCharCode(65 + idx)}
                  </Text>
                  <Text
                    style={[
                      styles.optionText,
                      (showCorrect || showWrong) && {
                        color: colors.surface.white,
                      },
                    ]}
                  >
                    {opt}
                  </Text>
                  {showCorrect && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.surface.white}
                    />
                  )}
                </Pressable>
              );
            })}
          </View>

          {hasAnswered && (
            <View style={styles.explainBox}>
              <Text style={styles.explainTitle}>Giải thích văn hóa</Text>
              <Text style={styles.explainText}>{currentQ.explanation}</Text>
            </View>
          )}

          <PrimaryButton
            label={
              currentIdx === activeQuestions.length - 1
                ? 'Nộp bài & Xem kết quả'
                : 'Tiếp tục'
            }
            iconRight="arrow-forward"
            disabled={!hasAnswered}
            onPress={handleNext}
          />
        </ScrollView>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 74, gap: 14 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  counter: { fontSize: 13, fontWeight: '700', color: colors.brand.jadeGreen },
  questionCard: {
    backgroundColor: 'rgba(255, 253, 245, 0.96)',
    borderRadius: 24,
    padding: 20,
    gap: 8,
    ...SOFT_SHADOW,
  },
  catLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.brown,
    letterSpacing: 0.6,
  },
  questionText: {
    fontSize: 18.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    lineHeight: 26,
  },
  optionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderRadius: radii.pill,
    paddingHorizontal: 18,
    paddingVertical: 15,
    ...SOFT_SHADOW,
  },
  optionCorrect: {
    backgroundColor: colors.brand.jadeGreen,
  },
  optionWrong: {
    backgroundColor: colors.semantic.error,
  },
  optionLetter: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    width: 18,
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
    fontWeight: '500',
  },
  explainBox: {
    backgroundColor: colors.surface.parchment,
    borderLeftWidth: 4,
    borderLeftColor: colors.brand.gold,
    borderRadius: radii.md,
    padding: 14,
    gap: 4,
  },
  explainTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  explainText: { fontSize: 13.5, color: colors.text.primary, lineHeight: 20 },
  resultWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultCard: {
    width: '100%',
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 2,
    borderColor: colors.brand.gold,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  trophyCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: colors.brand.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    textAlign: 'center',
  },
  resultScore: { fontSize: 15, fontWeight: '700', color: colors.brand.jadeGreen },
  unlockedBox: {
    width: '100%',
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.md,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  unlockedName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  unlockedSub: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  retryHint: {
    fontSize: 13,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 19,
  },
});
