"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchInput } from "@/components/ui/SearchInput";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency, formatDate } from "@/lib/format";
import { getInvoiceErrorMessage } from "@/lib/invoice-errors";
import {
  deleteInvoice,
  downloadInvoicePdf,
  fetchInvoices,
  sendInvoice,
  updateInvoiceStatus,
} from "@/lib/invoices";
import { canManageInvoices } from "@/lib/permissions";
import type { Invoice, InvoiceStatus } from "@/lib/types";
import { cn } from "@/lib/cn";

const statusFilters: Array<{ label: string; value: InvoiceStatus | "ALL" }> = [
  { label: "All", value: "ALL" },
  { label: "Draft", value: "DRAFT" },
  { label: "Sent", value: "SENT" },
  { label: "Paid", value: "PAID" },
  { label: "Overdue", value: "OVERDUE" },
];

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

export function InvoicesView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [defaultClientId, setDefaultClientId] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const canManage = user ? canManageInvoices(user.role) : false;

  const loadInvoices = useCallback(async () => {
    setError("");

    try {
      const data = await fetchInvoices(
        statusFilter === "ALL" ? undefined : statusFilter,
      );
      setInvoices(data.invoices);
    } catch (loadError) {
      setError(getInvoiceErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    setIsLoading(true);
    loadInvoices();
  }, [loadInvoices]);

  useEffect(() => {
    const clientId = searchParams.get("clientId");
    const shouldCreate = searchParams.get("create") === "1";
    const invoiceId = searchParams.get("invoiceId");

    if (clientId && shouldCreate) {
      setDefaultClientId(clientId);
      setEditingInvoice(null);
      setFormOpen(true);
      router.replace("/invoices", { scroll: false });
      return;
    }

    if (invoiceId && invoices.length > 0) {
      const invoice = invoices.find((item) => item.id === invoiceId);
      if (invoice) {
        setViewingInvoice(invoice);
        router.replace("/invoices", { scroll: false });
      }
    }
  }, [searchParams, invoices, router]);

  function closeForm() {
    setFormOpen(false);
    setDefaultClientId(null);
  }

  const filteredInvoices = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return invoices;

    return invoices.filter((invoice) => {
      return (
        invoice.invoiceNumber.toLowerCase().includes(query) ||
        invoice.client.name.toLowerCase().includes(query) ||
        invoice.client.email.toLowerCase().includes(query)
      );
    });
  }, [invoices, search]);

  function openCreateForm() {
    setEditingInvoice(null);
    setDefaultClientId(null);
    setFormOpen(true);
  }

  function openEditForm(invoice: Invoice) {
    setEditingInvoice(invoice);
    setFormOpen(true);
    setViewingInvoice(null);
  }

  async function handleSend(invoice: Invoice) {
    setError("");

    try {
      await sendInvoice(invoice.id);
      setViewingInvoice(null);
      await loadInvoices();
    } catch (sendError) {
      setError(getInvoiceErrorMessage(sendError));
    }
  }

  async function handleDelete(invoice: Invoice) {
    const confirmed = window.confirm(
      `Delete ${invoice.invoiceNumber}? This cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");

    try {
      await deleteInvoice(invoice.id);
      setViewingInvoice(null);
      await loadInvoices();
    } catch (deleteError) {
      setError(getInvoiceErrorMessage(deleteError));
    }
  }

  async function handleMarkPaid(invoice: Invoice) {
    setError("");

    try {
      await updateInvoiceStatus(invoice.id, "PAID");
      setViewingInvoice(null);
      await loadInvoices();
    } catch (statusError) {
      setError(getInvoiceErrorMessage(statusError));
    }
  }

  async function handleDownloadPdf(invoice: Invoice) {
    setError("");
    setDownloadingPdf(true);

    try {
      await downloadInvoicePdf(invoice.id, invoice.invoiceNumber);
    } catch (downloadError) {
      setError(getInvoiceErrorMessage(downloadError));
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="Create draft invoices, send them to clients, and track payment status."
        action={
          canManage ? (
            <Button fullWidth={false} onClick={openCreateForm} className="px-5">
              Create invoice
            </Button>
          ) : null
        }
      />

      <div className="flex flex-wrap gap-2">
        {statusFilters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatusFilter(filter.value)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              statusFilter === filter.value
                ? "bg-brand text-white"
                : "bg-surface text-muted hover:text-ink",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search by invoice number or client"
      />

      {error ? <Alert title="Something went wrong">{error}</Alert> : null}

      {isLoading ? (
        <div className="rounded-[24px] bg-surface p-10 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
        </div>
      ) : invoices.length === 0 ? (
        <EmptyState
          title="No invoices yet"
          description={
            canManage
              ? "Create your first invoice after adding a client to your workspace."
              : "Invoices will appear here once your team creates them."
          }
          action={
            canManage ? (
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <Button fullWidth={false} onClick={openCreateForm} className="px-5">
                  Create invoice
                </Button>
                <Link
                  href="/clients"
                  className="text-sm font-semibold text-brand hover:text-brand-hover"
                >
                  Add a client first
                </Link>
              </div>
            ) : null
          }
        />
      ) : filteredInvoices.length === 0 ? (
        <EmptyState
          title="No invoices found"
          description="Try a different search term or status filter."
        />
      ) : (
        <div className="overflow-hidden rounded-[24px] bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line/80 bg-canvas/60 text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Invoice</th>
                  <th className="px-5 py-4 font-medium">Client</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Due</th>
                  <th className="px-5 py-4 font-medium">Total</th>
                  <th className="px-5 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-line/60 last:border-b-0"
                  >
                    <td className="px-5 py-4 font-medium text-ink">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="px-5 py-4 text-muted">
                      {invoice.client.name}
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
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingInvoice(invoice)}
                          className="rounded-full px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-brand-soft"
                        >
                          View
                        </button>
                        {canManage && invoice.status === "DRAFT" ? (
                          <button
                            type="button"
                            onClick={() => openEditForm(invoice)}
                            className="rounded-full px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-canvas hover:text-ink"
                          >
                            Edit
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <InvoiceForm
        open={formOpen}
        invoice={editingInvoice}
        defaultClientId={defaultClientId}
        onClose={closeForm}
        onSuccess={loadInvoices}
      />

      <Modal
        open={Boolean(viewingInvoice)}
        onClose={() => setViewingInvoice(null)}
        size="lg"
        title={viewingInvoice?.invoiceNumber ?? "Invoice"}
        description={
          viewingInvoice
            ? `${viewingInvoice.client.name} · Due ${formatDate(viewingInvoice.dueDate)}`
            : undefined
        }
      >
        {viewingInvoice ? (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                  statusStyles[viewingInvoice.status],
                )}
              >
                {statusLabels[viewingInvoice.status]}
              </span>
              <span className="text-sm text-muted">
                {viewingInvoice.client.email}
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-line/80">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-canvas/60 text-muted">
                  <tr>
                    <th className="px-4 py-3 font-medium">Description</th>
                    <th className="px-4 py-3 font-medium">Qty</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {viewingInvoice.items.map((item) => (
                    <tr key={item.id ?? item.description} className="border-t border-line/60">
                      <td className="px-4 py-3 text-ink">{item.description}</td>
                      <td className="px-4 py-3 text-muted">{item.quantity}</td>
                      <td className="px-4 py-3 text-muted">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {viewingInvoice.notes ? (
              <p className="rounded-2xl bg-canvas px-4 py-3 text-sm text-muted">
                {viewingInvoice.notes}
              </p>
            ) : null}

            <div className="rounded-2xl bg-brand-soft px-4 py-3 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatCurrency(viewingInvoice.subtotal)}</span>
              </div>
              <div className="mt-1 flex justify-between text-muted">
                <span>Tax</span>
                <span>{formatCurrency(viewingInvoice.tax)}</span>
              </div>
              <div className="mt-2 flex justify-between font-semibold text-ink">
                <span>Total</span>
                <span>{formatCurrency(viewingInvoice.total)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-line/80 pt-5">
              <Button
                fullWidth={false}
                variant="secondary"
                className="px-4"
                loading={downloadingPdf}
                onClick={() => handleDownloadPdf(viewingInvoice)}
              >
                Download PDF
              </Button>

              {canManage ? (
                <>
                  {viewingInvoice.status === "DRAFT" ? (
                    <>
                      <Button
                        fullWidth={false}
                        className="px-4"
                        onClick={() => openEditForm(viewingInvoice)}
                      >
                        Edit
                      </Button>
                      <Button
                        fullWidth={false}
                        className="px-4"
                        onClick={() => handleSend(viewingInvoice)}
                      >
                        Send invoice
                      </Button>
                      <Button
                        fullWidth={false}
                        variant="secondary"
                        className="px-4"
                        onClick={() => handleDelete(viewingInvoice)}
                      >
                        Delete
                      </Button>
                    </>
                  ) : null}
                  {viewingInvoice.status === "SENT" ||
                  viewingInvoice.status === "OVERDUE" ? (
                    <Button
                      fullWidth={false}
                      className="px-4"
                      onClick={() => handleMarkPaid(viewingInvoice)}
                    >
                      Mark as paid
                    </Button>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
