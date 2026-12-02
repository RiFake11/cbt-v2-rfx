export type UserRole = "siswa" | "proktor" | "admin";

export type QuestionType = "PG" | "PGK" | "BS" | "MATCHING";

export type FontScale = "sm" | "md" | "lg";

export interface Stimulus {
  id: string;
  label: string; // e.g., "Bacaan", "Infografis", "Tabel Data"
  title: string;
  content: string;
  imageUrl?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
}

export interface PGOption {
  id: "A" | "B" | "C" | "D" | "E";
  text: string;
}

export interface BSStatement {
  id: string;
  text: string;
}

export interface MatchingItem {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  number: number;
  type: QuestionType;
  stimulusId?: string;
  prompt: string;
  options?: PGOption[];
  statements?: BSStatement[];
  trueLabel?: string;
  falseLabel?: string;
  premises?: MatchingItem[];
  responses?: MatchingItem[];
  // Optional answer key for Admin preview only (never exposed to active student exam)
  answerKey?: string | string[] | Record<string, string>;
}

export type StudentAnswer =
  | string // PG: "B"
  | string[] // PGK: ["A", "C"] or BS: ["B", "S", "B"]
  | Record<string, string>; // MATCHING: { "1": "C", "2": "A" }

export interface ExamPackageSummary {
  id: string;
  title: string;
  subject: string;
  dateLabel: string;
  dayNumber: string;
  monthShort: string;
  timeRange: string;
  durationMinutes: number;
  questionCount: number;
  status: "Tersedia" | "Belum Dibuka" | "Sedang Berlangsung" | "Selesai";
}

export interface ExamScoreHistory {
  id: string;
  examTitle: string;
  dateLabel: string;
  score: number | null; // null when admin disables immediate score visibility
  canViewDetail: boolean;
}

export type ProctorParticipantStatus =
  | "Belum Login"
  | "Sedang Mengerjakan"
  | "Terkunci"
  | "Selesai";

export interface ProctorParticipantRow {
  id: string;
  name: string;
  classRoom: string;
  status: ProctorParticipantStatus;
  answeredCount: number;
  totalQuestions: number;
  activeQuestionNumber: number | null;
  remainingMinutes: number;
  isOnline: boolean;
  violationCount: number;
}
