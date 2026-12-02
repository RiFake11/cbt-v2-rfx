"use client";

import * as React from "react";
import { Calendar, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { StaffSidebarShell } from "@/components/shells/StaffSidebarShell";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  DEFAULT_SUBJECTS,
  loadSchedules,
  loadSubjects,
  saveSchedules,
} from "@/lib/cbtStorage";
import type { ExamPackageSummary } from "@/types/cbt";

const MONTH_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function getStatusTone(status: ExamPackageSummary["status"]): BadgeTone {
  if (status === "Tersedia") return "success";
  if (status === "Sedang Berlangsung") return "primary";
  return "neutral";
}

export default function AdminExamConfigPage() {
  const [subjects, setSubjects] = React.useState<string[]>(DEFAULT_SUBJECTS);
  const [schedules, setSchedules] = React.useState<ExamPackageSummary[]>([]);

  // Form Buat Jadwal Ujian Baru (untuk semua mapel)
  const [title, setTitle] = React.useState("");
  const [subject, setSubject] = React.useState(DEFAULT_SUBJECTS[0]);
  const [examDate, setExamDate] = React.useState("2026-12-03");
  const [startTime, setStartTime] = React.useState("08:00");
  const [endTime, setEndTime] = React.useState("09:00");
  const [duration, setDuration] = React.useState("60");
  const [questionCount, setQuestionCount] = React.useState("20");
  const [status, setStatus] =
    React.useState<ExamPackageSummary["status"]>("Tersedia");

  // Pengaturan Umum
  const [shuffleQuestions, setShuffleQuestions] = React.useState(true);
  const [shuffleOptions, setShuffleOptions] = React.useState(true);
  const [showScore, setShowScore] = React.useState(true);
  const [pgkScoring, setPgkScoring] = React.useState<"binary" | "partial">(
    "partial"
  );
  const [savedMsg, setSavedMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadedSubs = loadSubjects();
    setSubjects(loadedSubs);
    if (loadedSubs.length > 0) setSubject(loadedSubs[0]);
    setSchedules(loadSchedules());
  }, []);

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = title.trim() || `Ujian ${subject}`;
    const d = new Date(examDate);
    const validDate = !Number.isNaN(d.getTime());
    const dayNumber = validDate
      ? String(d.getDate()).padStart(2, "0")
      : "03";
    const monthShort = validDate ? MONTH_SHORT_ID[d.getMonth()] : "Des";
    const dateLabel = validDate
      ? d.toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : examDate;

    const newItem: ExamPackageSummary = {
      id: `sesi-${Date.now()}`,
      title: cleanedTitle,
      subject,
      dateLabel,
      dayNumber,
      monthShort,
      timeRange: `${startTime} - ${endTime}`,
      durationMinutes: Math.max(5, Number(duration) || 60),
      questionCount: Math.max(1, Number(questionCount) || 20),
      status,
    };

    const next = [newItem, ...schedules];
    setSchedules(next);
    saveSchedules(next);
    setTitle("");
    setSavedMsg(
      `Jadwal "${newItem.title}" (${newItem.subject}) ditambahkan dan langsung muncul di Dashboard Siswa.`
    );
    window.setTimeout(() => setSavedMsg(null), 3500);
  };

  const handleToggleStatus = (id: string) => {
    const next = schedules.map((item) => {
      if (item.id !== id) return item;
      const nextStatus: ExamPackageSummary["status"] =
        item.status === "Tersedia" ? "Belum Dibuka" : "Tersedia";
      return { ...item, status: nextStatus };
    });
    setSchedules(next);
    saveSchedules(next);
  };

  const handleDeleteSchedule = (id: string) => {
    const next = schedules.filter((item) => item.id !== id);
    setSchedules(next);
    saveSchedules(next);
  };

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg("Aturan pengacakan dan pembobotan nilai berhasil disimpan.");
    window.setTimeout(() => setSavedMsg(null), 2500);
  };

  return (
    <StaffSidebarShell role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-[24px] font-bold text-[#172554]">
            Konfigurasi Paket & Jadwal Ujian
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            Buat jadwal ujian untuk semua mata pelajaran (TKA maupun ujian
            harian/mapel). Jadwal aktif otomatis tampil di Dashboard Siswa.
          </p>
        </div>

        {savedMsg ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-[10px] border border-[#BBF7D0] bg-[#ECFDF3] p-3.5 text-[13px] font-medium text-[#15803D]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{savedMsg}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Form Tambah Jadwal Ujian */}
          <Card padding="lg" className="lg:col-span-5">
            <h2 className="text-[16px] font-semibold text-[#172554]">
              Buat Jadwal Ujian Baru
            </h2>
            <form onSubmit={handleAddSchedule} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="exam-subject"
                  className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
                >
                  Mata Pelajaran
                </label>
                <select
                  id="exam-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937]"
                >
                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Nama Paket / Ujian"
                placeholder={`Contoh: Ujian Tengah Semester ${subject}`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Tanggal Ujian"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                />
                <div>
                  <label
                    htmlFor="exam-status"
                    className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
                  >
                    Status Awal
                  </label>
                  <select
                    id="exam-status"
                    value={status}
                    onChange={(e) =>
                      setStatus(
                        e.target.value as ExamPackageSummary["status"]
                      )
                    }
                    className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937]"
                  >
                    <option value="Tersedia">Tersedia</option>
                    <option value="Belum Dibuka">Belum Dibuka</option>
                    <option value="Sedang Berlangsung">
                      Sedang Berlangsung
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Jam Mulai"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
                <Input
                  label="Jam Selesai"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Durasi (Menit)"
                  type="number"
                  min={5}
                  max={180}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
                <Input
                  label="Jumlah Soal"
                  type="number"
                  min={1}
                  max={100}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(e.target.value)}
                />
              </div>

              <Button type="submit" fullWidth>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambahkan ke Jadwal Siswa</span>
              </Button>
            </form>
          </Card>

          {/* Daftar Jadwal Ujian Aktif */}
          <Card padding="lg" className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#172554]">
                Daftar Jadwal Ujian ({schedules.length})
              </h2>
              <Calendar className="h-5 w-5 text-[#64748B]" aria-hidden="true" />
            </div>

            {schedules.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[#E5EAF2] p-8 text-center">
                <p className="text-[14px] font-medium text-[#1F2937]">
                  Belum ada jadwal ujian yang dibuat.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {schedules.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 rounded-[12px] border border-[#E5EAF2] bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="primary">{item.subject}</Badge>
                        <Badge tone={getStatusTone(item.status)}>
                          {item.status}
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-[15px] font-semibold text-[#172554]">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#64748B]">
                        {item.dateLabel} | {item.timeRange} ({item.durationMinutes}{" "}
                        menit, {item.questionCount} soal)
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleToggleStatus(item.id)}
                      >
                        {item.status === "Tersedia" ? "Tutup" : "Buka"}
                      </Button>
                      <button
                        type="button"
                        aria-label={`Hapus jadwal ${item.title}`}
                        onClick={() => handleDeleteSchedule(item.id)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[#DC2626] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Pengaturan Pengacakan & Penilaian */}
        <Card padding="lg" className="max-w-2xl">
          <h2 className="text-[16px] font-semibold text-[#172554]">
            Aturan Pengacakan & Skema Penilaian
          </h2>
          <form onSubmit={handleSaveRules} className="mt-4 space-y-4">
            <div className="space-y-2.5 rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFC] p-4">
              <label className="flex min-h-[40px] cursor-pointer items-center gap-3 text-[14px] text-[#1F2937]">
                <input
                  type="checkbox"
                  checked={shuffleQuestions}
                  onChange={(e) => setShuffleQuestions(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                <span>Acak urutan nomor soal per siswa</span>
              </label>

              <label className="flex min-h-[40px] cursor-pointer items-center gap-3 text-[14px] text-[#1F2937]">
                <input
                  type="checkbox"
                  checked={shuffleOptions}
                  onChange={(e) => setShuffleOptions(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                <span>Acak urutan opsi jawaban Pilihan Ganda</span>
              </label>

              <label className="flex min-h-[40px] cursor-pointer items-center gap-3 text-[14px] text-[#1F2937]">
                <input
                  type="checkbox"
                  checked={showScore}
                  onChange={(e) => setShowScore(e.target.checked)}
                  className="h-4 w-4 accent-[#2563EB]"
                />
                <span>Tampilkan nilai langsung di Dashboard Siswa</span>
              </label>
            </div>

            <div>
              <label
                htmlFor="pgk-scoring"
                className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
              >
                Mekanisme Penilaian Soal Kompleks (PGK, B/S, Menjodohkan)
              </label>
              <select
                id="pgk-scoring"
                value={pgkScoring}
                onChange={(e) =>
                  setPgkScoring(e.target.value as "binary" | "partial")
                }
                className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937]"
              >
                <option value="partial">
                  Parsial (Proporsional per butir/pasangan benar)
                </option>
                <option value="binary">
                  Biner (Harus tepat seluruhnya untuk mendapat nilai penuh)
                </option>
              </select>
            </div>

            <Button type="submit">Simpan Aturan Ujian</Button>
          </form>
        </Card>
      </div>
    </StaffSidebarShell>
  );
}
