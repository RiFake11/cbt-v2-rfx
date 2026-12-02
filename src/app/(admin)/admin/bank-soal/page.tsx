"use client";

import * as React from "react";
import * as XLSX from "xlsx";
import { Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { CheckCircle2, Download, FileText, Plus, Upload } from "lucide-react";
import { QuestionRenderer } from "@/components/exam/QuestionRenderer";
import { StaffSidebarShell } from "@/components/shells/StaffSidebarShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { SAMPLE_QUESTIONS } from "@/lib/mockData";
import { DEFAULT_SUBJECTS, loadSubjects, saveSubjects } from "@/lib/cbtStorage";
import type { Question, QuestionType } from "@/types/cbt";

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function AdminQuestionBankPage() {
  const [subjects, setSubjects] = React.useState<string[]>(DEFAULT_SUBJECTS);
  const [selectedSubject, setSelectedSubject] = React.useState<string>(
    DEFAULT_SUBJECTS[0]
  );

  React.useEffect(() => {
    const loaded = loadSubjects();
    setSubjects(loaded);
    if (loaded.length > 0) setSelectedSubject(loaded[0]);
  }, []);
  const [questionsBySubject, setQuestionsBySubject] = React.useState<
    Record<string, Question[]>
  >({
    "Literasi & Numerasi": SAMPLE_QUESTIONS,
    Matematika: [],
    IPA: [],
    "Bahasa Indonesia": [],
  });

  const [addSubjectOpen, setAddSubjectOpen] = React.useState(false);
  const [newSubjectName, setNewSubjectName] = React.useState("");
  const [uploadedFileName, setUploadedFileName] = React.useState<string | null>(
    null
  );
  const [validationErrors, setValidationErrors] = React.useState<string[]>([]);
  const [pendingQuestions, setPendingQuestions] = React.useState<Question[] | null>(
    null
  );
  const [activeTab, setActiveTab] = React.useState<"preview" | "validation">(
    "preview"
  );
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);

  const currentQuestions =
    pendingQuestions ?? questionsBySubject[selectedSubject] ?? [];

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newSubjectName.trim();
    if (!cleaned) return;
    if (!subjects.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      const nextSubjects = [...subjects, cleaned];
      setSubjects(nextSubjects);
      saveSubjects(nextSubjects);
      setQuestionsBySubject((prev) => ({ ...prev, [cleaned]: [] }));
    }
    setSelectedSubject(cleaned);
    setNewSubjectName("");
    setAddSubjectOpen(false);
  };

  const handleDownloadXlsxTemplate = () => {
    const rows = [
      {
        Mapel: selectedSubject,
        Topik: "Pemahaman Bacaan",
        Tipe_Soal: "PG",
        Stimulus_Wacana: "Contoh bacaan singkat untuk soal nomor 1.",
        Pertanyaan: "Berapa jumlah siswa yang piket hari Selasa?",
        Opsi_A: "3 siswa",
        Opsi_B: "4 siswa",
        Opsi_C: "5 siswa",
        Opsi_D: "6 siswa",
        Opsi_E: "",
        Daftar_Pernyataan: "",
        Kunci_Jawaban: "C",
      },
      {
        Mapel: selectedSubject,
        Topik: "Pecahan Sederhana",
        Tipe_Soal: "PGK",
        Stimulus_Wacana: "",
        Pertanyaan: "Pilih dua pecahan yang senilai dengan 1/2.",
        Opsi_A: "2/4",
        Opsi_B: "3/5",
        Opsi_C: "3/6",
        Opsi_D: "4/9",
        Opsi_E: "",
        Daftar_Pernyataan: "",
        Kunci_Jawaban: "A,C",
      },
    ];
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template_Soal");
    const safeName = selectedSubject.replace(/[^a-zA-Z0-9]/g, "_");
    XLSX.writeFile(wb, `Template_Soal_${safeName}.xlsx`);
  };

  const handleDownloadDocxTemplate = async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: `Template Soal CBT TKA SD - Mapel: ${selectedSubject}`,
                  bold: true,
                  size: 28,
                }),
              ],
            }),
            new Paragraph({
              text: "Isi tabel di bawah ini. Anda dapat menempelkan gambar langsung ke sel Stimulus/Pertanyaan.",
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("No / Tipe")] }),
                    new TableCell({ children: [new Paragraph("Pertanyaan & Opsi")] }),
                    new TableCell({ children: [new Paragraph("Kunci")] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph("1 / PG")] }),
                    new TableCell({
                      children: [
                        new Paragraph("Tulis pertanyaan di sini..."),
                        new Paragraph("A. Opsi A | B. Opsi B | C. Opsi C | D. Opsi D"),
                      ],
                    }),
                    new TableCell({ children: [new Paragraph("A")] }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    const safeName = selectedSubject.replace(/[^a-zA-Z0-9]/g, "_");
    triggerBlobDownload(blob, `Template_Soal_${safeName}.docx`);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setSavedNotice(null);
    setValidationErrors([]);

    if (file.name.toLowerCase().endsWith(".xlsx")) {
      try {
        const buffer = await file.arrayBuffer();
        const wb = XLSX.read(buffer, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

        const parsedQuestions: Question[] = [];
        const errors: string[] = [];

        rows.forEach((row, idx) => {
          const rowNum = idx + 2;
          const tipeRaw = String(row.Tipe_Soal ?? "PG").trim().toUpperCase();
          const prompt = String(row.Pertanyaan ?? "").trim();
          const keyRaw = String(row.Kunci_Jawaban ?? "").trim();

          if (!prompt) {
            errors.push(`Baris ${rowNum}: Kolom Pertanyaan masih kosong.`);
            return;
          }
          if (!keyRaw) {
            errors.push(`Baris ${rowNum}: Kolom Kunci_Jawaban masih kosong.`);
            return;
          }

          const type: QuestionType =
            tipeRaw === "PGK" || tipeRaw === "BS" || tipeRaw === "MATCHING"
              ? tipeRaw
              : "PG";

          const options = (["A", "B", "C", "D", "E"] as const)
            .map((letter) => ({
              id: letter,
              text: String(row[`Opsi_${letter}`] ?? "").trim(),
            }))
            .filter((o) => o.text.length > 0);

          parsedQuestions.push({
            id: `imp-${Date.now()}-${idx}`,
            number: parsedQuestions.length + 1,
            type,
            prompt,
            options: options.length > 0 ? options : undefined,
            answerKey:
              type === "PGK"
                ? keyRaw.split(",").map((s) => s.trim().toUpperCase())
                : keyRaw.toUpperCase(),
          });
        });

        setValidationErrors(errors);
        setPendingQuestions(parsedQuestions);
        if (errors.length > 0) setActiveTab("validation");
      } catch {
        setValidationErrors([
          `File "${file.name}" gagal dibaca. Gunakan template .xlsx yang diunduh dari halaman ini.`,
        ]);
        setActiveTab("validation");
      }
    } else {
      setSavedNotice(
        `File Word "${file.name}" diterima dan siap diproses di server Supabase.`
      );
    }
    e.target.value = "";
  };

  const handleConfirmSave = () => {
    if (!pendingQuestions) return;
    setQuestionsBySubject((prev) => ({
      ...prev,
      [selectedSubject]: [
        ...(prev[selectedSubject] ?? []),
        ...pendingQuestions.map((q, idx) => ({
          ...q,
          number: (prev[selectedSubject]?.length ?? 0) + idx + 1,
        })),
      ],
    }));
    setPendingQuestions(null);
    setUploadedFileName(null);
    setSavedNotice(
      `Berhasil menyimpan ${pendingQuestions.length} soal ke Mapel ${selectedSubject}.`
    );
  };

  return (
    <StaffSidebarShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold text-[#172554]">
              Bank Soal & Impor Template
            </h1>
            <p className="mt-1 text-[14px] text-[#64748B]">
              Pilih atau tambah mata pelajaran, unduh template resmi, lalu impor
              soal ke Bank Soal.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={handleDownloadXlsxTemplate}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Template .xlsx</span>
            </Button>
            <Button variant="secondary" onClick={handleDownloadDocxTemplate}>
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Template .docx</span>
            </Button>
          </div>
        </div>

        {/* Pemilih Multi-Mapel */}
        <Card padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex-1 sm:max-w-sm">
              <label
                htmlFor="subject-select"
                className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
              >
                Mata Pelajaran Aktif
              </label>
              <select
                id="subject-select"
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setPendingQuestions(null);
                  setSavedNotice(null);
                }}
                className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] font-semibold text-[#172554]"
              >
                {subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub} ({(questionsBySubject[sub] ?? []).length} soal)
                  </option>
                ))}
              </select>
            </div>

            <Button
              variant="secondary"
              onClick={() => setAddSubjectOpen(true)}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Mapel Baru</span>
            </Button>
          </div>
        </Card>

        {/* Area Unggah */}
        <Card padding="lg">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF]/40">
            <Upload className="h-7 w-7 text-[#2563EB]" aria-hidden="true" />
            <span className="mt-2 text-[14px] font-semibold text-[#172554]">
              Impor file soal ke Mapel {selectedSubject} (.xlsx / .docx)
            </span>
            <span className="mt-1 text-[12px] text-[#64748B]">
              Gunakan template yang sudah diunduh agar kolom dan tipe soal
              terbaca otomatis.
            </span>
            <input
              type="file"
              accept=".xlsx,.docx"
              onChange={handleUpload}
              className="sr-only"
            />
          </label>

          {uploadedFileName ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#E5EAF2] bg-white p-3.5">
              <div className="flex items-center gap-2">
                <Badge tone="primary">Siap Disimpan</Badge>
                <span className="text-[13px] font-semibold text-[#1F2937]">
                  {uploadedFileName}
                </span>
              </div>
              {pendingQuestions && pendingQuestions.length > 0 ? (
                <Button
                  size="sm"
                  disabled={validationErrors.length > 0}
                  onClick={handleConfirmSave}
                >
                  Simpan {pendingQuestions.length} Soal ke {selectedSubject}
                </Button>
              ) : null}
            </div>
          ) : null}

          {savedNotice ? (
            <div
              role="status"
              className="mt-3 flex items-center gap-2 rounded-[10px] border border-[#BBF7D0] bg-[#ECFDF3] p-3 text-[13px] font-medium text-[#15803D]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{savedNotice}</span>
            </div>
          ) : null}
        </Card>

        {/* Tab Validasi & Pratinjau */}
        <Card padding="lg">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF2] pb-3">
            <div className="flex gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "preview"}
                onClick={() => setActiveTab("preview")}
                className={[
                  "min-h-[40px] rounded-[8px] px-3.5 text-[13px] font-semibold",
                  activeTab === "preview"
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : "text-[#64748B] hover:bg-[#F8FAFC]",
                ].join(" ")}
              >
                Pratinjau Soal {selectedSubject} ({currentQuestions.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "validation"}
                onClick={() => setActiveTab("validation")}
                className={[
                  "min-h-[40px] rounded-[8px] px-3.5 text-[13px] font-semibold",
                  activeTab === "validation"
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : "text-[#64748B] hover:bg-[#F8FAFC]",
                ].join(" ")}
              >
                Laporan Validasi ({validationErrors.length} Error)
              </button>
            </div>
          </div>

          {activeTab === "validation" ? (
            validationErrors.length === 0 ? (
              <div className="rounded-[12px] border border-[#BBF7D0] bg-[#ECFDF3] p-4 text-[14px] text-[#15803D]">
                Semua baris soal valid. Tidak ditemukan kunci jawaban kosong
                atau format yang bermasalah.
              </div>
            ) : (
              <ul className="space-y-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] p-4 text-[13px] text-[#B91C1C]">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )
          ) : currentQuestions.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-[#E5EAF2] p-8 text-center">
              <p className="text-[14px] font-medium text-[#1F2937]">
                Belum ada soal di mata pelajaran {selectedSubject}.
              </p>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Unduh template `.xlsx` di atas, isi soal, lalu unggah ke sini.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {currentQuestions.map((q) => (
                <div
                  key={q.id}
                  className="rounded-[12px] border border-[#E5EAF2] bg-[#F8FAFC]/60 p-4 sm:p-5"
                >
                  <QuestionRenderer
                    question={q}
                    answer={undefined}
                    onChange={() => {}}
                    disabled
                    showAnswerKey
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Modal Tambah Mapel */}
      <Modal
        open={addSubjectOpen}
        onClose={() => setAddSubjectOpen(false)}
        title="Tambah Mata Pelajaran Baru"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setAddSubjectOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" form="add-subject-form">
              Simpan Mapel
            </Button>
          </>
        }
      >
        <form id="add-subject-form" onSubmit={handleAddSubject}>
          <Input
            label="Nama Mata Pelajaran"
            placeholder="Contoh: Pendidikan Pancasila"
            value={newSubjectName}
            onChange={(e) => setNewSubjectName(e.target.value)}
            autoFocus
          />
        </form>
      </Modal>
    </StaffSidebarShell>
  );
}
