import type { QuizQuestion, QuizResultSummary } from '../types';

export const QUIZ_PASS_THRESHOLD_PERCENT = 80;

/**
 * Chấm điểm Quiz theo quy chuẩn Apex QA-1:
 * Đạt >= 80% mở khóa Huy hiệu Di sản tương ứng; < 80% giữ giải thích và cho phép làm lại.
 */
export function evaluateQuizAnswers(
  villageId: string,
  questions: QuizQuestion[],
  selectedIndices: Record<string, number>,
  badgeId?: string
): QuizResultSummary {
  const total = questions.length;
  if (total === 0) {
    return {
      village_id: villageId,
      total_questions: 0,
      correct_count: 0,
      score_percent: 0,
      passed: false,
    };
  }

  const correct = questions.reduce((acc, q) => {
    return acc + (selectedIndices[q.id] === q.correct_index ? 1 : 0);
  }, 0);

  const scorePercent = Math.round((correct / total) * 100);
  const passed = scorePercent >= QUIZ_PASS_THRESHOLD_PERCENT;

  return {
    village_id: villageId,
    total_questions: total,
    correct_count: correct,
    score_percent: scorePercent,
    passed,
    unlocked_badge_id: passed ? badgeId : undefined,
  };
}
