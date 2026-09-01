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
        <div className="hidden border-r border-line/70 lg:flex">
          <Sidebar className="sticky top-0 h-dvh" />
        </div>

        <MobileNav
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader onOpenMenu={() => setMobileNavOpen(true)} />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}
