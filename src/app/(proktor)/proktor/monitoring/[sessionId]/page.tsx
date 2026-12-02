"use client";

import * as React from "react";
import { RotateCcw, ShieldOff, Unlock, Wifi, WifiOff } from "lucide-react";
import { StaffSidebarShell } from "@/components/shells/StaffSidebarShell";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { SAMPLE_PROCTOR_ROWS } from "@/lib/mockData";
import type {
  ProctorParticipantRow,
  ProctorParticipantStatus,
} from "@/types/cbt";

function statusToTone(status: ProctorParticipantStatus): BadgeTone {
  switch (status) {
    case "Sedang Mengerjakan":
      return "primary";
    case "Terkunci":
      return "danger";
    case "Selesai":
      return "success";
    default:
      return "neutral";
  }
}

export default function ProctorMonitoringPage() {
  const [rows, setRows] = React.useState<ProctorParticipantRow[]>(
    SAMPLE_PROCTOR_ROWS
  );
  const [statusFilter, setStatusFilter] = React.useState<string>("Semua");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [forceTarget, setForceTarget] =
    React.useState<ProctorParticipantRow | null>(null);

  const filteredRows = React.useMemo(() => {
    return rows.filter((row) => {
      const matchStatus =
        statusFilter === "Semua" || row.status === statusFilter;
      const matchSearch =
        !searchQuery.trim() ||
        row.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [rows, statusFilter, searchQuery]);

  const handleResetLogin = (id: string) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isOnline: false } : r))
    );
  };

  const handleUnlock = (id: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: "Sedang Mengerjakan", violationCount: 0 }
          : r
      )
    );
  };

  const handleForceSubmit = () => {
    if (!forceTarget) return;
    setRows((prev) =>
      prev.map((r) =>
        r.id === forceTarget.id
          ? { ...r, status: "Selesai", remainingMinutes: 0, isOnline: false }
          : r
      )
    );
    setForceTarget(null);
  };

  return (
    <StaffSidebarShell role="proktor">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold text-[#172554]">
              Live Progress Board
            </h1>
            <p className="mt-1 text-[14px] text-[#64748B]">
              Pantau status peserta, sisa waktu, dan tangani kendala secara
              langsung.
            </p>
          </div>
          <Badge tone="primary">Token Ruangan: A4K9B2</Badge>
        </div>

        {/* Filter & Search */}
        <Card padding="md">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  "Semua",
                  "Sedang Mengerjakan",
                  "Terkunci",
                  "Belum Login",
                  "Selesai",
                ] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={[
                    "min-h-[40px] rounded-[8px] border px-3 text-[13px] font-semibold transition-colors",
                    statusFilter === st
                      ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                      : "border-[#E5EAF2] bg-white text-[#475569] hover:bg-[#F8FAFC]",
                  ].join(" ")}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="sm:w-64">
              <label htmlFor="search-participant" className="sr-only">
                Cari nama peserta
              </label>
              <input
                id="search-participant"
                type="search"
                placeholder="Cari nama peserta..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-h-[40px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937] placeholder:text-[#94A3B8]"
              />
            </div>
          </div>
        </Card>

        {/* Tabel Monitoring */}
        <Card padding="none" className="overflow-hidden">
          {filteredRows.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-[15px] font-semibold text-[#172554]">
                Tidak ada peserta yang cocok dengan filter ini.
              </p>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Ubah filter status atau kosongkan kata kunci pencarian.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E5EAF2] bg-[#F8FAFC] text-[12px] font-semibold text-[#64748B]">
                    <th className="px-4 py-3.5">Peserta</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Progres</th>
                    <th className="px-4 py-3.5">Sisa Waktu</th>
                    <th className="px-4 py-3.5">Koneksi</th>
                    <th className="px-4 py-3.5 text-right">Aksi Cepat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAF2] text-[14px]">
                  {filteredRows.map((row) => (
                    <tr key={row.id} className="hover:bg-[#F8FAFC]/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#1F2937]">{row.name}</p>
                        <p className="text-[12px] text-[#64748B]">
                          Kelas {row.classRoom}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={statusToTone(row.status)}>
                          {row.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 font-semibold tabular-nums text-[#1F2937]">
                        {row.answeredCount} / {row.totalQuestions}
                        {row.activeQuestionNumber ? (
                          <span className="ml-2 text-[12px] font-normal text-[#64748B]">
                            (No. {row.activeQuestionNumber})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-[#1F2937]">
                        {row.remainingMinutes} menit
                      </td>
                      <td className="px-4 py-3.5">
                        {row.isOnline ? (
                          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#16A34A]">
                            <Wifi className="h-4 w-4" aria-hidden="true" />
                            <span>Online</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[13px] text-[#64748B]">
                            <WifiOff className="h-4 w-4" aria-hidden="true" />
                            <span>Offline</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleResetLogin(row.id)}
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reset Login</span>
                          </Button>
                          {row.status === "Terkunci" ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleUnlock(row.id)}
                            >
                              <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Buka Kunci</span>
                            </Button>
                          ) : null}
                          {row.status !== "Selesai" ? (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setForceTarget(row)}
                            >
                              <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Force Submit</span>
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={Boolean(forceTarget)}
        onClose={() => setForceTarget(null)}
        title="Konfirmasi Force Submit"
        description="Tindakan ini akan mengakhiri sesi ujian peserta secara paksa."
        footer={
          <>
            <Button variant="secondary" onClick={() => setForceTarget(null)}>
              Batal
            </Button>
            <Button variant="danger" onClick={handleForceSubmit}>
              Ya, Akhiri Ujian Peserta
            </Button>
          </>
        }
      >
        {forceTarget ? (
          <p className="text-[14px] text-[#1F2937]">
            Anda yakin ingin mengakhiri ujian milik{" "}
            <strong>{forceTarget.name}</strong> (Kelas {forceTarget.classRoom})?
            Jawaban yang sudah tersimpan akan langsung dihitung nilainya.
          </p>
        ) : null}
      </Modal>
    </StaffSidebarShell>
  );
}
