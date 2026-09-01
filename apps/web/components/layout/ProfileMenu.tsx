"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/lib/format";
import { cn } from "@/lib/cn";
import { roleLabel } from "@/lib/permissions";

export function ProfileMenu() {
  const router = useRouter();
  const { user, tenant, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    window.addEventListener("mousedown", handleClick);
    return () => window.removeEventListener("mousedown", handleClick);
  }, [open]);

  if (!user || !tenant) return null;

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-3 transition-colors hover:bg-canvas",
          open && "border-brand/30 bg-brand-soft",
        )}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">
          {initials(user.name)}
        </span>
        <span className="hidden text-sm font-medium text-ink sm:block">
          {user.name.split(" ")[0]}
        </span>
        <svg
          viewBox="0 0 24 24"
          className={cn(
            "hidden size-4 text-muted transition-transform sm:block",
            open && "rotate-180",
          )}
          fill="none"
          aria-hidden
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-line/80 bg-surface shadow-[0_16px_48px_rgba(15,23,42,0.12)]"
        >
          <div className="border-b border-line/80 px-4 py-4">
            <p className="text-sm font-semibold text-ink">{user.name}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
                {roleLabel(user.role)}
              </span>
              <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-medium text-muted">
                {tenant.plan} plan
              </span>
            </div>
          </div>

          <div className="px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              Workspace
            </p>
            <p className="mt-1 text-sm font-medium text-ink">{tenant.name}</p>
          </div>

          <div className="border-t border-line/80 p-2">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden>
                <path
                  d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
