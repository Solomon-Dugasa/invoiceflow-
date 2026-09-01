"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fetchDashboard } from "@/lib/dashboard";
import { formatCurrency, formatDate } from "@/lib/format";
import type { DashboardResponse, InvoiceStatus } from "@/lib/types";
import { cn } from "@/lib/cn";

const statusLabels: Record<InvoiceStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  PAID: "Paid",
  OVERDUE: "Overdue",
};

const statusStyles: Record<InvoiceStatus, string> = {
  DRAFT: "bg-canvas text-muted",
  SENT: "bg-brand-soft text-brand",
  PAID: "bg-success-soft text-success",
  OVERDUE: "bg-danger-soft text-danger",
};

function StatCard({
  label,
  value,
  hint,
  highlight = false,
}: {
  label: string;
  value: string;
  hint: string;
  highlight?: boolean;
}) {
  return (
    <article
      className={cn(
        "rounded-[24px] p-6",
        highlight
          ? "bg-brand text-white shadow-[0_12px_40px_rgba(45,117,189,0.18)]"
          : "bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.05)]",
      )}
    >
      <p
        className={cn(
          "text-sm",
          highlight ? "text-white/70" : "text-muted",
        )}
      >
        {label}
      </p>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
      <p
        className={cn(
          "mt-1 text-sm",
          highlight ? "text-white/75" : "text-muted",
        )}
      >
        {hint}
      </p>
    </article>
  );
}

export function DashboardView() {
  const { user, tenant } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const response = await fetchDashboard();
      setData(response);
    } catch {
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (!user || !tenant) return null;

  const stats = data?.stats;
  const totalInvoices = stats
    ? Object.values(stats.invoicesByStatus).reduce((sum, count) => sum + count, 0)
    : 0;
  const maxRevenue = Math.max(
    ...(data?.revenueChart.map((item) => item.revenue) ?? [1]),
    1,
  );

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-8">
      <section className="rounded-[24px] bg-surface p-6 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
        <p className="text-sm font-medium text-brand">Welcome back</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
          {user.name.split(" ")[0]}, here is how {tenant.name} is doing
        </h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-7 text-muted">
          This dashboard summarizes your invoicing activity — paid revenue,
          outstanding invoices, client count, and your latest invoice updates.
        </p>
        <p className="mt-5 border-t border-line/80 pt-4 text-sm font-medium text-muted">
          {today}
        </p>
      </section>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
        </div>
      ) : stats ? (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              highlight
              label="Total revenue"
              value={formatCurrency(stats.totalRevenue)}
              hint="All paid invoices to date"
            />
            <StatCard
              label="Revenue this month"
              value={formatCurrency(stats.monthRevenue)}
              hint={`${stats.paidThisMonth} invoice${stats.paidThisMonth === 1 ? "" : "s"} paid`}
            />
            <StatCard
              label="Overdue invoices"
              value={String(stats.overdueCount)}
              hint={
                stats.overdueCount > 0
                  ? `${formatCurrency(stats.overdueAmount)} waiting for payment`
                  : "No overdue invoices right now"
              }
            />
            <StatCard
              label="Clients"
              value={String(stats.totalClients)}
              hint={`${totalInvoices} invoice${totalInvoices === 1 ? "" : "s"} in your workspace`}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
            <article className="rounded-[24px] bg-surface p-6 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
              <h3 className="text-lg font-semibold text-ink">Invoice status</h3>
              <p className="mt-1 text-sm text-muted">
                How your invoices are distributed across each stage.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {(Object.keys(statusLabels) as InvoiceStatus[]).map((status) => (
                  <div
                    key={status}
                    className="rounded-2xl bg-canvas px-4 py-4"
                  >
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                        statusStyles[status],
                      )}
                    >
                      {statusLabels[status]}
                    </span>
                    <p className="mt-3 text-2xl font-semibold text-ink">
                      {stats.invoicesByStatus[status]}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-[24px] bg-surface p-6 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
              <h3 className="text-lg font-semibold text-ink">Revenue trend</h3>
              <p className="mt-1 text-sm text-muted">
                Paid invoice revenue over the last six months.
              </p>
              <div className="mt-8 flex h-44 items-end gap-3">
                {data.revenueChart.map((item) => (
                  <div
                    key={item.month}
                    className="flex flex-1 flex-col items-center gap-2"
                  >
                    <div className="flex h-32 w-full items-end">
                      <div
                        className="w-full rounded-t-xl bg-brand/80"
                        style={{
                          height: `${Math.max((item.revenue / maxRevenue) * 100, item.revenue > 0 ? 8 : 2)}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-muted">{item.month}</span>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="rounded-[24px] bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
            <div className="border-b border-line/80 px-6 py-5">
              <h3 className="text-lg font-semibold text-ink">Recent invoices</h3>
              <p className="mt-1 text-sm text-muted">
                Your five most recently created invoices.
              </p>
            </div>

            {data.recentInvoices.length === 0 ? (
              <div className="px-6 py-10 text-sm text-muted">
                No invoices yet.{" "}
                <Link href="/clients" className="font-medium text-brand hover:text-brand-hover">
                  Add a client
                </Link>{" "}
                first, then create your first invoice from the Invoices page.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-line/80 text-muted">
                    <tr>
                      <th className="px-6 py-3 font-medium">Invoice</th>
                      <th className="px-6 py-3 font-medium">Client</th>
                      <th className="px-6 py-3 font-medium">Status</th>
                      <th className="px-6 py-3 font-medium">Due</th>
                      <th className="px-6 py-3 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentInvoices.map((invoice) => (
                      <tr
                        key={invoice.id}
                        className="border-b border-line/60 last:border-b-0"
                      >
                        <td className="px-6 py-4 font-medium text-ink">
                          {invoice.invoiceNumber}
                        </td>
                        <td className="px-6 py-4 text-muted">
                          {invoice.client.name}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                              statusStyles[invoice.status],
                            )}
                          >
                            {statusLabels[invoice.status]}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-muted">
                          {formatDate(invoice.dueDate)}
                        </td>
                        <td className="px-6 py-4 font-medium text-ink">
                          {formatCurrency(invoice.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {stats.totalClients === 0 ? (
            <section className="grid gap-4 md:grid-cols-2">
              <article className="rounded-[24px] border border-line/80 bg-surface p-6">
                <h3 className="font-semibold text-ink">1. Add your first client</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Clients are the businesses or people you bill. Every invoice
                  needs a client attached to it.
                </p>
                <Link
                  href="/clients"
                  className="mt-4 inline-flex text-sm font-semibold text-brand hover:text-brand-hover"
                >
                  Go to Clients →
                </Link>
              </article>
              <article className="rounded-[24px] border border-line/80 bg-surface p-6">
                <h3 className="font-semibold text-ink">2. Create an invoice</h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Once a client exists, you can draft an invoice, add line items,
                  and send it when you are ready.
                </p>
                <Link
                  href="/invoices"
                  className="mt-4 inline-flex text-sm font-semibold text-brand hover:text-brand-hover"
                >
                  Go to Invoices →
                </Link>
              </article>
            </section>
          ) : null}
        </>
      ) : (
        <section className="rounded-[24px] bg-surface p-8 text-sm text-muted shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          Dashboard stats are unavailable right now. Make sure the API is
          running, then refresh this page.
        </section>
      )}
    </div>
  );
}
