"use client";

import { useState, type ReactNode } from "react";
import { AppHeader, MobileNav } from "@/components/layout/AppHeader";
import { Sidebar } from "@/components/layout/Sidebar";
import { RequireAuth } from "@/components/auth/AuthGuard";

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <RequireAuth>
      <div className="flex min-h-dvh w-full bg-canvas">
        <aside className="fixed inset-y-0 left-0 z-30 hidden border-r border-line/70 lg:block">
          <Sidebar className="h-full overflow-hidden" />
        </aside>

        <MobileNav
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col lg:pl-[248px]">
          <AppHeader onOpenMenu={() => setMobileNavOpen(true)} />
          <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}
