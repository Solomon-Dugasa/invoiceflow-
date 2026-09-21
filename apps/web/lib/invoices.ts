import { api, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth-storage";
import type {
  InvoiceInput,
  InvoiceResponse,
  InvoiceStatus,
  InvoicesResponse,
} from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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

export async function downloadInvoicePdf(id: string, invoiceNumber: string) {
  const token = getToken();

  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/invoices/${id}/pdf`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    throw new ApiError(
      "Unable to connect to the server. Make sure the API is running.",
      0,
    );
  }

  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new ApiError(
      data.error || "Failed to download invoice PDF.",
      response.status,
    );
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${invoiceNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
