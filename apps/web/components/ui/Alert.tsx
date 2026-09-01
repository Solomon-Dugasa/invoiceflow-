import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type AlertProps = {
  tone?: "danger" | "success";
  title?: string;
  children: ReactNode;
  className?: string;
};

export function Alert({
  tone = "danger",
  title,
  children,
  className,
}: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl border px-4 py-3",
        tone === "danger" && "border-danger/15 bg-danger-soft text-danger",
        tone === "success" && "border-success/15 bg-success-soft text-success",
        className,
      )}
    >
      {title ? <p className="text-sm font-semibold">{title}</p> : null}
      <p className={cn("text-sm leading-6", title && "mt-1")}>{children}</p>
    </div>
  );
}
