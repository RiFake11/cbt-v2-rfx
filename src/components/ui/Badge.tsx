import * as React from "react";

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

interface BadgeProps {
  tone?: BadgeTone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]",
  primary: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  success: "bg-[#ECFDF3] text-[#15803D] border-[#BBF7D0]",
  warning: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  danger: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
};

export function Badge({
  tone = "neutral",
  icon,
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold leading-none",
        toneClasses[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}
