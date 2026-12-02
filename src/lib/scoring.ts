import type { Question, StudentAnswer } from "@/types/cbt";

export interface ExamScoreResult {
  score: number; // 0 - 100
  correctCount: number;
  totalQuestions: number;
  earnedPoints: number;
  maxPoints: number;
}

export function calculateExamScore(
  questions: Question[],
  answers: Record<string, StudentAnswer>
): ExamScoreResult {
  if (questions.length === 0) {
    return {
      score: 0,
      correctCount: 0,
      totalQuestions: 0,
      earnedPoints: 0,
      maxPoints: 0,
    };
  }

  let earnedPoints = 0;
  let correctCount = 0;
  const maxPoints = questions.length;

  for (const q of questions) {
    const ans = answers[q.id];
    const key = q.answerKey;
    if (!ans || !key) continue;

    if (q.type === "PG" && typeof ans === "string" && typeof key === "string") {
      if (ans === key) {
        earnedPoints += 1;
        correctCount += 1;
      }
    } else if (
      q.type === "PGK" &&
      Array.isArray(ans) &&
      Array.isArray(key) &&
      key.length > 0
    ) {
      const correctSelected = ans.filter((item) => key.includes(item)).length;
      const wrongSelected = ans.filter((item) => !key.includes(item)).length;
      const ratio = Math.max(0, (correctSelected - wrongSelected * 0.5) / key.length);
      earnedPoints += ratio;
      if (correctSelected === key.length && wrongSelected === 0) {
        correctCount += 1;
      }
    } else if (
      q.type === "BS" &&
      Array.isArray(ans) &&
      Array.isArray(key) &&
      key.length > 0
    ) {
      let rowMatches = 0;
      key.forEach((k, idx) => {
        if (ans[idx] === k) rowMatches += 1;
      });
      earnedPoints += rowMatches / key.length;
      if (rowMatches === key.length) {
        correctCount += 1;
      }
    } else if (
      q.type === "MATCHING" &&
      typeof ans === "object" &&
      !Array.isArray(ans) &&
      typeof key === "object" &&
      !Array.isArray(key)
    ) {
      const keyEntries = Object.entries(key);
      if (keyEntries.length > 0) {
        let pairMatches = 0;
        for (const [premiseId, respId] of keyEntries) {
          if (ans[premiseId] === respId) pairMatches += 1;
        }
        earnedPoints += pairMatches / keyEntries.length;
        if (pairMatches === keyEntries.length) {
          correctCount += 1;
        }
      }
    }
  }

  const score = Math.round((earnedPoints / maxPoints) * 100);
  return {
    score,
    correctCount,
    totalQuestions: questions.length,
    earnedPoints: Number(earnedPoints.toFixed(2)),
    maxPoints,
  };
}
