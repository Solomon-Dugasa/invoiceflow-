import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type AlertProps = {
  tone?: "danger" | "success";
  children: ReactNode;
  className?: string;
};

export function Alert({ tone = "danger", children, className }: AlertProps) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-2xl px-4 py-3 text-sm leading-6",
        tone === "danger" && "bg-danger-soft text-danger",
        tone === "success" && "bg-success-soft text-success",
        className,
      )}
    >
      {children}
    </div>
  );
}
