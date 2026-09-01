import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
};

export function Select({
  id,
  label,
  error,
  className,
  children,
  ...props
}: SelectProps) {
  const selectId = id ?? props.name;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-medium text-ink">
        {label}
      </label>
      <select
        id={selectId}
        className={cn(
          "h-12 w-full rounded-2xl border bg-canvas px-4 text-[15px] text-ink",
          "focus:bg-surface focus:outline-none focus:ring-4",
          error
            ? "border-danger/40 focus:border-danger focus:ring-danger/10"
            : "border-transparent focus:border-brand focus:ring-brand/15",
          className,
        )}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  );
}
