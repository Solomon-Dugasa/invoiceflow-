import { api } from "@/lib/api";
import type {
  InvoiceInput,
  InvoiceResponse,
  InvoiceStatus,
  InvoicesResponse,
} from "@/lib/types";

export function fetchInvoices(status?: InvoiceStatus) {
  const query = status ? `?status=${status}` : "";
  return api<InvoicesResponse>(`/api/invoices${query}`);
}

export function fetchInvoice(id: string) {
  return api<InvoiceResponse>(`/api/invoices/${id}`);
}

export function createInvoice(input: InvoiceInput) {
  return api<InvoiceResponse>("/api/invoices", {
    method: "POST",
    body: input,
  });
}

export function updateInvoice(id: string, input: Partial<InvoiceInput>) {
  return api<InvoiceResponse>(`/api/invoices/${id}`, {
    method: "PUT",
    body: input,
  });
}

export function deleteInvoice(id: string) {
  return api<{ message: string }>(`/api/invoices/${id}`, {
    method: "DELETE",
  });
}

export function sendInvoice(id: string) {
  return api<InvoiceResponse>(`/api/invoices/${id}/send`, {
    method: "PATCH",
  });
}

export function updateInvoiceStatus(id: string, status: InvoiceStatus) {
  return api<InvoiceResponse>(`/api/invoices/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
}
