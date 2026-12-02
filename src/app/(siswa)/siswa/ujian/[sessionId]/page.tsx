"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  WifiOff,
  X,
} from "lucide-react";
import { QuestionRenderer } from "@/components/exam/QuestionRenderer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { SAMPLE_QUESTIONS, SAMPLE_STIMULI } from "@/lib/mockData";
import {
  buildDetailedResult,
  loadSchedules,
  saveStudentResult,
} from "@/lib/cbtStorage";
import { calculateExamScore } from "@/lib/scoring";
import type { FontScale, StudentAnswer } from "@/types/cbt";

function isAnswerFilled(ans: StudentAnswer | undefined): boolean {
  if (ans === undefined) return false;
  if (typeof ans === "string") return ans.trim().length > 0;
  if (Array.isArray(ans)) return ans.some((v) => v.trim().length > 0);
  return Object.values(ans).some((v) => v.trim().length > 0);
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function ExamWorkspacePage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const sessionId = params?.sessionId ?? "sesi-1";
  const storageKey = `cbt_exam_${sessionId}`;

  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, StudentAnswer>>({});
  const [flaggedIds, setFlaggedIds] = React.useState<string[]>([]);
  const [fontScale, setFontScale] = React.useState<FontScale>("md");
  const [remainingSeconds, setRemainingSeconds] = React.useState(45 * 60);
  const [saveState, setSaveState] = React.useState<"saved" | "saving" | "offline">("saved");
  const [isOnline, setIsOnline] = React.useState(true);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [confirmFinishOpen, setConfirmFinishOpen] = React.useState(false);
  const [tabWarningCount, setTabWarningCount] = React.useState(0);
  const [tabWarningOpen, setTabWarningOpen] = React.useState(false);

  const questions = SAMPLE_QUESTIONS;
  const currentQuestion = questions[currentIndex];
  const currentStimulus = currentQuestion.stimulusId
    ? SAMPLE_STIMULI[currentQuestion.stimulusId]
    : null;

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          answers?: Record<string, StudentAnswer>;
          flaggedIds?: string[];
        };
        if (parsed.answers) setAnswers(parsed.answers);
        if (parsed.flaggedIds) setFlaggedIds(parsed.flaggedIds);
      }
    } catch {
      // Abaikan jika gagal membaca localStorage
    }
  }, [storageKey]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(window.navigator.onLine);
    const onOnline = () => {
      setIsOnline(true);
      setSaveState("saved");
    };
    const onOffline = () => {
      setIsOnline(false);
      setSaveState("offline");
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const finalizeAndRedirect = React.useCallback(
    (latestAnswers: Record<string, StudentAnswer>) => {
      if (typeof window !== "undefined") {
        const result = calculateExamScore(questions, latestAnswers);
        window.localStorage.setItem(
          `${storageKey}_result`,
          JSON.stringify({
            ...result,
            submittedAt: new Date().toISOString(),
          })
        );
        const matchingSchedule = loadSchedules().find((s) => s.id === sessionId);
        const detailed = buildDetailedResult(
          `res-${sessionId}-${Date.now()}`,
          matchingSchedule?.title ?? "TKA Literasi & Numerasi Paket A",
          matchingSchedule?.subject ?? "Literasi & Numerasi",
          result.score,
          result.correctCount,
          questions,
          latestAnswers
        );
        saveStudentResult(detailed);
      }
      router.push(`/siswa/ujian/${sessionId}/selesai`);
    },
    [questions, router, sessionId, storageKey]
  );

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finalizeAndRedirect(answers);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [answers, finalizeAndRedirect]);

  React.useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        setTabWarningCount((c) => c + 1);
        setTabWarningOpen(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const persistLocal = React.useCallback(
    (nextAnswers: Record<string, StudentAnswer>, nextFlags: string[]) => {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({ answers: nextAnswers, flaggedIds: nextFlags })
        );
      }
      if (!isOnline) {
        setSaveState("offline");
        return;
      }
      setSaveState("saving");
      window.setTimeout(() => {
        setSaveState("saved");
      }, 300);
    },
    [isOnline, storageKey]
  );

  const handleAnswerChange = (nextVal: StudentAnswer) => {
    const nextAnswers = { ...answers, [currentQuestion.id]: nextVal };
    setAnswers(nextAnswers);
    persistLocal(nextAnswers, flaggedIds);
  };

  const toggleFlag = () => {
    const exists = flaggedIds.includes(currentQuestion.id);
    const nextFlags = exists
      ? flaggedIds.filter((id) => id !== currentQuestion.id)
      : [...flaggedIds, currentQuestion.id];
    setFlaggedIds(nextFlags);
    persistLocal(answers, nextFlags);
  };

  const answeredCount = questions.filter((q) =>
    isAnswerFilled(answers[q.id])
  ).length;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = flaggedIds.length;
  const isLastQuestion = currentIndex === questions.length - 1;
  const isLocked = tabWarningCount >= 3;
  const isTimeWarning = remainingSeconds <= 300;

  const decreaseFont = () => {
    setFontScale((prev) => (prev === "lg" ? "md" : "sm"));
  };
  const increaseFont = () => {
    setFontScale((prev) => (prev === "sm" ? "md" : "lg"));
  };

  const handleSubmitExam = () => {
    setConfirmFinishOpen(false);
    finalizeAndRedirect(answers);
  };

  const renderQuestionGrid = (onSelect?: () => void) => (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#172554]">
          Daftar Nomor Soal
        </h2>
        <span className="text-[13px] font-bold tabular-nums text-[#2563EB]">
          {answeredCount}/{questions.length}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, idx) => {
          const active = idx === currentIndex;
          const answered = isAnswerFilled(answers[q.id]);
          const flagged = flaggedIds.includes(q.id);

          let styleClass =
            "border-[#E5EAF2] bg-white text-[#1F2937] hover:bg-[#F8FAFC]";
          if (answered) {
            styleClass =
              "border-[#16A34A] bg-[#ECFDF3] text-[#15803D]";
          }
          if (flagged) {
            styleClass =
              "border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]";
          }
          if (active) {
            styleClass =
              "border-2 border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]";
          }

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                onSelect?.();
              }}
              aria-label={`Soal nomor ${q.number}${
                answered ? ", sudah dijawab" : ", belum dijawab"
              }${flagged ? ", ditandai ragu-ragu" : ""}`}
              aria-current={active ? "step" : undefined}
              className={[
                "relative flex h-11 items-center justify-center rounded-[10px] border text-[14px] font-bold tabular-nums transition-colors",
                styleClass,
              ].join(" ")}
            >
              <span>{q.number}</span>
              {flagged ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F59E0B] text-white"
                >
                  <Flag className="h-2.5 w-2.5" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-2 border-t border-[#E5EAF2] pt-4 text-[12px] text-[#475569]">
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border-2 border-[#2563EB] bg-[#EFF6FF]" />
          <span>Sedang aktif</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-[#16A34A] bg-[#ECFDF3]" />
          <span>Sudah dijawab</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-[#F59E0B] bg-[#FFFBEB]" />
          <span>Ditandai ragu-ragu</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded border border-[#E5EAF2] bg-white" />
          <span>Belum dijawab</span>
        </div>
      </div>
    </div>
  );

  if (isLocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] p-4">
        <Card padding="lg" className="max-w-md text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-[20px] font-bold text-[#172554]">
            Layar Ujian Terkunci Sementara
          </h1>
          <p className="mt-2 text-[14px] text-[#64748B]">
            Sistem mendeteksi Anda keluar dari layar ujian sebanyak 3 kali.
            Jawaban Anda tetap aman tersimpan. Minta Pengawas untuk menekan{" "}
            <strong>Buka Kunci</strong> agar Anda dapat melanjutkan.
          </p>
          <div className="mt-6">
            <Button
              variant="secondary"
              onClick={() => {
                setTabWarningCount(0);
                setTabWarningOpen(false);
              }}
            >
              Simulasi Buka Kunci Proktor
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen flex-col bg-[#F5F7FB]"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Header Ujian Ringkas */}
      <header className="sticky top-0 z-30 border-b border-[#E5EAF2] bg-white">
        <div className="mx-auto flex min-h-[64px] max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-bold text-[#172554] sm:text-[16px]">
              TKA Literasi & Numerasi Paket A
            </h1>
            <p className="text-[12px] text-[#64748B]">Literasi & Numerasi</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-1.5 text-[12px] font-medium sm:flex">
              {saveState === "offline" ? (
                <span className="inline-flex items-center gap-1 text-[#B45309]">
                  <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tersimpan Lokal (Offline)</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[#16A34A]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {saveState === "saving" ? "Menyimpan..." : "Jawaban tersimpan"}
                  </span>
                </span>
              )}
            </div>

            <div
              className="flex items-center rounded-[8px] border border-[#E5EAF2] bg-[#F8FAFC] p-0.5"
              role="group"
              aria-label="Pengaturan ukuran huruf"
            >
              <button
                type="button"
                onClick={decreaseFont}
                disabled={fontScale === "sm"}
                aria-label="Perkecil ukuran teks"
                className="min-h-[36px] rounded-[6px] px-2.5 text-[13px] font-bold text-[#1F2937] hover:bg-white disabled:opacity-40"
              >
                A-
              </button>
              <button
                type="button"
                onClick={increaseFont}
                disabled={fontScale === "lg"}
                aria-label="Perbesar ukuran teks"
                className="min-h-[36px] rounded-[6px] px-2.5 text-[13px] font-bold text-[#1F2937] hover:bg-white disabled:opacity-40"
              >
                A+
              </button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              className="xl:hidden"
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>Daftar Soal</span>
            </Button>

            <div
              aria-live="off"
              className={[
                "inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border px-3 text-[15px] font-bold tabular-nums",
                isTimeWarning
                  ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                  : "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]",
              ].join(" ")}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(remainingSeconds)}</span>
            </div>
          </div>
        </div>
      </header>

      {!isOnline ? (
        <div
          role="status"
          className="border-b border-[#FDE68A] bg-[#FFFBEB] px-4 py-2 text-center text-[13px] font-medium text-[#B45309]"
        >
          Koneksi internet terputus. Jawaban Anda tetap aman tersimpan di
          perangkat ini dan akan dikirim otomatis saat tersambung kembali.
        </div>
      ) : null}

      {/* Area Kerja 1 Kolom Utama (Bacaan + Pertanyaan & Pilihan menyatu dengan scroll) + Sidebar Nomor Soal */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 p-4 sm:p-6 xl:flex-row">
        <section
          aria-label="Bacaan dan Pertanyaan"
          className="flex flex-1 flex-col gap-4 xl:w-[75%]"
        >
          <Card padding="lg" className="space-y-6">
            {/* Bagian Bacaan / Stimulus (jika ada) */}
            {currentStimulus ? (
              <div className="rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFC] p-4 sm:p-5">
                <Badge tone="neutral">{currentStimulus.label}</Badge>
                <h2 className="mt-2.5 text-[18px] font-bold text-[#172554]">
                  {currentStimulus.title}
                </h2>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-[#1F2937]">
                  {currentStimulus.content}
                </p>
              </div>
            ) : null}

            {/* Bagian Pertanyaan & Pilihan Jawaban */}
            <div>
              <QuestionRenderer
                question={currentQuestion}
                answer={answers[currentQuestion.id]}
                onChange={handleAnswerChange}
                fontScale={fontScale}
              />
            </div>
          </Card>

          {/* Tombol Navigasi Bawah (Tetap terlihat saat scroll) */}
          <Card
            padding="md"
            className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 shadow-[0_8px_24px_rgba(15,23,42,0.1)]"
          >
            <Button
              variant="secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Sebelumnya</span>
            </Button>

            <Button
              variant="secondary"
              onClick={toggleFlag}
              aria-pressed={flaggedIds.includes(currentQuestion.id)}
              className={
                flaggedIds.includes(currentQuestion.id)
                  ? "border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]"
                  : ""
              }
            >
              <Flag className="h-4 w-4" aria-hidden="true" />
              <span>Ragu-Ragu</span>
            </Button>

            {isLastQuestion ? (
              <Button onClick={() => setConfirmFinishOpen(true)}>
                <span>Selesaikan Ujian</span>
              </Button>
            ) : (
              <Button
                onClick={() =>
                  setCurrentIndex((prev) =>
                    Math.min(questions.length - 1, prev + 1)
                  )
                }
              >
                <span>Soal Berikutnya</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </Card>
        </section>

        {/* Sidebar Navigasi Nomor Soal (Desktop) */}
        <aside
          aria-label="Navigasi Nomor Soal"
          className="hidden xl:block xl:w-[25%]"
        >
          <Card padding="lg" className="sticky top-[84px]">
            {renderQuestionGrid()}
          </Card>
        </aside>
      </main>

      {/* Drawer Daftar Soal untuk Tablet & Mobile */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 xl:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Daftar Nomor Soal"
            className="h-full w-full max-w-xs overflow-y-auto bg-white p-5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[16px] font-bold text-[#172554]">
                Navigasi Soal
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup daftar soal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[#64748B] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderQuestionGrid(() => setDrawerOpen(false))}
          </div>
        </div>
      ) : null}

      {/* Modal Konfirmasi Selesai Ujian */}
      <Modal
        open={confirmFinishOpen}
        onClose={() => setConfirmFinishOpen(false)}
        title="Selesaikan Ujian?"
        description="Periksa kembali ringkasan jawaban Anda sebelum mengumpulkan ujian."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmFinishOpen(false)}
            >
              Periksa Kembali
            </Button>
            <Button onClick={handleSubmitExam}>Ya, Selesaikan Ujian</Button>
          </>
        }
      >
        <div className="space-y-3 rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFC] p-4 text-[14px]">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Soal terjawab</span>
            <span className="font-bold tabular-nums text-[#16A34A]">
              {answeredCount} soal
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Belum dijawab</span>
            <span className="font-bold tabular-nums text-[#1F2937]">
              {unansweredCount} soal
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Ditandai ragu-ragu</span>
            <span className="font-bold tabular-nums text-[#B45309]">
              {flaggedCount} soal
            </span>
          </div>
        </div>
      </Modal>

      {/* Modal Peringatan Pindah Tab */}
      <Modal
        open={tabWarningOpen}
        onClose={() => setTabWarningOpen(false)}
        title="Peringatan Layar Ujian"
        footer={
          <Button onClick={() => setTabWarningOpen(false)}>
            Saya Mengerti, Kembali ke Soal
          </Button>
        }
      >
        <div className="flex items-start gap-3 rounded-[12px] border border-[#FDE68A] bg-[#FFFBEB] p-4 text-[14px] text-[#B45309]">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              Anda terdeteksi meninggalkan layar ujian ({tabWarningCount} dari 3
              batas peringatan).
            </p>
            <p className="mt-1 text-[13px]">
              Tetap berada di halaman ujian hingga waktu selesai atau tombol
              Selesaikan Ujian ditekan.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
