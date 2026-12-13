"use client";
import { forwardRef, useId } from "react";
import { cn } from "@/lib/cn";

export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field({ label, error, hint, className, id, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <label htmlFor={fid} className="block">
      <span className="mb-1.5 block px-1 text-[13px] font-semibold text-ink-2">{label}</span>
      <input
        ref={ref}
        id={fid}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${fid}-msg` : undefined}
        className={cn(
          "h-12 w-full rounded-2xl bg-surface px-4 text-[15px] text-ink shadow-soft outline-none transition-shadow placeholder:text-ink-3 focus:shadow-[0_0_0_3px_var(--rose)]",
          error && "shadow-[0_0_0_2px_#d98a8a]",
          className,
        )}
        {...rest}
      />
      {(error || hint) && (
        <span id={`${fid}-msg`} className={cn("mt-1.5 block px-1 text-[12.5px]", error ? "text-[#b5545a]" : "text-ink-3")}>
          {error ?? hint}
        </span>
      )}
    </label>
  );
});
