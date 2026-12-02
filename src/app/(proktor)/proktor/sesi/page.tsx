"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, Play, RefreshCw } from "lucide-react";
import { StaffSidebarShell } from "@/components/shells/StaffSidebarShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SAMPLE_SCHEDULES } from "@/lib/mockData";

function generateRandomToken(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export default function ProctorSessionPage() {
  const [activeSessionId, setActiveSessionId] = React.useState<string>("sesi-1");
  const [token, setToken] = React.useState("A4K9B2");
  const [autoRotate, setAutoRotate] = React.useState<"off" | "15" | "30">("15");
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  };

  return (
    <StaffSidebarShell role="proktor">
      <div className="space-y-6">
        <div>
          <h1 className="text-[24px] font-bold text-[#172554]">
            Ruang Kontrol Sesi & Token
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            Aktifkan jadwal ujian, atur rotasi token, dan pantau peserta di
            ruangan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Panel Token Aktif */}
          <Card padding="lg" className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#172554]">
                Token Ujian Aktif
              </h2>
              <Badge tone="success">Sesi Aktif</Badge>
            </div>

            <div className="mt-4 rounded-[12px] border border-[#BFDBFE] bg-[#EFF6FF] p-5 text-center">
              <p className="text-[12px] font-medium text-[#1D4ED8]">
                Bagikan kode ini kepada peserta ruangan
              </p>
              <p className="mt-2 text-[32px] font-bold tracking-[0.28em] text-[#172554] tabular-nums">
                {token}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button variant="secondary" className="flex-1" onClick={handleCopy}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Salin Token</span>
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setToken(generateRandomToken())}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Buat Token Baru</span>
              </Button>
            </div>

            <div className="mt-5 border-t border-[#E5EAF2] pt-4">
              <label
                htmlFor="auto-rotate-select"
                className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
              >
                Rotasi Token Otomatis
              </label>
              <select
                id="auto-rotate-select"
                value={autoRotate}
                onChange={(e) =>
                  setAutoRotate(e.target.value as "off" | "15" | "30")
                }
                className="min-h-[44px] w-full rounded-[8px] border border-[#E5EAF2] bg-white px-3 text-[14px] text-[#1F2937]"
              >
                <option value="off">Manual (Tidak rotasi otomatis)</option>
                <option value="15">Setiap 15 menit</option>
                <option value="30">Setiap 30 menit</option>
              </select>
            </div>
          </Card>

          {/* Daftar Sesi Ujian */}
          <Card padding="lg" className="lg:col-span-7">
            <h2 className="text-[16px] font-semibold text-[#172554]">
              Daftar Jadwal Sesi Hari Ini
            </h2>
            <div className="mt-4 space-y-3">
              {SAMPLE_SCHEDULES.map((sesi) => {
                const isActive = activeSessionId === sesi.id;
                return (
                  <div
                    key={sesi.id}
                    className={[
                      "flex flex-col justify-between gap-3 rounded-[12px] border p-4 sm:flex-row sm:items-center",
                      isActive
                        ? "border-[#2563EB] bg-[#EFF6FF]/40"
                        : "border-[#E5EAF2] bg-white",
                    ].join(" ")}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[15px] font-semibold text-[#172554]">
                          {sesi.title}
                        </p>
                        <Badge tone={isActive ? "success" : "neutral"}>
                          {isActive ? "Sedang Berjalan" : sesi.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[13px] text-[#64748B]">
                        {sesi.dateLabel} | {sesi.timeRange} ({sesi.durationMinutes}{" "}
                        menit)
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {!isActive ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setActiveSessionId(sesi.id)}
                        >
                          <Play className="h-4 w-4" aria-hidden="true" />
                          <span>Aktifkan</span>
                        </Button>
                      ) : null}
                      <Link href={`/proktor/monitoring/${sesi.id}`}>
                        <Button size="sm">Buka Monitoring</Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </StaffSidebarShell>
  );
}
