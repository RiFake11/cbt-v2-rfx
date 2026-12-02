"use client";

import * as React from "react";
import * as XLSX from "xlsx";
import { AlertCircle, Download, Plus, Trash2, Upload } from "lucide-react";
import { StaffSidebarShell } from "@/components/shells/StaffSidebarShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

interface StudentRecord {
  id: string;
  fullName: string;
  classRoom: string;
}

const INITIAL_STUDENTS: StudentRecord[] = [
  { id: "st-1", fullName: "Aisyah Putri", classRoom: "5A" },
  { id: "st-2", fullName: "Budi Santoso", classRoom: "5A" },
  { id: "st-3", fullName: "Citra Lestari", classRoom: "5B" },
];

function normalize(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

export default function AdminStudentsPage() {
  const [students, setStudents] = React.useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [fullName, setFullName] = React.useState("");
  const [classRoom, setClassRoom] = React.useState("5A");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [importMessage, setImportMessage] = React.useState<{
    tone: "success" | "warning";
    text: string;
  } | null>(null);

  const isDuplicate = React.useMemo(() => {
    const n = normalize(fullName);
    if (!n) return false;
    return students.some((s) => normalize(s.fullName) === n);
  }, [fullName, students]);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = fullName.trim().replace(/\s+/g, " ");
    if (!cleaned) {
      setError("Nama lengkap siswa wajib diisi.");
      return;
    }
    if (isDuplicate) {
      setError(
        "Nama siswa sudah terdaftar. Gunakan nama berbeda agar login tidak bentrok."
      );
      return;
    }
    if (!password.trim()) {
      setError("Password awal siswa wajib diisi.");
      return;
    }

    setStudents((prev) => [
      { id: `st-${Date.now()}`, fullName: cleaned, classRoom },
      ...prev,
    ]);
    setFullName("");
    setPassword("");
  };

  const handleDownloadTemplate = () => {
    const templateRows = [
      { Nama_Lengkap: "Contoh: Raka Pratama", Kelas: "5A", Password: "123456" },
      { Nama_Lengkap: "Contoh: Nabila Sari", Kelas: "5B", Password: "123456" },
    ];
    const ws = XLSX.utils.json_to_sheet(templateRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template_Peserta");
    XLSX.writeFile(wb, "Template_Peserta_CBT_TKA_SD.xlsx");
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      const firstSheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet);

      const existingSet = new Set(students.map((s) => normalize(s.fullName)));
      const added: StudentRecord[] = [];
      let duplicateCount = 0;

      rows.forEach((row, index) => {
        const rawName = String(
          row.Nama_Lengkap ?? row.nama_lengkap ?? row.Nama ?? ""
        )
          .trim()
          .replace(/\s+/g, " ");
        const rawClass = String(row.Kelas ?? row.kelas ?? "5A").trim() || "5A";
        if (!rawName || rawName.toLowerCase().startsWith("contoh:")) return;

        const norm = normalize(rawName);
        if (existingSet.has(norm)) {
          duplicateCount += 1;
          return;
        }
        existingSet.add(norm);
        added.push({
          id: `st-imp-${Date.now()}-${index}`,
          fullName: rawName,
          classRoom: rawClass,
        });
      });

      if (added.length > 0) {
        setStudents((prev) => [...added, ...prev]);
      }

      setImportMessage({
        tone: duplicateCount > 0 ? "warning" : "success",
        text: `Impor "${file.name}" selesai: ${added.length} peserta ditambahkan, ${duplicateCount} duplikat nama dilewati.`,
      });
    } catch {
      setImportMessage({
        tone: "warning",
        text: `Gagal membaca file "${file.name}". Pastikan menggunakan template .xlsx resmi.`,
      });
    } finally {
      e.target.value = "";
    }
  };

  return (
    <StaffSidebarShell role="admin">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold text-[#172554]">
              Data Peserta Ujian
            </h1>
            <p className="mt-1 text-[14px] text-[#64748B]">
              Unduh template peserta, isi data siswa, lalu impor Excel. Sistem
              otomatis memeriksa duplikasi nama.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={handleDownloadTemplate}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Unduh Template (.xlsx)</span>
            </Button>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[10px] bg-[#2563EB] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1D4ED8]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Impor Peserta (.xlsx)</span>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileImport}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {importMessage ? (
          <div
            role="status"
            className={[
              "rounded-[10px] border p-3.5 text-[13px] font-medium",
              importMessage.tone === "success"
                ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                : "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]",
            ].join(" ")}
          >
            {importMessage.text}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Form Input Manual */}
          <Card padding="lg" className="lg:col-span-5">
            <h2 className="text-[16px] font-semibold text-[#172554]">
              Tambah Peserta Manual
            </h2>
            <form onSubmit={handleAddStudent} className="mt-4 space-y-4">
              <Input
                label="Nama Lengkap"
                placeholder="Contoh: Dimas Pratama"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                error={
                  isDuplicate
                    ? "Nama ini sudah terdaftar (case-insensitive)."
                    : undefined
                }
              />

              <div>
                <label
                  htmlFor="student-class"
                  className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
                >
                  Kelas / Ruang
                </label>
                <select
                  id="student-class"
                  value={classRoom}
                  onChange={(e) => setClassRoom(e.target.value)}
                  className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937]"
                >
                  <option value="5A">5A</option>
                  <option value="5B">5B</option>
                  <option value="6A">6A</option>
                  <option value="6B">6B</option>
                </select>
              </div>

              <Input
                label="Password"
                type="text"
                placeholder="Password login siswa"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {error ? (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] p-3 text-[13px] text-[#B91C1C]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              ) : null}

              <Button type="submit" fullWidth disabled={isDuplicate}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Peserta</span>
              </Button>
            </form>
          </Card>

          {/* Daftar Peserta */}
          <Card padding="lg" className="lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#172554]">
                Daftar Peserta Terdaftar
              </h2>
              <Badge tone="neutral">{students.length} siswa</Badge>
            </div>

            {students.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[#E5EAF2] p-8 text-center">
                <p className="text-[14px] font-medium text-[#1F2937]">
                  Belum ada data peserta.
                </p>
                <p className="mt-1 text-[13px] text-[#64748B]">
                  Unduh template di atas atau tambahkan siswa melalui form di
                  samping.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E5EAF2] text-[12px] font-semibold text-[#64748B]">
                      <th className="pb-3">Nama Lengkap</th>
                      <th className="pb-3">Kelas</th>
                      <th className="pb-3 text-right">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAF2] text-[14px]">
                    {students.map((st) => (
                      <tr key={st.id}>
                        <td className="py-3 font-medium text-[#1F2937]">
                          {st.fullName}
                        </td>
                        <td className="py-3 text-[#64748B]">{st.classRoom}</td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            aria-label={`Hapus ${st.fullName}`}
                            onClick={() =>
                              setStudents((prev) =>
                                prev.filter((item) => item.id !== st.id)
                              )
                            }
                            className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[#DC2626] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </StaffSidebarShell>
  );
}
