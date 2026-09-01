"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { NavIcon } from "@/components/layout/NavIcon";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/cn";
import { mainNav } from "@/lib/navigation";
import { roleLabel } from "@/lib/permissions";

type SidebarProps = {
  onNavigate?: () => void;
  className?: string;
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Sidebar({ onNavigate, className }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, tenant, logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/login");
    onNavigate?.();
  }

  return (
    <aside
      className={cn(
        "flex h-full w-[248px] shrink-0 flex-col bg-surface px-3 py-5",
        className,
      )}
    >
      <Link href="/dashboard" onClick={onNavigate} className="px-2">
        <Logo />
      </Link>

      {tenant ? (
        <p className="mt-4 truncate px-2 text-xs font-medium text-muted">
          {tenant.name}
        </p>
      ) : null}

      <nav className="mt-6 flex flex-1 flex-col gap-0.5">
        {mainNav.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-brand-soft text-brand"
                  : "text-muted hover:bg-canvas hover:text-ink",
              )}
            >
              <NavIcon
                name={item.icon}
                className={cn(
                  "size-[18px]",
                  isActive ? "text-brand" : "text-muted",
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-line/80 pt-4">
        {user ? (
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
              {initials(user.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{user.name}</p>
              <p className="truncate text-xs text-muted">
                {roleLabel(user.role)}
              </p>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" aria-hidden>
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
    </aside>
  );
}
