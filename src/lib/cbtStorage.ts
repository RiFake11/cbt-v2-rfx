import { SAMPLE_QUESTIONS, SAMPLE_SCHEDULES } from "@/lib/mockData";
import type { ExamPackageSummary, Question, StudentAnswer } from "@/types/cbt";

export const STORAGE_KEYS = {
  SUBJECTS: "cbt_subjects",
  SCHEDULES: "cbt_schedules",
  STUDENT_RESULTS: "cbt_student_results",
} as const;

export const DEFAULT_SUBJECTS = [
  "Literasi & Numerasi",
  "Matematika",
  "IPA",
  "Bahasa Indonesia",
];

export interface DetailedQuestionResult {
  number: number;
  type: Question["type"];
  prompt: string;
  studentAnswerText: string;
  correctAnswerText: string;
  isCorrect: boolean;
}

export interface StudentDetailedExamResult {
  id: string;
  examTitle: string;
  subject: string;
  dateLabel: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  details: DetailedQuestionResult[];
}

export function formatAnswerForDisplay(
  q: Question,
  ans: StudentAnswer | string | string[] | Record<string, string> | undefined
): string {
  if (ans === undefined || ans === null) return "Tidak dijawab";
  if (typeof ans === "string") return ans || "Tidak dijawab";
  if (Array.isArray(ans)) {
    if (ans.length === 0 || ans.every((v) => !v)) return "Tidak dijawab";
    return ans.map((v) => v || "-").join(", ");
  }
  const entries = Object.entries(ans);
  if (entries.length === 0) return "Tidak dijawab";
  return entries.map(([k, v]) => `${k}->${v || "-"}`).join(", ");
}

export function buildDetailedResult(
  id: string,
  examTitle: string,
  subject: string,
  score: number,
  correctCount: number,
  questions: Question[],
  answers: Record<string, StudentAnswer>
): StudentDetailedExamResult {
  const details: DetailedQuestionResult[] = questions.map((q) => {
    const ans = answers[q.id];
    const key = q.answerKey;
    let isCorrect = false;
    if (ans !== undefined && key !== undefined) {
      isCorrect = JSON.stringify(ans) === JSON.stringify(key);
    }
    return {
      number: q.number,
      type: q.type,
      prompt: q.prompt,
      studentAnswerText: formatAnswerForDisplay(q, ans),
      correctAnswerText: formatAnswerForDisplay(q, key),
      isCorrect,
    };
  });

  return {
    id,
    examTitle,
    subject,
    dateLabel: new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    score,
    correctCount,
    totalQuestions: questions.length,
    details,
  };
}

export const DEFAULT_STUDENT_RESULTS: StudentDetailedExamResult[] = [
  buildDetailedResult(
    "hist-1",
    "Latihan TKA Literasi 1",
    "Literasi & Numerasi",
    88,
    3,
    SAMPLE_QUESTIONS,
    {
      "q-1": "C",
      "q-2": ["A", "B", "D"],
      "q-3": ["B", "S", "B"],
      "q-4": { "1": "C", "2": "B", "3": "A" },
    }
  ),
  buildDetailedResult(
    "hist-2",
    "Ujian Harian Matematika",
    "Matematika",
    75,
    3,
    SAMPLE_QUESTIONS,
    {
      "q-1": "C",
      "q-2": ["A", "B"],
      "q-3": ["B", "S", "B"],
      "q-4": { "1": "C", "2": "A", "3": "B" },
    }
  ),
];

export function loadSubjects(): string[] {
  if (typeof window === "undefined") return DEFAULT_SUBJECTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    if (!raw) return DEFAULT_SUBJECTS;
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SUBJECTS;
  } catch {
    return DEFAULT_SUBJECTS;
  }
}

export function saveSubjects(subjects: string[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
}

export function loadSchedules(): ExamPackageSummary[] {
  if (typeof window === "undefined") return SAMPLE_SCHEDULES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SCHEDULES);
    if (!raw) return SAMPLE_SCHEDULES;
    const parsed = JSON.parse(raw) as ExamPackageSummary[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SAMPLE_SCHEDULES;
  } catch {
    return SAMPLE_SCHEDULES;
  }
}

export function saveSchedules(schedules: ExamPackageSummary[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(schedules));
}

export function loadStudentResults(): StudentDetailedExamResult[] {
  if (typeof window === "undefined") return DEFAULT_STUDENT_RESULTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.STUDENT_RESULTS);
    if (!raw) return DEFAULT_STUDENT_RESULTS;
    const parsed = JSON.parse(raw) as StudentDetailedExamResult[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_STUDENT_RESULTS;
  } catch {
    return DEFAULT_STUDENT_RESULTS;
  }
}

export function saveStudentResult(result: StudentDetailedExamResult) {
  if (typeof window === "undefined") return;
  const current = loadStudentResults().filter((r) => r.id !== result.id);
  window.localStorage.setItem(
    STORAGE_KEYS.STUDENT_RESULTS,
    JSON.stringify([result, ...current])
  );
}
