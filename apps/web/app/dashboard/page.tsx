"use client";

import { useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { RequireAuth } from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";

function roleLabel(role: string) {
  if (role === "OWNER") return "Owner";
  if (role === "ACCOUNTANT") return "Accountant";
  return "Viewer";
}

function DashboardHome() {
  const router = useRouter();
  const { user, tenant, logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  if (!user || !tenant) return null;

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line/70 bg-surface">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Button
            variant="secondary"
            onClick={handleLogout}
            className="h-10 w-auto px-4 text-sm"
          >
            Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-brand">Workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-muted">
            You are signed in to {tenant.name}. Invoice and client tools will
            live here next.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <article className="rounded-[24px] bg-surface p-6 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
            <p className="text-sm text-muted">Company</p>
            <p className="mt-2 text-xl font-semibold tracking-tight">{tenant.name}</p>
            <p className="mt-1 text-sm text-muted">/{tenant.slug}</p>
          </article>
          <article className="rounded-[24px] bg-brand p-6 text-white shadow-[0_12px_40px_rgba(45,117,189,0.18)]">
            <p className="text-sm text-white/70">Your role</p>
            <p className="mt-2 text-xl font-semibold tracking-tight">
              {roleLabel(user.role)}
            </p>
            <p className="mt-1 text-sm text-white/75">{user.email}</p>
          </article>
        </div>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardHome />
    </RequireAuth>
  );
}
