import * as React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
  rightSlot?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, rightSlot, id, className = "", ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="w-full">
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-[13px] font-semibold text-[#1F2937]"
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? errorId : helperText ? helperId : undefined
            }
            className={[
              "min-h-[44px] w-full rounded-[8px] border bg-white px-3.5 py-2.5 text-[14px] text-[#1F2937] placeholder:text-[#94A3B8] transition-colors",
              error
                ? "border-[#DC2626] focus:border-[#DC2626]"
                : "border-[#E5EAF2] focus:border-[#2563EB]",
              rightSlot ? "pr-12" : "",
              className,
            ].join(" ")}
            {...props}
          />
          {rightSlot ? (
            <div className="absolute inset-y-0 right-1 flex items-center">
              {rightSlot}
            </div>
          ) : null}
        </div>
        {error ? (
          <p id={errorId} className="mt-1.5 text-[12px] font-medium text-[#DC2626]">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="mt-1.5 text-[12px] text-[#64748B]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
