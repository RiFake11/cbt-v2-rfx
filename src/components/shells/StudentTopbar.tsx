"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, LogOut } from "lucide-react";

interface StudentTopbarProps {
  studentName: string;
  classRoom: string;
  schoolName?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function StudentTopbar({
  studentName,
  classRoom,
  schoolName = "SD Negeri Contoh 01",
}: StudentTopbarProps) {
  const router = useRouter();

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("cbt_user");
    }
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5EAF2] bg-white">
      <div className="mx-auto flex min-h-[68px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/siswa/dashboard"
          className="flex items-center gap-3 rounded-[8px] py-1"
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#2563EB] text-white"
          >
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[15px] font-bold leading-tight text-[#172554]">
              CBT TKA SD
            </p>
            <p className="text-[12px] text-[#64748B]">{schoolName}</p>
          </div>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFF6FF] text-[13px] font-bold text-[#1D4ED8]"
            >
              {getInitials(studentName)}
            </span>
            <div className="hidden text-right sm:block">
              <p className="text-[13px] font-semibold leading-tight text-[#1F2937]">
                {studentName}
              </p>
              <p className="text-[12px] text-[#64748B]">Kelas {classRoom}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[8px] border border-[#FECACA] bg-white px-3 py-2 text-[13px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
