"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Award, CheckCircle2 } from "lucide-react";
import { StudentTopbar } from "@/components/shells/StudentTopbar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SAMPLE_QUESTIONS } from "@/lib/mockData";
import { calculateExamScore, type ExamScoreResult } from "@/lib/scoring";
import type { StudentAnswer } from "@/types/cbt";

export default function ExamCompletePage() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params?.sessionId ?? "sesi-1";

  const [studentName, setStudentName] = React.useState("Aisyah Putri");
  const [classRoom, setClassRoom] = React.useState("5A");
  const [result, setResult] = React.useState<ExamScoreResult | null>(null);
  const [submittedAt, setSubmittedAt] = React.useState<string>("");

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const rawUser = window.sessionStorage.getItem("cbt_user");
    if (rawUser) {
      try {
        const parsedUser = JSON.parse(rawUser) as {
          name?: string;
          classRoom?: string;
        };
        if (parsedUser.name) setStudentName(parsedUser.name);
        if (parsedUser.classRoom) setClassRoom(parsedUser.classRoom);
      } catch {
        // Abaikan
      }
    }

    const rawResult = window.localStorage.getItem(
      `cbt_exam_${sessionId}_result`
    );
    if (rawResult) {
      try {
        const parsed = JSON.parse(rawResult) as ExamScoreResult & {
          submittedAt?: string;
        };
        setResult(parsed);
        if (parsed.submittedAt) {
          setSubmittedAt(
            new Date(parsed.submittedAt).toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            })
          );
        }
        return;
      } catch {
        // Fallback hitung ulang dari jawaban tersimpan
      }
    }

    const rawAnswers = window.localStorage.getItem(`cbt_exam_${sessionId}`);
    if (rawAnswers) {
      try {
        const parsed = JSON.parse(rawAnswers) as {
          answers?: Record<string, StudentAnswer>;
        };
        setResult(calculateExamScore(SAMPLE_QUESTIONS, parsed.answers ?? {}));
        return;
      } catch {
        // Abaikan
      }
    }

    setResult(calculateExamScore(SAMPLE_QUESTIONS, {}));
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <StudentTopbar studentName={studentName} classRoom={classRoom} />

      <main className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-10">
        <Card padding="lg" className="w-full max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ECFDF3] text-[#16A34A]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>

          <h1 className="mt-4 text-[22px] font-bold text-[#172554]">
            Ujian Berhasil Dikumpulkan
          </h1>
          <p className="mt-1.5 text-[14px] text-[#64748B]">
            Terima kasih, <strong>{studentName}</strong>. Jawaban Anda telah
            dinilai otomatis oleh sistem.
          </p>

          {/* Kartu Nilai Langsung */}
          <div className="mt-5 rounded-[14px] border border-[#BFDBFE] bg-[#EFF6FF] p-5">
            <div className="flex items-center justify-center gap-1.5 text-[13px] font-semibold text-[#1D4ED8]">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>Nilai Ujian Anda</span>
            </div>

            <p className="mt-2 text-[44px] font-bold leading-none tabular-nums text-[#172554]">
              {result ? result.score : "-"}
            </p>

            <div className="mt-3 flex justify-center">
              <Badge tone={result && result.score >= 70 ? "success" : "primary"}>
                {result
                  ? `Tepat ${result.correctCount} dari ${result.totalQuestions} soal`
                  : "Menghitung nilai..."}
              </Badge>
            </div>

            {submittedAt ? (
              <p className="mt-2.5 text-[12px] text-[#64748B]">
                Dikumpulkan pukul {submittedAt} WIB
              </p>
            ) : null}
          </div>

          <div className="mt-6">
            <Link href="/siswa/dashboard" className="block">
              <Button fullWidth size="lg">
                Kembali ke Dashboard Siswa
              </Button>
            </Link>
          </div>
        </Card>
      </main>
    </div>
  );
}
