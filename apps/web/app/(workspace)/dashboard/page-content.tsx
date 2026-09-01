"use client";

import { useAuth } from "@/context/AuthContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { roleLabel } from "@/lib/permissions";

export default function DashboardPage() {
  const { user, tenant } = useAuth();

  if (!user || !tenant) return null;

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description={`Here's a quick look at your ${tenant.name} workspace.`}
      />

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-[24px] bg-brand p-6 text-white shadow-[0_12px_40px_rgba(45,117,189,0.18)]">
          <p className="text-sm text-white/70">Company</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight">
            {tenant.name}
          </p>
        </article>

        <article className="rounded-[24px] bg-surface p-6 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <p className="text-sm text-muted">Your role</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-ink">
            {roleLabel(user.role)}
          </p>
        </article>

        <article className="rounded-[24px] bg-surface p-6 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <p className="text-sm text-muted">Plan</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-ink">
            {tenant.plan}
          </p>
        </article>
      </section>
    </div>
  );
}
