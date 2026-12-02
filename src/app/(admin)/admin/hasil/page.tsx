"use client";

import * as React from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { Download, FileText } from "lucide-react";
import { StaffSidebarShell } from "@/components/shells/StaffSidebarShell";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";

interface StudentSubmissionResult {
  id: string;
  name: string;
  classRoom: string;
  subject: string;
  score: number;
  submittedAtIso: string;
}

interface TopicAnalysisItem {
  subject: string;
  topic: string;
  questionCount: number;
  masteryPct: number;
  status: "Tuntas" | "Cukup" | "Perlu Remedial";
}

const SAMPLE_SUBMISSIONS: StudentSubmissionResult[] = [
  {
    id: "res-1",
    name: "Citra Lestari",
    classRoom: "5A",
    subject: "Literasi & Numerasi",
    score: 92,
    submittedAtIso: "2026-12-02T08:38:15",
  },
  {
    id: "res-2",
    name: "Aisyah Putri",
    classRoom: "5A",
    subject: "Literasi & Numerasi",
    score: 85,
    submittedAtIso: "2026-12-02T08:42:10",
  },
  {
    id: "res-3",
    name: "Budi Santoso",
    classRoom: "5B",
    subject: "Matematika",
    score: 76,
    submittedAtIso: "2026-12-02T08:45:00",
  },
  {
    id: "res-4",
    name: "Dimas Pratama",
    classRoom: "5B",
    subject: "Matematika",
    score: 64,
    submittedAtIso: "2026-12-02T08:31:40",
  },
  {
    id: "res-5",
    name: "Nabila Sari",
    classRoom: "6A",
    subject: "IPA",
    score: 88,
    submittedAtIso: "2026-12-02T08:50:22",
  },
];

const SAMPLE_TOPIC_ANALYSIS: TopicAnalysisItem[] = [
  {
    subject: "Literasi & Numerasi",
    topic: "Memahami Isi Bacaan & Informasi Tersurat",
    questionCount: 8,
    masteryPct: 86,
    status: "Tuntas",
  },
  {
    subject: "Literasi & Numerasi",
    topic: "Menyimpulkan Gagasan Pokok Paragraf",
    questionCount: 6,
    masteryPct: 71,
    status: "Cukup",
  },
  {
    subject: "Matematika",
    topic: "Operasi Bilangan Pecahan Sederhana",
    questionCount: 10,
    masteryPct: 58,
    status: "Perlu Remedial",
  },
  {
    subject: "Matematika",
    topic: "Pengukuran Panjang dan Massa",
    questionCount: 6,
    masteryPct: 81,
    status: "Tuntas",
  },
  {
    subject: "IPA",
    topic: "Alat Ukur & Sifat Benda",
    questionCount: 8,
    masteryPct: 84,
    status: "Tuntas",
  },
];

type SortOption =
  | "latest"
  | "earliest"
  | "name_asc"
  | "name_desc"
  | "score_desc"
  | "score_asc";

type GroupByOption = "none" | "class" | "subject";

function formatSubmittedTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function topicTone(status: TopicAnalysisItem["status"]): BadgeTone {
  if (status === "Tuntas") return "success";
  if (status === "Cukup") return "primary";
  return "warning";
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function AdminResultsPage() {
  const [activeSection, setActiveSection] = React.useState<"results" | "topics">(
    "results"
  );

  // Filter, pengelompokan & pengurutan hasil terbaru
  const [classFilter, setClassFilter] = React.useState<string>("Semua");
  const [subjectFilter, setSubjectFilter] = React.useState<string>("Semua");
  const [sortBy, setSortBy] = React.useState<SortOption>("latest");
  const [groupBy, setGroupBy] = React.useState<GroupByOption>("none");

  // Filter analisis topik
  const [topicSubjectFilter, setTopicSubjectFilter] = React.useState<string>(
    "Semua"
  );

  // Modal Unduh Laporan (PDF & DOCX)
  const [exportOpen, setExportOpen] = React.useState(false);
  const [exportFormat, setExportFormat] = React.useState<"pdf" | "docx">("pdf");
  const [exportScope, setExportScope] = React.useState<
    "all" | "class" | "subject" | "selected"
  >("all");
  const [exportClass, setExportClass] = React.useState("5A");
  const [exportSubject, setExportSubject] = React.useState(
    "Literasi & Numerasi"
  );
  const [selectedStudentIds, setSelectedStudentIds] = React.useState<string[]>(
    SAMPLE_SUBMISSIONS.map((s) => s.id)
  );

  const classes = React.useMemo(
    () => Array.from(new Set(SAMPLE_SUBMISSIONS.map((s) => s.classRoom))).sort(),
    []
  );
  const subjects = React.useMemo(
    () => Array.from(new Set(SAMPLE_SUBMISSIONS.map((s) => s.subject))),
    []
  );

  const filteredAndSorted = React.useMemo(() => {
    const filtered = SAMPLE_SUBMISSIONS.filter((row) => {
      const matchClass =
        classFilter === "Semua" || row.classRoom === classFilter;
      const matchSubject =
        subjectFilter === "Semua" || row.subject === subjectFilter;
      return matchClass && matchSubject;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "latest":
          return b.submittedAtIso.localeCompare(a.submittedAtIso);
        case "earliest":
          return a.submittedAtIso.localeCompare(b.submittedAtIso);
        case "name_asc":
          return a.name.localeCompare(b.name, "id");
        case "name_desc":
          return b.name.localeCompare(a.name, "id");
        case "score_desc":
          return b.score - a.score;
        case "score_asc":
          return a.score - b.score;
      }
    });
  }, [classFilter, subjectFilter, sortBy]);

  const groupedRows = React.useMemo(() => {
    if (groupBy === "none") {
      return [{ groupTitle: null as string | null, items: filteredAndSorted }];
    }
    const groups = new Map<string, StudentSubmissionResult[]>();
    for (const item of filteredAndSorted) {
      const key = groupBy === "class" ? `Kelas ${item.classRoom}` : item.subject;
      const list = groups.get(key) ?? [];
      list.push(item);
      groups.set(key, list);
    }
    return Array.from(groups.entries()).map(([groupTitle, items]) => ({
      groupTitle,
      items,
    }));
  }, [filteredAndSorted, groupBy]);

  const filteredTopics = React.useMemo(() => {
    if (topicSubjectFilter === "Semua") return SAMPLE_TOPIC_ANALYSIS;
    return SAMPLE_TOPIC_ANALYSIS.filter((t) => t.subject === topicSubjectFilter);
  }, [topicSubjectFilter]);

  const getExportRows = (): StudentSubmissionResult[] => {
    if (exportScope === "class") {
      return SAMPLE_SUBMISSIONS.filter((s) => s.classRoom === exportClass);
    }
    if (exportScope === "subject") {
      return SAMPLE_SUBMISSIONS.filter((s) => s.subject === exportSubject);
    }
    if (exportScope === "selected") {
      return SAMPLE_SUBMISSIONS.filter((s) =>
        selectedStudentIds.includes(s.id)
      );
    }
    return filteredAndSorted;
  };

  const handleGenerateReport = async () => {
    const rowsToExport = getExportRows();
    if (rowsToExport.length === 0) return;

    const subtitle =
      exportScope === "class"
        ? `Kelas ${exportClass}`
        : exportScope === "subject"
        ? `Mapel ${exportSubject}`
        : exportScope === "selected"
        ? `${rowsToExport.length} Siswa Terpilih`
        : "Semua Hasil Tersaring";

    if (exportFormat === "pdf") {
      const doc = new jsPDF();
      doc.setFontSize(15);
      doc.text("Laporan Hasil Ujian CBT TKA SD", 14, 18);
      doc.setFontSize(10);
      doc.text(`Cakupan: ${subtitle}`, 14, 25);

      autoTable(doc, {
        startY: 32,
        head: [["No", "Nama Siswa", "Kelas", "Mata Pelajaran", "Nilai", "Waktu Pengumpulan"]],
        body: rowsToExport.map((row, idx) => [
          String(idx + 1),
          row.name,
          row.classRoom,
          row.subject,
          String(row.score),
          formatSubmittedTime(row.submittedAtIso),
        ]),
      });

      doc.save(`Laporan_Hasil_CBT_${exportScope}.pdf`);
    } else {
      const headerRow = new TableRow({
        children: [
          "No",
          "Nama Siswa",
          "Kelas",
          "Mata Pelajaran",
          "Nilai",
          "Waktu Pengumpulan",
        ].map(
          (text) =>
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text, bold: true })],
                }),
              ],
            })
        ),
      });

      const dataRows = rowsToExport.map(
        (row, idx) =>
          new TableRow({
            children: [
              String(idx + 1),
              row.name,
              row.classRoom,
              row.subject,
              String(row.score),
              formatSubmittedTime(row.submittedAtIso),
            ].map(
              (cellText) =>
                new TableCell({
                  children: [new Paragraph(cellText)],
                })
            ),
          })
      );

      const doc = new Document({
        sections: [
          {
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: "Laporan Hasil Ujian CBT TKA SD",
                    bold: true,
                    size: 28,
                  }),
                ],
              }),
              new Paragraph({ text: `Cakupan: ${subtitle}` }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [headerRow, ...dataRows],
              }),
            ],
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      triggerDownload(blob, `Laporan_Hasil_CBT_${exportScope}.docx`);
    }

    setExportOpen(false);
  };

  return (
    <StaffSidebarShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold text-[#172554]">
              Rekap Nilai & Analisis Topik
            </h1>
            <p className="mt-1 text-[14px] text-[#64748B]">
              Pantau hasil terbaru siswa, urutkan atau kelompokkan per kelas dan
              mapel, serta unduh laporan PDF/Word.
            </p>
          </div>

          <Button onClick={() => setExportOpen(true)}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Unduh Laporan (PDF / DOCX)</span>
          </Button>
        </div>

        {/* Tab Navigasi Seksi */}
        <div className="flex flex-wrap gap-2" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "results"}
            onClick={() => setActiveSection("results")}
            className={[
              "min-h-[44px] rounded-[10px] border px-4 text-[14px] font-semibold",
              activeSection === "results"
                ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                : "border-[#E5EAF2] bg-white text-[#475569] hover:bg-[#F8FAFC]",
            ].join(" ")}
          >
            Hasil Terbaru Siswa ({filteredAndSorted.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === "topics"}
            onClick={() => setActiveSection("topics")}
            className={[
              "min-h-[44px] rounded-[10px] border px-4 text-[14px] font-semibold",
              activeSection === "topics"
                ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                : "border-[#E5EAF2] bg-white text-[#475569] hover:bg-[#F8FAFC]",
            ].join(" ")}
          >
            Analisis Topik per Mapel
          </button>
        </div>

        {activeSection === "results" ? (
          <>
            {/* Kontrol Filter, Pengelompokan, Pengurutan */}
            <Card padding="md">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label
                    htmlFor="filter-class"
                    className="mb-1 block text-[12px] font-semibold text-[#64748B]"
                  >
                    Filter Kelas
                  </label>
                  <select
                    id="filter-class"
                    value={classFilter}
                    onChange={(e) => setClassFilter(e.target.value)}
                    className="min-h-[42px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[13px] font-medium text-[#1F2937]"
                  >
                    <option value="Semua">Semua Kelas</option>
                    {classes.map((c) => (
                      <option key={c} value={c}>
                        Kelas {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-subject"
                    className="mb-1 block text-[12px] font-semibold text-[#64748B]"
                  >
                    Filter Mapel
                  </label>
                  <select
                    id="filter-subject"
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    className="min-h-[42px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[13px] font-medium text-[#1F2937]"
                  >
                    <option value="Semua">Semua Mapel</option>
                    {subjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="group-by"
                    className="mb-1 block text-[12px] font-semibold text-[#64748B]"
                  >
                    Kelompokkan Berdasarkan
                  </label>
                  <select
                    id="group-by"
                    value={groupBy}
                    onChange={(e) => setGroupBy(e.target.value as GroupByOption)}
                    className="min-h-[42px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[13px] font-medium text-[#1F2937]"
                  >
                    <option value="none">Tanpa Pengelompokan</option>
                    <option value="class">Per Kelas</option>
                    <option value="subject">Per Mapel</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sort-by"
                    className="mb-1 block text-[12px] font-semibold text-[#64748B]"
                  >
                    Urutkan
                  </label>
                  <select
                    id="sort-by"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="min-h-[42px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[13px] font-medium text-[#1F2937]"
                  >
                    <option value="latest">Waktu: Terbaru Selesai</option>
                    <option value="earliest">Waktu: Duluan Selesai</option>
                    <option value="name_asc">Nama: A ke Z</option>
                    <option value="name_desc">Nama: Z ke A</option>
                    <option value="score_desc">Nilai: Tertinggi</option>
                    <option value="score_asc">Nilai: Terendah</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* Tabel Hasil Siswa */}
            {groupedRows.map((group) => (
              <Card key={group.groupTitle ?? "all"} padding="lg">
                {group.groupTitle ? (
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-[16px] font-bold text-[#172554]">
                      {group.groupTitle}
                    </h2>
                    <Badge tone="primary">{group.items.length} siswa</Badge>
                  </div>
                ) : null}

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#E5EAF2] text-[12px] font-semibold text-[#64748B]">
                        <th className="pb-3">Nama Siswa</th>
                        <th className="pb-3">Kelas</th>
                        <th className="pb-3">Mata Pelajaran</th>
                        <th className="pb-3">Nilai</th>
                        <th className="pb-3 text-right">Waktu Pengumpulan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5EAF2] text-[14px]">
                      {group.items.map((row) => (
                        <tr key={row.id}>
                          <td className="py-3.5 font-semibold text-[#1F2937]">
                            {row.name}
                          </td>
                          <td className="py-3.5 text-[#475569]">
                            {row.classRoom}
                          </td>
                          <td className="py-3.5 text-[#475569]">
                            {row.subject}
                          </td>
                          <td className="py-3.5 font-bold tabular-nums text-[#172554]">
                            {row.score}
                          </td>
                          <td className="py-3.5 text-right text-[13px] tabular-nums text-[#64748B]">
                            {formatSubmittedTime(row.submittedAtIso)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            ))}
          </>
        ) : (
          /* Analisis Topik per Mapel */
          <Card padding="lg">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-[#172554]">
                  Analisis Penguasaan Topik per Mapel
                </h2>
                <p className="text-[13px] text-[#64748B]">
                  Lihat topik yang sudah dikuasai siswa dan topik yang perlu
                  remedial.
                </p>
              </div>
              <div className="w-full sm:w-56">
                <label htmlFor="topic-subject" className="sr-only">
                  Pilih mapel untuk analisis topik
                </label>
                <select
                  id="topic-subject"
                  value={topicSubjectFilter}
                  onChange={(e) => setTopicSubjectFilter(e.target.value)}
                  className="min-h-[42px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[13px] font-medium text-[#1F2937]"
                >
                  <option value="Semua">Semua Mapel</option>
                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              {filteredTopics.map((item, idx) => (
                <div
                  key={`${item.subject}-${idx}`}
                  className="rounded-[12px] border border-[#E5EAF2] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[12px] font-semibold text-[#2563EB]">
                        {item.subject}
                      </p>
                      <p className="text-[15px] font-semibold text-[#172554]">
                        {item.topic}
                      </p>
                    </div>
                    <Badge tone={topicTone(item.status)}>{item.status}</Badge>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F1F5F9]">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: `${item.masteryPct}%` }}
                      />
                    </div>
                    <span className="text-[13px] font-bold tabular-nums text-[#172554]">
                      {item.masteryPct}%
                    </span>
                    <span className="text-[12px] text-[#64748B] tabular-nums">
                      ({item.questionCount} soal)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Modal Unduh Laporan PDF / DOCX */}
      <Modal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title="Unduh Laporan Hasil Ujian"
        description="Pilih format file serta cakupan siswa yang ingin dimasukkan ke laporan."
        footer={
          <>
            <Button variant="secondary" onClick={() => setExportOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={handleGenerateReport}
              disabled={
                exportScope === "selected" && selectedStudentIds.length === 0
              }
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Unduh {exportFormat.toUpperCase()}</span>
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {/* Pilih Format */}
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-[#1F2937]">
              Format File
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(["pdf", "docx"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setExportFormat(fmt)}
                  className={[
                    "min-h-[44px] rounded-[10px] border text-[14px] font-semibold uppercase",
                    exportFormat === fmt
                      ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                      : "border-[#E5EAF2] bg-white text-[#475569]",
                  ].join(" ")}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Pilih Cakupan */}
          <div>
            <label
              htmlFor="export-scope"
              className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
            >
              Cakupan Laporan
            </label>
            <select
              id="export-scope"
              value={exportScope}
              onChange={(e) =>
                setExportScope(
                  e.target.value as "all" | "class" | "subject" | "selected"
                )
              }
              className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937]"
            >
              <option value="all">Sesuai Filter Saat Ini</option>
              <option value="class">Pilih Per Kelas</option>
              <option value="subject">Pilih Per Mapel</option>
              <option value="selected">Pilih Siswa Tertentu</option>
            </select>
          </div>

          {exportScope === "class" ? (
            <div>
              <label
                htmlFor="export-class"
                className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
              >
                Pilih Kelas
              </label>
              <select
                id="export-class"
                value={exportClass}
                onChange={(e) => setExportClass(e.target.value)}
                className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937]"
              >
                {classes.map((c) => (
                  <option key={c} value={c}>
                    Kelas {c}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {exportScope === "subject" ? (
            <div>
              <label
                htmlFor="export-subject"
                className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
              >
                Pilih Mata Pelajaran
              </label>
              <select
                id="export-subject"
                value={exportSubject}
                onChange={(e) => setExportSubject(e.target.value)}
                className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937]"
              >
                {subjects.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {exportScope === "selected" ? (
            <div>
              <p className="mb-1.5 text-[13px] font-semibold text-[#1F2937]">
                Pilih Siswa yang Dimasukkan ({selectedStudentIds.length} dipilih)
              </p>
              <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-[10px] border border-[#E5EAF2] p-2.5">
                {SAMPLE_SUBMISSIONS.map((st) => {
                  const checked = selectedStudentIds.includes(st.id);
                  return (
                    <label
                      key={st.id}
                      className="flex min-h-[36px] cursor-pointer items-center gap-2.5 rounded px-2 hover:bg-[#F8FAFC]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setSelectedStudentIds((prev) =>
                            checked
                              ? prev.filter((id) => id !== st.id)
                              : [...prev, st.id]
                          );
                        }}
                        className="h-4 w-4 accent-[#2563EB]"
                      />
                      <span className="text-[13px] font-medium text-[#1F2937]">
                        {st.name} (Kelas {st.classRoom} - {st.subject})
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </Modal>
    </StaffSidebarShell>
  );
}
