"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { NavIcon } from "@/components/layout/NavIcon";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/cn";
import { mainNav } from "@/lib/navigation";

type SidebarProps = {
  onNavigate?: () => void;
  className?: string;
};

export function Sidebar({ onNavigate, className }: SidebarProps) {
  const pathname = usePathname();
  const { tenant } = useAuth();

  return (
    <aside
      className={cn(
        "flex h-full w-[248px] shrink-0 flex-col overflow-hidden bg-surface px-3 py-5",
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
    </aside>
  );
}
