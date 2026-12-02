"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  KeyRound,
  ShieldAlert,
} from "lucide-react";
import { StudentTopbar } from "@/components/shells/StudentTopbar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import {
  DEFAULT_STUDENT_RESULTS,
  loadSchedules,
  loadStudentResults,
  type StudentDetailedExamResult,
} from "@/lib/cbtStorage";
import { SAMPLE_SCHEDULES } from "@/lib/mockData";
import type { ExamPackageSummary } from "@/types/cbt";

const VALID_DEMO_TOKEN = "A4K9B2";

function getStatusTone(status: ExamPackageSummary["status"]): BadgeTone {
  switch (status) {
    case "Tersedia":
      return "success";
    case "Sedang Berlangsung":
      return "primary";
    default:
      return "neutral";
  }
}

export default function StudentDashboardPage() {
  const router = useRouter();
  const [studentName, setStudentName] = React.useState("Aisyah Putri");
  const [classRoom, setClassRoom] = React.useState("5A");
  const [schedules, setSchedules] =
    React.useState<ExamPackageSummary[]>(SAMPLE_SCHEDULES);
  const [selectedScheduleId, setSelectedScheduleId] =
    React.useState<string>("sesi-1");
  const [scoreHistory, setScoreHistory] = React.useState<
    StudentDetailedExamResult[]
  >(DEFAULT_STUDENT_RESULTS);

  const [tokenInput, setTokenInput] = React.useState("");
  const [tokenError, setTokenError] = React.useState<string | null>(null);
  const [confirmExam, setConfirmExam] =
    React.useState<ExamPackageSummary | null>(null);
  const [selectedHistory, setSelectedHistory] =
    React.useState<StudentDetailedExamResult | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.sessionStorage.getItem("cbt_user");
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { name?: string; classRoom?: string };
        if (parsed.name) setStudentName(parsed.name);
        if (parsed.classRoom) setClassRoom(parsed.classRoom);
      } catch {
        // Abaikan jika format storage tidak valid
      }
    }

    const loadedSchedules = loadSchedules();
    setSchedules(loadedSchedules);
    const firstAvailable =
      loadedSchedules.find((s) => s.status === "Tersedia") ??
      loadedSchedules[0];
    if (firstAvailable) setSelectedScheduleId(firstAvailable.id);

    setScoreHistory(loadStudentResults());
  }, []);

  const totalExams = schedules.length + scoreHistory.length;
  const completedExams = scoreHistory.length;
  const availableExams = schedules.filter(
    (item) => item.status === "Tersedia"
  ).length;

  const activeExam =
    schedules.find((s) => s.id === selectedScheduleId) ?? schedules[0];

  const handleTokenChange = (value: string) => {
    const cleaned = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    setTokenInput(cleaned);
    if (tokenError) setTokenError(null);
  };

  const handleValidateToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeExam) return;
    if (tokenInput.length < 6) {
      setTokenError("Token ujian harus terdiri dari 6 karakter.");
      return;
    }
    if (tokenInput !== VALID_DEMO_TOKEN) {
      setTokenError(
        `Token tidak cocok atau kedaluwarsa. (Token simulasi aktif: ${VALID_DEMO_TOKEN})`
      );
      return;
    }
    setConfirmExam(activeExam);
  };

  const handleStartExam = () => {
    if (!confirmExam) return;
    router.push(`/siswa/ujian/${confirmExam.id}`);
  };

  const handleDownloadResultPdf = (res: StudentDetailedExamResult) => {
    const doc = new jsPDF();
    doc.setFontSize(15);
    doc.text("Laporan Hasil Pengerjaan Ujian Siswa", 14, 18);
    doc.setFontSize(10);
    doc.text(`Nama Siswa : ${studentName} (Kelas ${classRoom})`, 14, 26);
    doc.text(`Paket Ujian: ${res.examTitle} (${res.subject})`, 14, 32);
    doc.text(`Tanggal    : ${res.dateLabel}`, 14, 38);
    doc.text(
      `Nilai Akhir: ${res.score} (Tepat ${res.correctCount} dari ${res.totalQuestions} soal)`,
      14,
      44
    );

    autoTable(doc, {
      startY: 50,
      head: [["No", "Tipe", "Jawaban Anda", "Kunci", "Status"]],
      body: res.details.map((d) => [
        String(d.number),
        d.type,
        d.studentAnswerText,
        d.correctAnswerText,
        d.isCorrect ? "Benar" : "Salah / Parsial",
      ]),
    });

    const safeTitle = res.examTitle.replace(/[^a-zA-Z0-9]/g, "_");
    doc.save(`Hasil_${safeTitle}.pdf`);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <StudentTopbar studentName={studentName} classRoom={classRoom} />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Baris 1 Kiri (7/12): Welcome Card */}
          <section className="lg:col-span-7" aria-label="Ringkasan Siswa">
            <div className="relative overflow-hidden rounded-[16px] bg-gradient-to-br from-[#2563EB] to-[#4F46E5] p-6 text-white shadow-[0_2px_10px_rgba(15,23,42,0.08)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10"
              />
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold text-white">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hari Ini, 02 Desember 2026</span>
              </p>

              <h1 className="mt-4 text-[24px] font-bold leading-snug text-white sm:text-[26px]">
                Halo, {studentName}! Siap mengerjakan ujian hari ini?
              </h1>
              <p className="mt-2 max-w-xl text-[14px] text-blue-50">
                Pilih jadwal ujian Anda, lalu masukkan kode token dari pengawas
                untuk memulai.
              </p>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <div className="rounded-[12px] bg-white/15 p-3.5">
                  <p className="text-[12px] font-medium text-blue-100">
                    Total Ujian
                  </p>
                  <p className="mt-1 text-[22px] font-bold tabular-nums text-white">
                    {totalExams}
                  </p>
                </div>
                <div className="rounded-[12px] bg-white/15 p-3.5">
                  <p className="text-[12px] font-medium text-blue-100">
                    Selesai
                  </p>
                  <p className="mt-1 text-[22px] font-bold tabular-nums text-white">
                    {completedExams}
                  </p>
                </div>
                <div className="rounded-[12px] bg-white/15 p-3.5">
                  <p className="text-[12px] font-medium text-blue-100">
                    Tersedia
                  </p>
                  <p className="mt-1 text-[22px] font-bold tabular-nums text-white">
                    {availableExams}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Baris 1 Kanan (5/12): Token Ujian Card */}
          <section className="lg:col-span-5" aria-label="Input Token Ujian">
            <Card padding="lg" className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[18px] font-semibold text-[#172554]">
                    Masukkan Token Ujian
                  </h2>
                  <KeyRound
                    className="h-5 w-5 text-[#2563EB]"
                    aria-hidden="true"
                  />
                </div>
                {activeExam ? (
                  <p className="mt-1 text-[13px] text-[#64748B]">
                    Ujian dipilih:{" "}
                    <strong className="text-[#1F2937]">
                      {activeExam.title}
                    </strong>{" "}
                    ({activeExam.subject})
                  </p>
                ) : null}

                <form onSubmit={handleValidateToken} className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="exam-token-input"
                      className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
                    >
                      Kode Token (6 karakter huruf atau angka)
                    </label>
                    <input
                      id="exam-token-input"
                      type="text"
                      value={tokenInput}
                      onChange={(e) => handleTokenChange(e.target.value)}
                      placeholder="Contoh: A4K9B2"
                      maxLength={6}
                      autoComplete="off"
                      aria-invalid={Boolean(tokenError)}
                      className={[
                        "min-h-[48px] w-full rounded-[10px] border bg-[#F8FAFC] px-4 text-center text-[20px] font-bold tracking-[0.35em] text-[#172554] uppercase placeholder:text-[14px] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#94A3B8]",
                        tokenError
                          ? "border-[#DC2626]"
                          : "border-[#E5EAF2] focus:border-[#2563EB] focus:bg-white",
                      ].join(" ")}
                    />
                    {tokenError ? (
                      <p className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
                        {tokenError}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-[12px] text-[#64748B]">
                        Token simulasi untuk mencoba ujian:{" "}
                        <strong className="text-[#1F2937]">A4K9B2</strong>
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    disabled={tokenInput.length < 6 || !activeExam}
                  >
                    Mulai Ujian Sekarang
                  </Button>
                </form>
              </div>
            </Card>
          </section>

          {/* Baris 2 Kiri (5/12): Jadwal Ujian */}
          <section className="lg:col-span-5" aria-label="Jadwal Ujian">
            <Card padding="lg" className="h-full">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[18px] font-semibold text-[#172554]">
                  Jadwal Ujian
                </h2>
                <Clock className="h-5 w-5 text-[#64748B]" aria-hidden="true" />
              </div>

              {schedules.length === 0 ? (
                <div className="rounded-[12px] border border-dashed border-[#E5EAF2] p-6 text-center">
                  <p className="text-[14px] font-medium text-[#1F2937]">
                    Belum ada jadwal ujian untuk kelas Anda hari ini.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5EAF2]">
                  {schedules.map((item) => {
                    const isSelected = activeExam?.id === item.id;
                    return (
                      <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          onClick={() => setSelectedScheduleId(item.id)}
                          className={[
                            "flex w-full items-start justify-between gap-3 rounded-[10px] p-2 text-left transition-colors",
                            isSelected
                              ? "bg-[#EFF6FF]"
                              : "hover:bg-[#F8FAFC]",
                          ].join(" ")}
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-[10px] border border-[#E5EAF2] bg-white">
                              <span className="text-[15px] font-bold leading-none text-[#172554] tabular-nums">
                                {item.dayNumber}
                              </span>
                              <span className="mt-0.5 text-[11px] font-medium text-[#64748B]">
                                {item.monthShort}
                              </span>
                            </div>
                            <div>
                              <p className="text-[11px] font-semibold text-[#2563EB]">
                                {item.subject}
                              </p>
                              <p className="text-[14px] font-semibold text-[#1F2937]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-[12px] text-[#64748B]">
                                {item.timeRange} ({item.durationMinutes} menit)
                              </p>
                            </div>
                          </div>
                          <Badge tone={getStatusTone(item.status)}>
                            {item.status}
                          </Badge>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </section>

          {/* Baris 2 Kanan (7/12): Riwayat Nilai & Rincian Jawaban */}
          <section className="lg:col-span-7" aria-label="Riwayat Nilai">
            <Card padding="lg" className="h-full">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[18px] font-semibold text-[#172554]">
                  Riwayat Nilai & Hasil Jawaban
                </h2>
                <CheckCircle2
                  className="h-5 w-5 text-[#16A34A]"
                  aria-hidden="true"
                />
              </div>

              {scoreHistory.length === 0 ? (
                <div className="rounded-[12px] border border-dashed border-[#E5EAF2] p-6 text-center">
                  <p className="text-[14px] font-medium text-[#1F2937]">
                    Belum ada riwayat ujian yang selesai.
                  </p>
                </div>
              ) : (
                <>
                  {/* Tabel Desktop */}
                  <div className="hidden overflow-x-auto sm:block">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-[#E5EAF2] text-[12px] font-semibold text-[#64748B]">
                          <th className="pb-3">Nama Ujian</th>
                          <th className="pb-3">Tanggal</th>
                          <th className="pb-3">Skor</th>
                          <th className="pb-3 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5EAF2] text-[14px]">
                        {scoreHistory.map((row) => (
                          <tr key={row.id}>
                            <td className="py-3.5">
                              <p className="font-semibold text-[#1F2937]">
                                {row.examTitle}
                              </p>
                              <p className="text-[12px] text-[#64748B]">
                                {row.subject}
                              </p>
                            </td>
                            <td className="py-3.5 text-[#64748B]">
                              {row.dateLabel}
                            </td>
                            <td className="py-3.5 font-bold tabular-nums text-[#172554]">
                              {row.score}
                            </td>
                            <td className="py-3.5">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setSelectedHistory(row)}
                                >
                                  Lihat Hasil
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleDownloadResultPdf(row)}
                                >
                                  <Download
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>PDF</span>
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Daftar Kartu Mobile */}
                  <div className="space-y-3 sm:hidden">
                    {scoreHistory.map((row) => (
                      <div
                        key={row.id}
                        className="rounded-[12px] border border-[#E5EAF2] p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] font-semibold text-[#2563EB]">
                              {row.subject}
                            </p>
                            <p className="text-[14px] font-semibold text-[#1F2937]">
                              {row.examTitle}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#64748B]">
                              {row.dateLabel}
                            </p>
                          </div>
                          <span className="text-[18px] font-bold tabular-nums text-[#172554]">
                            {row.score}
                          </span>
                        </div>
                        <div className="mt-3 flex gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            className="flex-1"
                            onClick={() => setSelectedHistory(row)}
                          >
                            Lihat Hasil
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleDownloadResultPdf(row)}
                          >
                            <Download className="h-4 w-4" aria-hidden="true" />
                            <span>PDF</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>
          </section>
        </div>
      </main>

      {/* Modal Konfirmasi Aturan Sebelum Timer Mulai */}
      <Modal
        open={Boolean(confirmExam)}
        onClose={() => setConfirmExam(null)}
        title="Konfirmasi Mulai Ujian"
        description="Periksa informasi paket ujian sebelum waktu hitung mundur dimulai."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmExam(null)}>
              Batal
            </Button>
            <Button onClick={handleStartExam}>Ya, Mulai Mengerjakan</Button>
          </>
        }
      >
        {confirmExam ? (
          <div className="space-y-4">
            <div className="rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFC] p-4 text-[14px]">
              <dl className="space-y-2">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#64748B]">Mata Pelajaran</dt>
                  <dd className="font-semibold text-[#2563EB] text-right">
                    {confirmExam.subject}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#64748B]">Paket Ujian</dt>
                  <dd className="font-semibold text-[#1F2937] text-right">
                    {confirmExam.title}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#64748B]">Jumlah Soal</dt>
                  <dd className="font-semibold text-[#1F2937] tabular-nums">
                    {confirmExam.questionCount} soal
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#64748B]">Durasi</dt>
                  <dd className="font-semibold text-[#1F2937] tabular-nums">
                    {confirmExam.durationMinutes} menit
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-start gap-2.5 rounded-[10px] border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-[13px] text-[#B45309]">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p>
                Selama ujian berlangsung, tetap berada di layar ujian. Berpindah
                tab atau menutup layar penuh akan tercatat sebagai peringatan.
              </p>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Modal Detail Jawaban Siswa + Unduh PDF */}
      <Modal
        open={Boolean(selectedHistory)}
        onClose={() => setSelectedHistory(null)}
        title="Rincian Hasil Pengerjaan Ujian"
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setSelectedHistory(null)}
            >
              Tutup
            </Button>
            {selectedHistory ? (
              <Button onClick={() => handleDownloadResultPdf(selectedHistory)}>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Unduh Hasil PDF</span>
              </Button>
            ) : null}
          </>
        }
      >
        {selectedHistory ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#BFDBFE] bg-[#EFF6FF] p-4">
              <div>
                <p className="text-[12px] font-semibold text-[#1D4ED8]">
                  {selectedHistory.subject}
                </p>
                <p className="text-[16px] font-bold text-[#172554]">
                  {selectedHistory.examTitle}
                </p>
                <p className="text-[12px] text-[#64748B]">
                  {selectedHistory.dateLabel} | Tepat{" "}
                  {selectedHistory.correctCount} dari{" "}
                  {selectedHistory.totalQuestions} soal
                </p>
              </div>
              <div className="text-right">
                <p className="text-[12px] font-medium text-[#1D4ED8]">
                  Nilai Akhir
                </p>
                <p className="text-[32px] font-bold leading-none tabular-nums text-[#172554]">
                  {selectedHistory.score}
                </p>
              </div>
            </div>

            <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {selectedHistory.details.map((item) => (
                <div
                  key={item.number}
                  className="rounded-[10px] border border-[#E5EAF2] bg-white p-3.5 text-[13px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#172554]">
                      Soal No. {item.number} ({item.type})
                    </span>
                    <Badge tone={item.isCorrect ? "success" : "danger"}>
                      {item.isCorrect ? "Benar" : "Salah / Parsial"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[#475569]">{item.prompt}</p>
                  <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[12px]">
                    <span>
                      Jawaban Anda:{" "}
                      <strong className="text-[#1F2937]">
                        {item.studentAnswerText}
                      </strong>
                    </span>
                    <span>
                      Kunci:{" "}
                      <strong className="text-[#15803D]">
                        {item.correctAnswerText}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
