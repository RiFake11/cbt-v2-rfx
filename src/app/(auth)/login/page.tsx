"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, BookOpen, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { UserRole } from "@/types/cbt";

const SAMPLE_NAMES = [
  "Aisyah Putri",
  "Budi Santoso",
  "Citra Lestari",
  "Dimas Pratama",
];

function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = React.useState<UserRole>("siswa");
  const [fullName, setFullName] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [autocompleteEnabled] = React.useState(true);
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [sessionLockedError, setSessionLockedError] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const suggestions = React.useMemo(() => {
    if (role !== "siswa" || !autocompleteEnabled) return [];
    const q = normalizeName(fullName);
    if (!q) return [];
    return SAMPLE_NAMES.filter((name) =>
      normalizeName(name).includes(q)
    );
  }, [fullName, role, autocompleteEnabled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSessionLockedError(false);

    const normalized = normalizeName(fullName);
    if (!normalized) {
      setErrorMsg("Masukkan nama lengkap Anda terlebih dahulu.");
      return;
    }
    if (!password.trim()) {
      setErrorMsg("Masukkan password Anda terlebih dahulu.");
      return;
    }

    setLoading(true);
    try {
      // Simulasi deteksi single-session lock jika mengetik "terkunci" atau nama contoh tertentu
      if (normalized === "akun terkunci") {
        setSessionLockedError(true);
        return;
      }

      const displayName = fullName.trim().replace(/\s+/g, " ");
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(
          "cbt_user",
          JSON.stringify({
            name: displayName,
            role,
            classRoom: role === "siswa" ? "5A" : "",
          })
        );
      }

      if (role === "siswa") {
        router.push("/siswa/dashboard");
      } else if (role === "proktor") {
        router.push("/proktor/sesi");
      } else {
        router.push("/admin/peserta");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FB]">
      <header className="border-b border-[#E5EAF2] bg-white">
        <div className="mx-auto flex min-h-[64px] max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#2563EB] text-white"
          >
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[15px] font-bold leading-tight text-[#172554]">
              CBT TKA SD
            </p>
            <p className="text-[12px] text-[#64748B]">
              Sistem Ujian Berbasis Komputer
            </p>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <Card padding="lg" className="w-full max-w-[440px]">
          <h1 className="text-[22px] font-bold text-[#172554]">
            Masuk ke Ruang Ujian
          </h1>
          <p className="mt-1 text-[14px] text-[#64748B]">
            Masukkan nama lengkap dan password yang diberikan sekolah.
          </p>

          {/* Role Switcher untuk akses Portal Siswa / Proktor / Admin */}
          <div
            role="tablist"
            aria-label="Pilih peran masuk"
            className="mt-5 grid grid-cols-3 gap-1.5 rounded-[10px] border border-[#E5EAF2] bg-[#F5F7FB] p-1"
          >
            {(
              [
                { id: "siswa", label: "Siswa" },
                { id: "proktor", label: "Proktor" },
                { id: "admin", label: "Guru / Admin" },
              ] as const
            ).map((tab) => {
              const active = role === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setRole(tab.id);
                    setErrorMsg(null);
                    setSessionLockedError(false);
                  }}
                  className={[
                    "min-h-[40px] rounded-[8px] px-2 text-[13px] font-semibold transition-colors",
                    active
                      ? "bg-white text-[#2563EB] shadow-xs"
                      : "text-[#64748B] hover:text-[#1F2937]",
                  ].join(" ")}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {sessionLockedError ? (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-[13px] text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Akun sedang aktif di perangkat lain</p>
                <p className="mt-0.5">
                  Satu akun hanya dapat digunakan di satu perangkat. Minta Pengawas
                  untuk menekan tombol <strong>Reset Login</strong>.
                </p>
              </div>
            </div>
          ) : null}

          {errorMsg ? (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] p-3 text-[13px] font-medium text-[#B91C1C]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div className="relative">
              <Input
                label={role === "siswa" ? "Nama Lengkap Siswa" : "Nama Pengguna"}
                placeholder={
                  role === "siswa"
                    ? "Contoh: Aisyah Putri"
                    : "Masukkan nama pengguna"
                }
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setShowSuggestions(true);
                }}
                onBlur={() => {
                  setTimeout(() => setShowSuggestions(false), 150);
                }}
                autoComplete="off"
                helperText={
                  role === "siswa"
                    ? "Huruf besar atau kecil dan spasi berlebih dicocokkan otomatis."
                    : undefined
                }
              />

              {showSuggestions && suggestions.length > 0 ? (
                <ul
                  role="listbox"
                  aria-label="Saran nama siswa"
                  className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-[10px] border border-[#E5EAF2] bg-white py-1 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
                >
                  {suggestions.map((name) => (
                    <li key={name}>
                      <button
                        type="button"
                        onMouseDown={() => {
                          setFullName(name);
                          setShowSuggestions(false);
                        }}
                        className="flex min-h-[40px] w-full items-center px-3.5 text-left text-[14px] text-[#1F2937] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                      >
                        {name}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1F2937]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              }
            />

            <Button type="submit" fullWidth size="lg" disabled={loading}>
              {loading ? "Memeriksa Akun..." : "Masuk Sekarang"}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
