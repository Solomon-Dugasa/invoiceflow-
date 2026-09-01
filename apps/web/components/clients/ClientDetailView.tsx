"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClientForm } from "@/components/clients/ClientForm";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { getClientErrorMessage } from "@/lib/client-errors";
import { fetchClient } from "@/lib/clients";
import { formatCurrency, formatDate } from "@/lib/format";
import { canManageClients, canManageInvoices } from "@/lib/permissions";
import type { ClientDetail, InvoiceStatus } from "@/lib/types";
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

type ClientDetailViewProps = {
  clientId: string;
};

export function ClientDetailView({ clientId }: ClientDetailViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [client, setClient] = useState<ClientDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);

  const canManage = user ? canManageClients(user.role) : false;
  const canCreateInvoice = user ? canManageInvoices(user.role) : false;

  const loadClient = useCallback(async () => {
    setError("");

    try {
      const data = await fetchClient(clientId);
      setClient(data.client);
    } catch (loadError) {
      setError(getClientErrorMessage(loadError));
      setClient(null);
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    setIsLoading(true);
    loadClient();
  }, [loadClient]);

  if (isLoading) {
    return (
      <div className="rounded-[24px] bg-surface p-10 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
        <div className="mx-auto size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="space-y-4">
        <Link
          href="/clients"
          className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-hover"
        >
          ← Back to clients
        </Link>
        <Alert title="Client not found">{error || "This client could not be loaded."}</Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/clients"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-hover"
          >
            ← Back to clients
          </Link>
          <h2 className="mt-3 text-2xl font-semibold text-ink">{client.name}</h2>
          <p className="mt-1 text-sm text-muted">{client.email}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canCreateInvoice ? (
            <Button
              fullWidth={false}
              className="px-5"
              onClick={() => router.push(`/invoices?clientId=${client.id}&create=1`)}
            >
              Create invoice
            </Button>
          ) : null}
          {canManage ? (
            <Button
              fullWidth={false}
              variant="secondary"
              className="px-5"
              onClick={() => setFormOpen(true)}
            >
              Edit client
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-[24px] bg-surface p-6 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <p className="text-sm font-medium text-ink">Contact details</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Email</dt>
              <dd className="text-right text-ink">{client.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Phone</dt>
              <dd className="text-right text-ink">{client.phone || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Currency</dt>
              <dd className="text-right text-ink">{client.currency}</dd>
            </div>
            {client.address ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Address</dt>
                <dd className="max-w-[60%] text-right text-ink">{client.address}</dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="rounded-[24px] bg-brand-soft p-6">
          <p className="text-sm font-medium text-brand">Invoice activity</p>
          <p className="mt-2 text-3xl font-semibold text-ink">
            {client.invoices.length}
          </p>
          <p className="mt-1 text-sm text-muted">
            {client.invoices.length === 1 ? "invoice" : "invoices"} for this client
          </p>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-ink">Invoices</h3>
            <p className="text-sm text-muted">
              All invoices issued to {client.name}.
            </p>
          </div>
          {canCreateInvoice ? (
            <Link
              href={`/invoices?clientId=${client.id}&create=1`}
              className="text-sm font-semibold text-brand hover:text-brand-hover"
            >
              New invoice
            </Link>
          ) : null}
        </div>

        {client.invoices.length === 0 ? (
          <EmptyState
            title="No invoices yet"
            description={
              canCreateInvoice
                ? "Create the first invoice for this client."
                : "Invoices for this client will appear here."
            }
            action={
              canCreateInvoice ? (
                <Button
                  fullWidth={false}
                  className="px-5"
                  onClick={() =>
                    router.push(`/invoices?clientId=${client.id}&create=1`)
                  }
                >
                  Create invoice
                </Button>
              ) : null
            }
          />
        ) : (
          <div className="overflow-hidden rounded-[24px] bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-line/80 bg-canvas/60 text-muted">
                  <tr>
                    <th className="px-5 py-4 font-medium">Invoice</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Due</th>
                    <th className="px-5 py-4 font-medium">Total</th>
                    <th className="px-5 py-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {client.invoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      className="border-b border-line/60 last:border-b-0"
                    >
                      <td className="px-5 py-4 font-medium text-ink">
                        {invoice.invoiceNumber}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                            statusStyles[invoice.status],
                          )}
                        >
                          {statusLabels[invoice.status]}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-muted">
                        {formatDate(invoice.dueDate)}
                      </td>
                      <td className="px-5 py-4 font-medium text-ink">
                        {formatCurrency(invoice.total)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/invoices?invoiceId=${invoice.id}`}
                          className="text-sm font-medium text-brand hover:text-brand-hover"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ClientForm
        open={formOpen}
        client={client}
        onClose={() => setFormOpen(false)}
        onSuccess={loadClient}
      />
    </div>
  );
}
