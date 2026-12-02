"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileSpreadsheet,
  LogOut,
  Menu,
  MonitorCheck,
  Radio,
  Users,
  BarChart3,
  X,
} from "lucide-react";

export interface NavGroup {
  label: string;
  items: {
    href: string;
    label: string;
    icon: "sesi" | "monitoring" | "peserta" | "bank-soal" | "ujian" | "hasil";
  }[];
}

const PROCTOR_NAV: NavGroup[] = [
  {
    label: "Ruang Kontrol",
    items: [
      { href: "/proktor/sesi", label: "Aktivasi Sesi & Token", icon: "sesi" },
      {
        href: "/proktor/monitoring/sesi-1",
        label: "Live Progress Board",
        icon: "monitoring",
      },
    ],
  },
];

const ADMIN_NAV: NavGroup[] = [
  {
    label: "Persiapan",
    items: [
      { href: "/admin/peserta", label: "Data Peserta", icon: "peserta" },
      { href: "/admin/bank-soal", label: "Bank Soal & Impor", icon: "bank-soal" },
    ],
  },
  {
    label: "Pelaksanaan",
    items: [
      { href: "/admin/ujian", label: "Paket & Jadwal Ujian", icon: "ujian" },
    ],
  },
  {
    label: "Laporan",
    items: [
      { href: "/admin/hasil", label: "Rekap & Analisis Butir", icon: "hasil" },
    ],
  },
];

function renderNavIcon(icon: NavGroup["items"][number]["icon"]) {
  const cls = "h-5 w-5 shrink-0";
  switch (icon) {
    case "sesi":
      return <Radio className={cls} aria-hidden="true" />;
    case "monitoring":
      return <MonitorCheck className={cls} aria-hidden="true" />;
    case "peserta":
      return <Users className={cls} aria-hidden="true" />;
    case "bank-soal":
      return <FileSpreadsheet className={cls} aria-hidden="true" />;
    case "ujian":
      return <ClipboardList className={cls} aria-hidden="true" />;
    case "hasil":
      return <BarChart3 className={cls} aria-hidden="true" />;
  }
}

interface StaffSidebarShellProps {
  role: "proktor" | "admin";
  userName?: string;
  children: React.ReactNode;
}

export function StaffSidebarShell({
  role,
  userName = role === "proktor" ? "Proktor Ruang 01" : "Guru & Admin",
  children,
}: StaffSidebarShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const mobileTriggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("cbt_staff_sidebar_collapsed");
    if (saved === "true") {
      setCollapsed(true);
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("cbt_staff_sidebar_collapsed", String(next));
      }
      return next;
    });
  };

  const navGroups = role === "proktor" ? PROCTOR_NAV : ADMIN_NAV;
  const portalLabel = role === "proktor" ? "Portal Proktor" : "Portal Guru & Admin";

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem("cbt_user");
    }
    router.push("/login");
  };

  const renderLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav aria-label="Navigasi Utama" className="flex-1 space-y-6 px-3 py-4">
      {navGroups.map((group) => (
        <div key={group.label}>
          {!isCollapsed ? (
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
              {group.label}
            </p>
          ) : null}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href.startsWith("/proktor/monitoring") &&
                  pathname.startsWith("/proktor/monitoring"));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-label={isCollapsed ? item.label : undefined}
                    title={isCollapsed ? item.label : undefined}
                    aria-current={isActive ? "page" : undefined}
                    className={[
                      "relative flex min-h-[44px] items-center gap-3 rounded-[10px] px-3 py-2 text-[14px] transition-colors",
                      isActive
                        ? "bg-[#EFF6FF] font-semibold text-[#2563EB]"
                        : "font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#1F2937]",
                      isCollapsed ? "justify-center px-2" : "",
                    ].join(" ")}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 left-0 w-1 rounded-r bg-[#2563EB]"
                      />
                    ) : null}
                    {renderNavIcon(item.icon)}
                    {!isCollapsed ? <span>{item.label}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      {/* Topbar */}
      <header className="sticky top-0 z-30 border-b border-[#E5EAF2] bg-white">
        <div className="flex min-h-[64px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={mobileOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] border border-[#E5EAF2] text-[#1F2937] hover:bg-[#F8FAFC] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2.5">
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
                <p className="text-[12px] text-[#64748B]">{portalLabel}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-[13px] font-medium text-[#475569] sm:inline">
              {userName}
            </span>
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

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside
          className={[
            "hidden shrink-0 flex-col border-r border-[#E5EAF2] bg-white lg:flex",
            "min-h-[calc(100vh-65px)] transition-[width] duration-150",
            collapsed ? "w-[76px]" : "w-[260px]",
          ].join(" ")}
        >
          {renderLinks(collapsed)}
          <div className="border-t border-[#E5EAF2] p-3">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] border border-[#E5EAF2] text-[13px] font-medium text-[#475569] hover:bg-[#F8FAFC]"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Ciutkan Menu</span>
                </>
              )}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div
            className="fixed inset-0 z-50 flex bg-slate-900/45 lg:hidden"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setMobileOpen(false);
                mobileTriggerRef.current?.focus();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Menu Navigasi"
              className="flex h-full w-[280px] flex-col bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
            >
              <div className="flex min-h-[64px] items-center justify-between border-b border-[#E5EAF2] px-4">
                <span className="text-[15px] font-bold text-[#172554]">
                  {portalLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    mobileTriggerRef.current?.focus();
                  }}
                  aria-label="Tutup menu navigasi"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-[#64748B] hover:bg-[#F1F5F9]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {renderLinks(false, () => setMobileOpen(false))}
            </div>
          </div>
        ) : null}

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
