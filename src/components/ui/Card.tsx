import * as React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "md" | "lg";
}

const paddingMap = {
  none: "",
  md: "p-4 sm:p-5",
  lg: "p-5 sm:p-6",
};

export function Card({
  padding = "md",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={[
        "rounded-[14px] border border-[#E5EAF2] bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)]",
        paddingMap[padding],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}
