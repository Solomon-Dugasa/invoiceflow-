"use client";

import { usePathname } from "next/navigation";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { Sidebar } from "@/components/layout/Sidebar";
import { cn } from "@/lib/cn";
import { mainNav } from "@/lib/navigation";

function pageTitle(pathname: string) {
  const match = mainNav.find(
    (item) =>
      pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return match?.label ?? "Dashboard";
}

function pageDescription(pathname: string) {
  if (pathname.startsWith("/clients/")) {
    return "Client profile and invoice history.";
  }

  switch (pathname) {
    case "/dashboard":
      return "Overview of revenue, invoices, and workspace activity.";
    case "/clients":
      return "Customers who receive your invoices.";
    case "/invoices":
      return "Draft, send, and track payments.";
    case "/team":
      return "Manage who can access this workspace.";
    default:
      return "";
  }
}

export function AppHeader({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname();
  const title = pageTitle(pathname);
  const description = pageDescription(pathname);

  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-surface/95 backdrop-blur">
      <div className="flex h-[68px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink lg:hidden"
            aria-label="Open navigation menu"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-ink sm:text-xl">
              {title}
            </h1>
            <p className="hidden truncate text-sm text-muted sm:block">
              {description}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}

export function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-ink/30 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden
      />
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[248px] border-r border-line/80 transition-transform lg:hidden",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar onNavigate={onClose} className="h-full shadow-xl" />
      </div>
    </>
  );
}
